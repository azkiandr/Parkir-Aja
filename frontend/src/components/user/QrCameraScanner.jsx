import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, RefreshCw, Upload, X } from "lucide-react";

/**
 * Scan QR karcis langsung dari kamera (webcam laptop / kamera HP).
 * Memakai jsQR yang sudah ada di project — tidak menambah dependency.
 *
 * Catat: kamera jalan di localhost / HTTPS. QR yang discan adalah QR
 * yang sama dengan tombol "Cetak" / "Unduh QR" di struk.
 */
function pesanErrorKamera(err) {
  const name = err?.name;
  const msg = err?.message || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Izin kamera ditolak. Klik ikon kamera di address bar browser, lalu izinkan akses kamera.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Kamera tidak ditemukan. Colokkan webcam / aktifkan kamera HP, lalu coba lagi.";
  }
  if (
    name === "NotReadableError" ||
    name === "TrackStartError" ||
    /could not start video source/i.test(msg)
  ) {
    return "Kamera sedang dipakai tab/browser lain atau aplikasi lain (Zoom, Teams, OBS). Klik ikon kamera di address bar untuk menghentikannya, tutup aplikasi tersebut, lalu coba lagi.";
  }
  if (
    name === "OverconstrainedError" ||
    name === "ConstraintNotSatisfiedError"
  ) {
    return "Kamera tidak mendukung pengaturan yang diminta. Coba pilih kamera lain atau gunakan unggah QR.";
  }
  if (name === "SecurityError") {
    return "Akses kamera diblokir browser. Pastikan halaman dibuka di localhost atau HTTPS.";
  }
  return `Kamera gagal dibuka: ${msg || name || "kesalahan tidak diketahui"}`;
}

export function QrCameraScanner({
  onDetect,
  onClose,
  onFallback,
  dark = true,
  title = "Scan QR pakai Kamera",
  scanLabel = "Arahkan kamera ke QR karcis…",
  helper = "Cetak QR dari struk, lalu arahkan kamera HP/laptop. Izin kamera perlu localhost atau HTTPS.",
  fallbackLabel = "Gagal? Unggah QR / Input Manual",
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const lastScanRef = useRef(0);
  const detectedRef = useRef(false);
  const onDetectRef = useRef(onDetect);
  const [facing, setFacing] = useState("environment");
  const [deviceId, setDeviceId] = useState("");
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    onDetectRef.current = onDetect;
  }, [onDetect]);

  useEffect(() => {
    let stopped = false;
    detectedRef.current = false;
    setError("");
    setReady(false);
    lastScanRef.current = 0;
    const media = navigator.mediaDevices;
    if (!media?.getUserMedia) {
      setError(
        "Browser tidak menyediakan akses kamera. Buka di localhost atau HTTPS dengan Chrome / Edge.",
      );
      return undefined;
    }
    const constraints = deviceId
      ? {
          video: {
            deviceId: { exact: deviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        }
      : {
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        };

    const startStream = async () => {
      try {
        return await media.getUserMedia(constraints);
      } catch (err) {
        // Retry HANYA bila constraint terlalu spesifik. Untuk NotReadableError
        // (kamera dipegang tab/app lain) jangan membuka kamera kedua kali:
        // itu memicu peringatan "kamera dipakai Zoom/tab lain" berulang.
        const bisaRetry =
          err?.name === "OverconstrainedError" ||
          err?.name === "ConstraintNotSatisfiedError" ||
          /overconstrained/i.test(err?.message || "");
        if (!bisaRetry) throw err;
        try {
          return await media.getUserMedia({ video: true, audio: false });
        } catch (retryErr) {
          if (
            retryErr?.name === "NotReadableError" ||
            retryErr?.name === "TrackStartError"
          ) {
            throw err; // pertahankan pesan error yang lebih informatif dari percobaan pertama
          }
          throw retryErr;
        }
      }
    };
    startStream()
      .then(async (stream) => {
        if (stopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        try {
          const list = (await media.enumerateDevices?.()) || [];
          if (!stopped) setDevices(list.filter((d) => d.kind === "videoinput"));
        } catch {
          // enumerateDevices bisa gagal sebelum izin diberikan; tidak mengapa.
        }
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        video.play().catch(() => {});
        setReady(true);
        const scanFrame = (now) => {
          if (stopped) return;
          if (now - lastScanRef.current > 220 && video.readyState >= 2) {
            lastScanRef.current = now;
            const canvas = canvasRef.current;
            const width = video.videoWidth;
            const height = video.videoHeight;
            if (canvas && width && height) {
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, width, height);
                const imageData = ctx.getImageData(0, 0, width, height);
                const decoded = jsQR(imageData.data, width, height, {
                  inversionAttempts: "attemptBoth",
                });
                const code = decoded?.data?.trim();
                if (code && !detectedRef.current) {
                  detectedRef.current = true;
                  onDetectRef.current?.(code);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };
        rafRef.current = requestAnimationFrame(scanFrame);
      })
      .catch((err) => {
        if (stopped) return;
        setError(pesanErrorKamera(err));
      });
    return () => {
      stopped = true;
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [facing, deviceId, attempt]);

  const cobaUlang = () => {
    setError("");
    setReady(false);
    setAttempt((n) => n + 1);
  };
  const gantiKamera = () => {
    setDeviceId("");
    setFacing((f) => (f === "environment" ? "user" : "environment"));
  };
  const selectClass = "w-full min-h-[36px] rounded-lg bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] text-[11px] px-2";

  return (
    <div className="p-3 rounded-2xl border border-[#263746]/14 bg-[#F7F5F0] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F8F68]">
          <Camera className="w-4 h-4" />
          <span>{title}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-[#263746]/5 text-[#617181] transition-colors duration-150"
          aria-label="Tutup kamera"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#263746] border border-[#263746]/20">
        <video
          ref={videoRef}
          muted
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        {!error && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[#263746]/75 text-[#F7F5F0] text-[10px] font-semibold whitespace-nowrap">
            {ready ? scanLabel : "Menyiapkan kamera…"}
          </div>
        )}
      </div>
      {devices.length > 1 && (
        <label className="block">
          <span className="text-[10px] font-bold text-[#617181]">Pilih kamera</span>
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            className={`${selectClass} mt-1`}
          >
            <option value="">Otomatis (depan/belakang)</option>
            {devices.map((d, i) => (
              <option key={d.deviceId || i} value={d.deviceId}>
                {d.label || `Kamera ${i + 1}`}
              </option>
            ))}
          </select>
        </label>
      )}
      {error ? (
        <div className="rounded-lg bg-[#F7F5F0] border border-[#263746]/20 px-2.5 py-2 text-[10px] leading-relaxed text-[#263746]">
          {error}
        </div>
      ) : (
        <p className="text-[10px] leading-relaxed text-[#617181]">{helper}</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={cobaUlang}
          className="min-h-[36px] rounded-lg border border-[#2F8F68]/45 bg-[#2F8F68]/10 text-[#2F8F68] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors duration-150 hover:bg-[#2F8F68]/20"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Ulang</span>
        </button>
        <button
          type="button"
          onClick={gantiKamera}
          className="min-h-[36px] rounded-lg border border-[#2F8F68]/45 bg-[#2F8F68]/10 text-[#2F8F68] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors duration-150 hover:bg-[#2F8F68]/20"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Ganti Kamera</span>
        </button>
      </div>
      {onFallback && (
        <button
          type="button"
          onClick={onFallback}
          className="w-full min-h-[36px] rounded-lg border border-[#263746]/14 bg-[#F7F5F0] text-[11px] font-bold text-[#263746] flex items-center justify-center gap-1.5 transition-colors duration-150 hover:bg-[#263746]/5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{fallbackLabel}</span>
        </button>
      )}
    </div>
  );
}
