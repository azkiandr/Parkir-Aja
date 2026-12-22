import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, RefreshCw, Sparkles, X } from "lucide-react";
import { isValidPlatNomor } from "./AnprManualInput.jsx";

/**
 * ANPR via kamera (SIMULASI): live preview + OCR Tesseract.js di browser.
 *
 * Masih terpisah dari AnprManualInput supaya bisa di-rollback dengan aman:
 * - tesseract.js di-import secara lazy, hanya saat tombol "Baca Plat" ditekan.
 * - hasil OCR tetap bisa dikoreksi lewat input manual di modal Gate-In.
 * - tombol "Simulasi Bacaan" dipakai untuk demo saat OCR/CDN tidak tersedia.
 */
const CONTEJ_PLAT = "D 1892 AB";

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
    return "Kamera tidak mendukung pengaturan yang diminta. Coba pilih kamera lain.";
  }
  if (name === "SecurityError") {
    return "Akses kamera diblokir browser. Pastikan halaman dibuka di localhost atau HTTPS.";
  }
  return `Kamera gagal dibuka: ${msg || name || "kesalahan tidak diketahui"}`;
}

/** Ubah teks hasil OCR menjadi plat valid, atau '' bila tidak dikenali. */
export function normalisasiHasilOcr(text) {
  const baris = String(text || "")
    .toUpperCase()
    .split("\n")
    .map((s) => s.replace(/[^A-Z0-9]/g, ""))
    .filter(Boolean);
  for (const b of baris) {
    const kandidat = b.match(/[A-Z]{1,3}\d{4}[A-Z]{2,3}/g) || [];
    for (const c of kandidat) {
      const m = c.match(/^([A-Z]{1,3})(\d{4})([A-Z]{2,3})$/);
      if (!m) continue;
      const depan = m[1].replace(/0/g, "O").replace(/1/g, "I");
      const angka = m[2].replace(/O/g, "0").replace(/[IL]/g, "1");
      const belakang = m[3].replace(/0/g, "O").replace(/1/g, "I");
      const plat = `${depan} ${angka} ${belakang}`;
      if (isValidPlatNomor(plat)) return plat;
    }
  }
  return "";
}

export function AnprCameraInput({
  value = "",
  onChange,
  onClose,
  dark = true,
  disabled = false,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const workerRef = useRef(null);
  const stoppedRef = useRef(false);
  const [facing, setFacing] = useState("environment");
  const [deviceId, setDeviceId] = useState("");
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [ready, setReady] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [raw, setRaw] = useState("");
  const [hasil, setHasil] = useState(value);

  useEffect(() => {
    setHasil(value || "");
  }, [value]);

  useEffect(() => {
    let stopped = false;
    stoppedRef.current = false;
    setError("");
    setInfo("");
    setRaw("");
    setReady(false);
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
        if (!stopped) setReady(true);
      })
      .catch((err) => {
        if (!stoppedRef.current) setError(pesanErrorKamera(err));
      });
    return () => {
      stopped = true;
      stoppedRef.current = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      const worker = workerRef.current;
      if (worker) {
        Promise.resolve(worker.terminate()).catch(() => {});
        workerRef.current = null;
      }
    };
  }, [facing, deviceId, attempt]);

  async function jalankanOcr() {
    if (recognizing || disabled) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (
      !ready ||
      !video ||
      !canvas ||
      video.readyState < 2 ||
      !video.videoWidth
    ) {
      setInfo(
        "Kamera belum siap. Tunggu sampai preview tampil, lalu coba lagi.",
      );
      return;
    }
    setRecognizing(true);
    setError("");
    setInfo("Menyiapkan model OCR… (pertama kali bisa memakan waktu)");
    setRaw("");
    setHasil("");
    let worker = null;
    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const { createWorker } = await import("tesseract.js");
      worker = await createWorker("eng");
      workerRef.current = worker;
      const { data } = await worker.recognize(canvas);
      if (stoppedRef.current) return;
      const text = (data?.text || "").trim();
      setRaw(text);
      const plat = normalisasiHasilOcr(text);
      if (plat) {
        setHasil(plat);
        onChange?.(plat);
        setInfo("Plat terbaca. Koreksi di kolom manual bila perlu.");
      } else {
        setInfo(
          "OCR belum mengenali format plat. Coba lagi, pakai simulasi, atau ketik manual.",
        );
      }
    } catch (err) {
      if (stoppedRef.current) return;
      setError(
        `OCR gagal: ${err?.message || "kesalahan tidak diketahui"}. ` +
          "Pastikan internet aktif (model diunduh dari CDN), lalu coba lagi.",
      );
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // abaikan bila worker sudah terhenti saat komponen ditutup
        }
      }
      if (workerRef.current === worker) workerRef.current = null;
      if (!stoppedRef.current) setRecognizing(false);
    }
  }

  function pakaiSimulasi() {
    if (disabled) return;
    setHasil(CONTEJ_PLAT);
    setRaw(CONTEJ_PLAT.replace(/\s/g, ""));
    onChange?.(CONTEJ_PLAT);
    setInfo(
      "Simulasi bacaan ANPR diterapkan. Plat bisa dikoreksi di kolom manual.",
    );
    setError("");
  }

  const cobaUlang = () => {
    setError("");
    setInfo("");
    setReady(false);
    setAttempt((n) => n + 1);
  };
  const gantiKamera = () => {
    setDeviceId("");
    setFacing((f) => (f === "environment" ? "user" : "environment"));
  };
  const subTeks = dark ? "text-[#617181]" : "text-[#617181]";
  const tombolNetral = dark
    ? "bg-[#F7F5F0]/5 border border-[#263746]/15 text-[#263746]/85 hover:bg-[#F7F5F0]/10"
    : "bg-[#F7F5F0] border border-[#263746]/10 text-[#263746] hover:bg-[#F7F5F0]";

  return (
    <div
      className={`p-3 rounded-2xl border space-y-2.5 ${dark ? "bg-[#F7F5F0]/40 border-[#263746]/10" : "bg-[#F7F5F0] border-[#263746]/10"}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F8F68]">
          <Camera className="w-4 h-4" />
          <span>ANPR Kamera · Simulasi OCR</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-[#F7F5F0]/10 text-[#617181]"
          aria-label="Tutup kamera ANPR"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#2F8F68]/35">
        <video
          ref={videoRef}
          muted
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="pointer-events-none absolute inset-x-[16%] inset-y-[26%] rounded-xl border-2 border-[#2F8F68]/85" />
        {!error && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-[#F7F5F0]/70 text-[#263746]/90 text-[10px] font-semibold whitespace-nowrap">
            {recognizing
              ? "Membaca plat nomor…"
              : ready
                ? "Arahkan kamera ke plat nomor…"
                : "Menyiapkan kamera…"}
          </div>
        )}
      </div>
      {devices.length > 1 && (
        <label className="block">
          <span className={`text-[10px] font-bold ${subTeks}`}>
            Pilih kamera
          </span>
          <select
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            className={`w-full min-h-[36px] rounded-lg border text-[11px] px-2 mt-1 ${dark ? "bg-[#F7F5F0]/5 border-[#263746]/15 text-[#263746]" : "bg-[#F7F5F0] border-[#263746]/15 text-[#263746]"}`}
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
      {hasil && !error && (
        <div className="rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 px-2.5 py-2 text-[11px] text-[#2F8F68] font-mono font-bold uppercase">
          Plat terbaca: {hasil}
        </div>
      )}
      {raw && (
        <div className={`text-[10px] leading-relaxed ${subTeks}`}>
          Teks OCR mentah:{" "}
          <span className="font-mono">{raw.slice(0, 120)}</span>
        </div>
      )}
      {error ? (
        <div className="rounded-lg bg-[#F7F5F0] border border-[#263746]/14 px-2.5 py-2 text-[10px] leading-relaxed text-[#263746]">
          {error}
        </div>
      ) : (
        <p className={`text-[10px] leading-relaxed ${subTeks}`}>
          {info ||
            "Simulasi ANPR: OCR berjalan di browser. Kamera perlu localhost / HTTPS; model diunduh saat pertama kali."}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={jalankanOcr}
          disabled={recognizing || !ready || disabled}
          className="min-h-[36px] rounded-lg border border-[#2F8F68]/45 bg-[#2F8F68]/10 text-[#2F8F68] text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{recognizing ? "Membaca…" : "Baca Plat (OCR)"}</span>
        </button>
        <button
          type="button"
          onClick={pakaiSimulasi}
          disabled={disabled}
          className="min-h-[36px] rounded-lg border border-[#2F8F68]/50 bg-[#2F8F68]/10 text-[#2F8F68] text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Simulasi Bacaan</span>
        </button>
        <button
          type="button"
          onClick={cobaUlang}
          className={`min-h-[36px] rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 ${tombolNetral}`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Ulang</span>
        </button>
        <button
          type="button"
          onClick={gantiKamera}
          className={`min-h-[36px] rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 ${tombolNetral}`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Ganti Kamera</span>
        </button>
      </div>
    </div>
  );
}
