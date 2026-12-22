import { useEffect, useState } from "react";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { Volume2, VolumeX } from "lucide-react";
import { buildQrLink, formatWaktu } from "../api.js";

export function VehicleTypeIcon({ jenis, className = "w-5 h-5" }) {
  if (jenis === "Mobil") {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 11l2-5h10l2 5" />
        <rect x="3" y="11" width="18" height="6" rx="2" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="17" cy="17" r="2" />
      </svg>
    );
  }
  if (jenis === "Motor") {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5.5" cy="16.5" r="3" />
        <circle cx="18.5" cy="16.5" r="3" />
        <path d="M5.5 16.5L10 10h4l2 4.5" />
        <path d="M13 7h3l2.5 3" />
      </svg>
    );
  }
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="5.5" cy="16.5" r="3.5" />
      <circle cx="18.5" cy="16.5" r="3.5" />
      <path d="M5.5 16.5L10 9h4l4.5 7.5" />
      <path d="M10 9l2 7.5h4" />
    </svg>
  );
}

export function TicketQrSvg({
  code,
  size = 84,
  showDownload = false,
  kind = "tiket",
}) {
  const [dataUrl, setDataUrl] = useState("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(buildQrLink(code || "#PA-0000", kind), {
      width: Math.max(180, size * 2),
      margin: 1,
      color: { dark: "#263746", light: "#F7F5F0" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [code, size, kind]);

  return (
    <div className="inline-flex flex-col items-center gap-1 shrink-0">
      <div
        style={{ width: size, height: size }}
        className="bg-[#F7F5F0] p-1 rounded-xl border border-[#263746]/15 flex items-center justify-center overflow-hidden"
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR ${code}`}
            className="w-full h-full object-contain"
          />
        ) : (
          <span className="text-[10px] font-mono text-[#263746]">{code}</span>
        )}
      </div>
      {showDownload && dataUrl && (
        <a
          href={dataUrl}
          download={`QR-${String(code).replace("#", "")}.png`}
          className="text-[10px] font-semibold text-[#2F8F68] hover:underline"
        >
          Unduh QR
        </a>
      )}
    </div>
  );
}

/** QR stasioner zona parkir, dipindai kamera saat Tap In / Tap Out. */
export function ZonaQrSvg({ idZona, size = 110 }) {
  const [dataUrl, setDataUrl] = useState("");
  const payload = `PARKIRAJA-ZONA:${idZona}`;
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: Math.max(220, size * 2),
      margin: 1,
      color: { dark: "#263746", light: "#F7F5F0" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [payload, size]);
  return (
    <div
      style={{ width: size, height: size }}
      className="bg-[#F7F5F0] p-1.5 rounded-xl border border-[#263746]/15 flex items-center justify-center overflow-hidden shrink-0"
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={payload}
          className="w-full h-full object-contain"
        />
      ) : (
        <span className="text-[9px] font-mono text-[#263746] text-center break-all">
          {payload}
        </span>
      )}
    </div>
  );
}

export function decodeQrFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar QR."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak valid."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas tidak tersedia untuk membaca QR."));
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height);
        if (!decoded || !decoded.data) {
          reject(
            new Error(
              "QR tidak terbaca di gambar ini. Gunakan gambar QR ParkirAja yang jelas.",
            ),
          );
          return;
        }
        resolve(decoded.data.trim());
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AnprCameraCard({
  jenis = "Mobil",
  plat,
  camLabel = "CAM-PVJ-GATE01",
  waktu,
  compact = false,
  sensorWarning = false,
  empty = false,
  emptyLabel = "Area Gerbang Kosong (Standby)",
  gateStatus = "standby", // 'standby' | 'open' | 'warning' | 'closed'
  gateSuccessLabel = "",
}) {
  const warn = !empty && (sensorWarning || (jenis !== "Sepeda" && !plat));
  const isOpen = gateStatus === "open";
  const borderClass = warn
    ? "border-[#263746]/14"
    : isOpen
      ? "border-[#263746]/14 ring-1 ring-[#2F8F68]/40"
      : "border-[#263746]";

  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-[#F7F5F0] border ${borderClass} text-[#263746] ${
        compact ? "h-32" : "h-40"
      } flex flex-col justify-between p-3`}
    >
      {/* Subtle asphalt lane & barrier background */}
      <div className="absolute inset-0 pointer-events-none opacity-35">
        <div className="absolute inset-x-0 bottom-0 h-10 bg-[#F7F5F0]/35" />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-3 w-28 border-t-2 border-dashed border-[#263746]/25" />
      </div>

      {/* Header camera label & live status */}
      <div className="flex items-center justify-between text-[10px] font-mono z-10 gap-1">
        <span className="px-2 py-0.5 rounded bg-[#F7F5F0]/55 text-[#263746]/90 tracking-wide truncate">
          {camLabel}
        </span>
        <span
          className={`px-2 py-0.5 rounded font-bold shrink-0 ${
            isOpen
              ? "bg-[#F7F5F0] text-[#263746] border border-[#263746]/14"
              : warn
                ? "bg-[#F7F5F0] text-[#263746]"
                : "bg-[#F7F5F0]/55 text-[#263746]/80"
          }`}
        >
          {waktu ? formatWaktu(waktu) : empty ? "STANDBY" : "LIVE"}
        </span>
      </div>

      {/* Barrier Gate Arm Graphic on Right Side */}
      <div className="absolute right-3 bottom-7 z-10 pointer-events-none flex items-end gap-1">
        <svg width="64" height="52" viewBox="0 0 64 52" fill="none">
          {/* Barrier arm: raised & green when open, horizontal & amber/red when warning/closed */}
          {isOpen ? (
            <line
              x1="46"
              y1="30"
              x2="18"
              y2="6"
              stroke="#2F8F68"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          ) : (
            <line
              x1="46"
              y1="30"
              x2="4"
              y2="30"
              stroke={warn ? "#F7F5F0" : "#2F8F68"}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
          {/* Barrier box pillar */}
          <rect
            x="42"
            y="24"
            width="16"
            height="24"
            rx="3"
            fill="#263746"
            stroke="#617181"
            strokeWidth="1.5"
          />
          <circle
            cx="50"
            cy="31"
            r="3"
            fill={isOpen ? "#2F8F68" : warn ? "#F7F5F0" : "#2F8F68"}
          />
        </svg>
      </div>

      {/* Vehicle or Empty Standby Center View */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-95 pr-8">
        {empty ? (
          <div className="text-center space-y-1">
            <div className="w-10 h-10 rounded-full bg-[#F7F5F0]/5 border border-[#263746]/15 flex items-center justify-center mx-auto">
              <span
                className={`w-2.5 h-2.5 rounded-full ${isOpen ? "bg-[#F7F5F0]" : "bg-slate-400"}`}
              />
            </div>
            <div className="text-[10px] font-mono text-[#263746]/60 px-2">
              {emptyLabel}
            </div>
          </div>
        ) : (
          <>
            {jenis === "Mobil" && (
              <svg width="150" height="68" viewBox="0 0 180 80" fill="none">
                <path
                  d="M18 48 C22 30, 48 22, 85 22 C115 22, 138 30, 158 44 L164 56 L16 56 Z"
                  fill={isOpen ? "#2F8F68" : "#263746"}
                />
                <path d="M48 36 L68 25 L108 25 L126 36 Z" fill="#F7F5F0" />
                <circle
                  cx="48"
                  cy="56"
                  r="12"
                  fill="#263746"
                  stroke="#617181"
                  strokeWidth="3"
                />
                <circle
                  cx="134"
                  cy="56"
                  r="12"
                  fill="#263746"
                  stroke="#617181"
                  strokeWidth="3"
                />
                <rect
                  x="82"
                  y="47"
                  width="24"
                  height="7"
                  rx="1.5"
                  fill="#F7F5F0"
                />
              </svg>
            )}
            {jenis === "Motor" && (
              <svg width="132" height="68" viewBox="0 0 150 80" fill="none">
                <circle
                  cx="38"
                  cy="54"
                  r="13"
                  stroke="#617181"
                  strokeWidth="4"
                  fill="#263746"
                />
                <circle
                  cx="112"
                  cy="54"
                  r="13"
                  stroke="#617181"
                  strokeWidth="4"
                  fill="#263746"
                />
                <path
                  d="M38 54 L65 34 L98 30 L112 54 L85 50 Z"
                  fill={isOpen ? "#2F8F68" : "#263746"}
                />
                <path
                  d="M88 24 L106 24"
                  stroke="#F7F5F0"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {jenis === "Sepeda" && (
              <svg width="132" height="68" viewBox="0 0 150 80" fill="none">
                <circle
                  cx="42"
                  cy="52"
                  r="14"
                  stroke="#F7F5F0"
                  strokeWidth="3"
                />
                <circle
                  cx="108"
                  cy="52"
                  r="14"
                  stroke="#F7F5F0"
                  strokeWidth="3"
                />
                <path
                  d="M42 52 L68 32 L98 32 L76 52 Z"
                  stroke="#2F8F68"
                  strokeWidth="3.5"
                  fill="none"
                />
                <path d="M98 32 L108 52" stroke="#F7F5F0" strokeWidth="3" />
              </svg>
            )}
          </>
        )}
      </div>

      {/* Footer status */}
      <div className="flex items-center justify-between text-[10px] font-mono z-10 gap-1">
        {empty ? (
          <span
            className={`px-2 py-0.5 rounded font-semibold ${
              isOpen
                ? "bg-[#F7F5F0] text-[#263746]"
                : "bg-[#F7F5F0]/10 text-[#263746]/75"
            }`}
          >
            {gateSuccessLabel ||
              (isOpen ? "GERBANG HIJAU: TERBUKA" : "GERBANG STANDBY · KOSONG")}
          </span>
        ) : (
          <span
            className={`px-2 py-0.5 rounded font-semibold truncate ${
              warn
                ? "bg-[#F7F5F0] text-[#263746]"
                : isOpen
                  ? "bg-[#F7F5F0] text-[#263746]"
                  : "bg-[#2F8F68] text-[#263746]"
            }`}
          >
            {warn
              ? "ANPR: GAGAL BACA"
              : gateSuccessLabel || `ANPR: ${plat || "SEPEDA"}`}
          </span>
        )}
        <span className="px-2 py-0.5 rounded bg-[#F7F5F0]/55 text-[#2F8F68] font-bold uppercase shrink-0">
          {empty ? "IDLE" : jenis}
        </span>
      </div>
    </div>
  );
}

export function ZoneParkingCctvCard({
  zona,
  vehicleFilter = "Semua",
  parkedTickets = [],
}) {
  if (!zona) return null;
  const showMobil = vehicleFilter === "Semua" || vehicleFilter === "Mobil";
  const showMotor = vehicleFilter === "Semua" || vehicleFilter === "Motor";
  const showSepeda = vehicleFilter === "Semua" || vehicleFilter === "Sepeda";

  const countMobil = showMobil
    ? Math.min(4, Math.max(0, zona.terisi_mobil || 0))
    : 0;
  const countMotor = showMotor
    ? Math.min(4, Math.max(0, zona.terisi_motor || 0))
    : 0;
  const countSepeda = showSepeda
    ? Math.min(3, Math.max(0, zona.terisi_sepeda || 0))
    : 0;
  const totalVisible = countMobil + countMotor + countSepeda;

  return (
    <div className="relative rounded-xl overflow-hidden bg-[#F7F5F0] border border-[#263746] text-[#263746] p-3.5 space-y-3">
      {/* Header CCTV Zona (Tanpa ANPR) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-[#F7F5F0]/55 text-[#263746]/90">
            CAM-ZONA · {zona.nama_zona.toUpperCase()}
          </span>
          <span className="px-2 py-0.5 rounded bg-[#2F8F68]/25 text-[#2F8F68] font-sans font-semibold">
            {zona.nama_kawasan_lantai} · Dekat {zona.area_dekat}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#F7F5F0]/55 text-[#263746] font-bold">
          LIVE AREA ZONA
        </span>
      </div>

      {/* Visual Area Gedung & Slot Parkir Dalam */}
      <div className="relative rounded-xl bg-[#263746] border border-[#263746]/10 p-3 min-h-[132px] flex flex-col justify-between gap-3">
        {/* Landmark / Building Pillar Sign */}
        <div className="flex items-center justify-between text-[10px]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#263746] border border-[#263746]/15 text-[#F7F5F0] font-semibold">
            <svg
              className="w-3.5 h-3.5 text-[#2F8F68]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
              <path d="M9 9v.01M9 12v.01M9 15v.01" />
            </svg>
            <span>Area {zona.area_dekat}</span>
          </div>
          <span className="text-[#263746]/65 font-mono">
            {totalVisible > 0
              ? `${(showMobil ? zona.terisi_mobil : 0) + (showMotor ? zona.terisi_motor : 0) + (showSepeda ? zona.terisi_sepeda : 0)} Terparkir di Zona Ini`
              : "Area Parkir Zona Kosong"}
          </span>
        </div>

        {/* Parking Bays Grid */}
        {totalVisible === 0 ? (
          <div className="py-4 text-center space-y-1.5">
            <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto opacity-35">
              {[1, 2, 3, 4].map((bay) => (
                <div
                  key={bay}
                  className="h-9 rounded border border-dashed border-[#263746]/40 flex items-center justify-center text-[9px] font-mono"
                >
                  P-{bay}
                </div>
              ))}
            </div>
            <div className="text-[10px] text-[#263746]/55 font-mono">
              Kamera memantau area {zona.nama_zona} — belum ada kendaraan{" "}
              {vehicleFilter === "Semua" ? "" : vehicleFilter} terparkir
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Array.from({ length: countMobil }).map((_, i) => (
              <div
                key={`mbl-${i}`}
                className="rounded-lg border border-[#263746]/14 bg-[#F7F5F0] p-2 flex flex-col items-center justify-center gap-1"
              >
                <VehicleTypeIcon
                  jenis="Mobil"
                  className="w-6 h-6 text-[#263746]"
                />
                <span className="text-[9px] font-mono text-[#263746]">
                  Mobil #{i + 1}
                </span>
              </div>
            ))}
            {Array.from({ length: countMotor }).map((_, i) => (
              <div
                key={`mtr-${i}`}
                className="rounded-lg border border-[#263746]/14 bg-[#F7F5F0] p-2 flex flex-col items-center justify-center gap-1"
              >
                <VehicleTypeIcon
                  jenis="Motor"
                  className="w-6 h-6 text-[#263746]"
                />
                <span className="text-[9px] font-mono text-[#263746]">
                  Motor #{i + 1}
                </span>
              </div>
            ))}
            {Array.from({ length: countSepeda }).map((_, i) => (
              <div
                key={`spd-${i}`}
                className="rounded-lg border border-[#2F8F68]/45 bg-[#2F8F68]/10 p-2 flex flex-col items-center justify-center gap-1"
              >
                <VehicleTypeIcon
                  jenis="Sepeda"
                  className="w-6 h-6 text-[#2F8F68]"
                />
                <span className="text-[9px] font-mono text-[#263746]">
                  Sepeda #{i + 1}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Active tickets parked in this zone */}
        {parkedTickets.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#263746]/10">
            {parkedTickets.map((t) => (
              <span
                key={t.id_tiket}
                className="px-2 py-0.5 rounded bg-[#F7F5F0]/10 text-[10px] font-mono text-[#263746]/90"
              >
                {t.kode_tiket} · {t.jenis_kendaraan} (
                {t.plat_nomor || "Tanpa Plat"})
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function GateBarrierVisual({
  status = "open", // 'open' | 'warning'
  title = "Palang Gerbang Terbuka",
  subtitle = "Akses gerbang dibuka hijau",
  kodeTiket,
}) {
  const isOpen = status === "open";
  return (
    <div
      className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
        isOpen
          ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] dark:text-[#263746]"
          : "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] dark:text-[#263746]"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-14 h-11 rounded-lg bg-[#F7F5F0] border border-[#263746]/15 flex items-center justify-center shrink-0">
          <svg width="46" height="36" viewBox="0 0 64 52" fill="none">
            {isOpen ? (
              <line
                x1="46"
                y1="30"
                x2="18"
                y2="6"
                stroke="#2F8F68"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ) : (
              <line
                x1="46"
                y1="30"
                x2="4"
                y2="30"
                stroke="#F7F5F0"
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}
            <rect
              x="42"
              y="24"
              width="16"
              height="24"
              rx="3"
              fill="#263746"
              stroke="#617181"
              strokeWidth="1.5"
            />
            <circle
              cx="50"
              cy="31"
              r="3.5"
              fill={isOpen ? "#2F8F68" : "#F7F5F0"}
            />
          </svg>
        </div>
        <div className="min-w-0">
          <div
            className={`text-xs font-bold ${isOpen ? "text-[#263746]" : "text-[#263746]"}`}
          >
            {title}
          </div>
          <div className="text-[11px] opacity-85 truncate">{subtitle}</div>
        </div>
      </div>
      {kodeTiket && (
        <span
          className={`px-2 py-1 rounded-lg font-mono text-[10px] font-bold shrink-0 ${
            isOpen
              ? "bg-[#F7F5F0] text-[#263746]"
              : "bg-[#F7F5F0] text-[#263746]"
          }`}
        >
          {kodeTiket}
        </span>
      )}
    </div>
  );
}

export function speakRouteVoice(text) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = 1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Abaikan jika browser tidak mendukung Web Speech
  }
}

export function HallwayMap2D({
  zones = [],
  vehicleType = "Mobil",
  targetZoneId = null,
  activeZoneId = null,
  onSelectZone,
  floorOptions = [],
  activeFloor = "",
  onSelectFloor,
  routeStarted = false,
  navMode = "visual_suara", // visual_suara | visual | suara
  onNavModeChange,
  dark = true,
  compact = false,
  hideVoiceControls = false,
  hideRoutePath = false,
}) {
  const [animProgress, setAnimProgress] = useState(0);

  const floorZones = activeFloor
    ? zones.filter((z) => z.nama_kawasan_lantai === activeFloor)
    : zones;

  const targetZone = zones.find(
    (z) => z.id_zona === (targetZoneId || activeZoneId),
  );
  const selectedFloorIdx = Math.max(0, floorOptions.indexOf(activeFloor));
  const nextUpperFloor =
    floorOptions.length > 1
      ? floorOptions[(selectedFloorIdx + 1) % floorOptions.length]
      : null;
  const basementFloors = floorOptions.filter((f) =>
    /basement|bawah|lg/i.test(f),
  );
  const nextLowerFloor =
    floorOptions.length > 1
      ? basementFloors.find((f) => f !== activeFloor) ||
        floorOptions[
          (selectedFloorIdx - 1 + floorOptions.length) % floorOptions.length
        ]
      : null;

  function slotInfo(z) {
    if (vehicleType === "Mobil")
      return { terisi: z.terisi_mobil, kap: z.kapasitas_mobil };
    if (vehicleType === "Motor")
      return { terisi: z.terisi_motor, kap: z.kapasitas_motor };
    return { terisi: z.terisi_sepeda, kap: z.kapasitas_sepeda };
  }

  const resolvedTargetId = targetZoneId || activeZoneId;
  const targetIndexInFloor = floorZones.findIndex(
    (z) => z.id_zona === resolvedTargetId,
  );
  const targetRow =
    targetIndexInFloor >= 0 ? Math.floor(targetIndexInFloor / 2) : -1;
  const targetIsLeft =
    targetIndexInFloor >= 0 ? targetIndexInFloor % 2 === 0 : false;

  // Group into pairs of 2 per row so every row sits directly above its horizontal blue road
  const zoneRows = [];
  for (let i = 0; i < floorZones.length; i += 2) {
    zoneRows.push(floorZones.slice(i, i + 2));
  }
  const rowCount = Math.max(1, zoneRows.length);

  // Exact proportional pixel coordinate space (400 x totalH) matching DOM layout below
  const MAP_W = 400;
  const TOP_PAD = 18;
  const CARD_H = compact ? 58 : 66;
  const LANE_GAP = 26;
  const ROW_STEP = CARD_H + LANE_GAP;
  const BOTTOM_STALK = 30;
  const totalH = TOP_PAD + rowCount * ROW_STEP + BOTTOM_STALK;

  const startX = 200;
  const startY = totalH - 10;
  const laneY =
    targetRow >= 0
      ? TOP_PAD + targetRow * ROW_STEP + CARD_H + Math.round(LANE_GAP / 2)
      : totalH - 40;
  const padX = targetIsLeft ? 94 : 306;
  const padY =
    targetRow >= 0 ? TOP_PAD + targetRow * ROW_STEP + CARD_H - 2 : laneY;

  useEffect(() => {
    if (!routeStarted || targetRow < 0) {
      setAnimProgress(0);
      return;
    }
    setAnimProgress(0.04);
    const id = setInterval(() => {
      setAnimProgress((prev) => (prev >= 1 ? 0.04 : Math.min(1, prev + 0.035)));
    }, 85);
    return () => clearInterval(id);
  }, [routeStarted, targetRow, resolvedTargetId]);

  // Compute vehicle coordinates strictly along the central blue lane -> horizontal blue lane -> yellow stop pad
  let markerX = startX;
  let markerY = startY;
  if (targetRow >= 0 && routeStarted) {
    const seg1 = Math.max(1, startY - laneY); // Up central blue lane
    const seg2 = Math.max(1, Math.abs(padX - startX)); // Left/Right along horizontal blue lane
    const seg3 = Math.max(1, laneY - padY); // Step up onto the yellow stop pad
    const totalDist = seg1 + seg2 + seg3;
    const r1 = seg1 / totalDist;
    const r2 = (seg1 + seg2) / totalDist;

    if (animProgress <= r1) {
      const t = animProgress / Math.max(0.01, r1);
      markerX = startX;
      markerY = startY - seg1 * t;
    } else if (animProgress <= r2) {
      const t = (animProgress - r1) / Math.max(0.01, r2 - r1);
      markerX = startX + (padX - startX) * t;
      markerY = laneY;
    } else {
      const t = (animProgress - r2) / Math.max(0.01, 1 - r2);
      markerX = padX;
      markerY = laneY - seg3 * t;
    }
  }

  const mapBoxBg = dark
    ? "bg-[#F7F5F0] border-[#263746]/10"
    : "bg-[#F7F5F0] border-[#263746]/15";
  const blueRoadClass = "bg-[#263746] border border-[#263746]";

  return (
    <div className="space-y-2.5">
      {floorOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {floorOptions.map((lt) => (
            <button
              key={lt}
              type="button"
              onClick={() => onSelectFloor?.(lt)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                activeFloor === lt
                  ? "bg-[#2F8F68] text-[#263746] border-[#2F8F68]"
                  : dark
                    ? "bg-[#F7F5F0] text-[#263746]/75 border-[#263746]/10"
                    : "bg-[#F7F5F0] text-[#617181] border-[#263746]/15"
              }`}
            >
              {lt}
            </button>
          ))}
        </div>
      )}

      {targetZone && (
        <div className="rounded-xl px-3 py-2.5 bg-[#2F8F68] text-[#263746] space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-bold">Target: {targetZone.nama_zona}</div>
              <div className="text-[11px] opacity-90 truncate">
                Dekat {targetZone.area_dekat} · {targetZone.nama_kawasan_lantai}
              </div>
            </div>
            {!hideVoiceControls && onNavModeChange && (
              <div className="flex gap-1 bg-[#F7F5F0]/20 p-1 rounded-lg text-[10px] shrink-0">
                {[
                  { id: "visual_suara", label: "Visual+Suara" },
                  { id: "suara", label: "Suara" },
                  { id: "visual", label: "Visual" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onNavModeChange(m.id)}
                    className={`px-2 py-0.5 rounded font-semibold ${
                      navMode === m.id
                        ? "bg-[#F7F5F0] text-[#263746]"
                        : "text-[#263746]/80"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Suara-Only Mode Panel */}
      {navMode === "suara" && targetZone ? (
        <div
          className={`rounded-2xl border p-5 text-center space-y-3 ${mapBoxBg}`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto">
            <Volume2 className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold">Panduan Suara Aktif</div>
          <p className="text-xs opacity-90 leading-relaxed">
            Menuju <strong>{targetZone.nama_zona}</strong> (
            {targetZone.nama_kawasan_lantai}). {targetZone.arah_find_my}
          </p>
          <button
            type="button"
            onClick={() =>
              speakRouteVoice(
                `Menuju ${targetZone.nama_zona} dekat ${targetZone.area_dekat} di ${targetZone.nama_kawasan_lantai}. ${targetZone.arah_find_my}`,
              )
            }
            className="px-4 py-2 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Putar Suara Panduan</span>
          </button>
        </div>
      ) : (
        <div
          className={`rounded-2xl border p-3 space-y-2 relative overflow-hidden ${mapBoxBg}`}
        >
          {/* Ramp Atas: Menuju Lantai Selanjutnya */}
          {floorOptions.length > 1 && nextUpperFloor && (
            <button
              type="button"
              onClick={() => onSelectFloor?.(nextUpperFloor)}
              className={`w-full py-1.5 px-3 rounded-xl border text-[10px] font-bold tracking-wide text-center flex items-center justify-center gap-1.5 ${
                dark
                  ? "border-[#263746]/60 text-[#263746] bg-[#F7F5F0]"
                  : "border-[#263746]/50 text-[#263746] bg-[#F7F5F0]"
              }`}
            >
              <span>↑ MENUJU LANTAI SELANJUTNYA ({nextUpperFloor})</span>
            </button>
          )}

          {/* Grid Jalan Biru + Kotak Zona + Kotak Kuning Pemberhentian + Rute SVG */}
          <div className="relative w-full" style={{ height: `${totalH}px` }}>
            {/* Jalur Vertikal Utama (Biru, nyambung dari atas hingga Titik Mulai bawah) */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-7 rounded-sm z-0 ${blueRoadClass}`}
            />

            {/* Baris Zona + Jalur Horizontal Biru di Bawah Tiap Baris */}
            {zoneRows.map((pair, rowIdx) => {
              const rowTop = TOP_PAD + rowIdx * ROW_STEP;
              const hLaneTop =
                rowTop + CARD_H + Math.round((LANE_GAP - 16) / 2);
              return (
                <div key={`row-${rowIdx}`}>
                  {/* Jalan Horizontal Biru di bawah baris zona ini */}
                  <div
                    style={{ top: `${hLaneTop}px`, height: "16px" }}
                    className={`absolute left-2 right-2 rounded-sm z-0 ${blueRoadClass}`}
                  />

                  {/* Sepasang Zona Kiri & Kanan */}
                  <div
                    style={{ top: `${rowTop}px`, height: `${CARD_H}px` }}
                    className="absolute inset-x-0 grid grid-cols-2 gap-11 px-2 z-20"
                  >
                    {pair.map((zona) => {
                      const { terisi, kap } = slotInfo(zona);
                      const sisa = Math.max(0, kap - terisi);
                      const penuh = sisa === 0;
                      const isTarget = resolvedTargetId === zona.id_zona;
                      return (
                        <button
                          key={zona.id_zona}
                          type="button"
                          onClick={() => onSelectZone?.(zona)}
                          className={`relative h-full rounded-xl border text-center px-2 flex flex-col items-center justify-center transition-colors duration-200 ${
                            isTarget
                              ? "border-[#2F8F68] bg-[#2F8F68]/20 ring-2 ring-[#2F8F68]"
                              : dark
                                ? "border-[#263746]/20 bg-[#F7F5F0] hover:border-[#2F8F68]"
                                : "border-[#263746]/25 bg-[#F7F5F0] hover:border-[#2F8F68]"
                          }`}
                        >
                          <div
                            className={`font-bold truncate w-full ${compact ? "text-[11px]" : "text-xs"}`}
                          >
                            {zona.nama_zona}
                          </div>
                          <div
                            className={`truncate w-full text-[10px] font-semibold ${penuh ? "text-[#263746]" : "text-[#2F8F68]"}`}
                          >
                            {zona.area_dekat} · Sisa {sisa}
                          </div>

                          {/* Kotak Kuning: Titik Pemberhentian Navigasi / Gate Tap-In & Tap-Out Zona */}
                          <span
                            title="Titik Pemberhentian & Gate Tap-In/Out Zona"
                            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-3.5 rounded-md border flex items-center justify-center text-[7px] font-bold uppercase tracking-tight  ${
                              isTarget
                                ? "bg-[#2F8F68] border-[#263746] text-[#263746]"
                                : "bg-[#2F8F68] border-[#263746]/40 text-[#263746]"
                            }`}
                          >
                            STOP
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Titik Mulai di Gate-In Tengah Bawah */}
            <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-md bg-[#2F8F68] border border-[#263746] text-[#263746] text-[8px] font-extrabold uppercase tracking-wider whitespace-nowrap">
              Titik Mulai (Gate In)
            </div>

            {/* Rute Garis Putus-Putus Kuning Emas Mengikuti Jalan Biru & Berhenti Tepat di Kotak Kuning */}
            {!hideRoutePath && targetRow >= 0 && (
              <svg
                viewBox={`0 0 ${MAP_W} ${totalH}`}
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              >
                <path
                  d={`M ${startX} ${startY} L ${startX} ${laneY} L ${padX} ${laneY} L ${padX} ${padY}`}
                  fill="none"
                  stroke="#2F8F68"
                  strokeWidth="4"
                  strokeDasharray="7 5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={startX}
                  cy={startY}
                  r="5"
                  fill="#2F8F68"
                  stroke="#263746"
                  strokeWidth="1.5"
                />
                <circle
                  cx={padX}
                  cy={padY}
                  r="5.5"
                  fill="#2F8F68"
                  stroke="#2F8F68"
                  strokeWidth="2"
                />
              </svg>
            )}

            {/* Ikon Kendaraan Bergerak Mengikuti Jalan Biru Menuju Kotak Kuning */}
            {targetRow >= 0 && routeStarted && (
              <div
                style={{
                  left: `${(markerX / MAP_W) * 100}%`,
                  top: `${(markerY / totalH) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-[#2F8F68] text-[#263746] border-2 border-[#263746] flex items-center justify-center pointer-events-none transition-colors duration-200 duration-200"
              >
                <VehicleTypeIcon jenis={vehicleType} className="w-4 h-4" />
              </div>
            )}
          </div>

          {/* Ramp Bawah: Menuju Basement / Lantai Bawah + Info Gate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[10px] font-bold">
            {floorOptions.length > 1 && nextLowerFloor ? (
              <button
                type="button"
                onClick={() => onSelectFloor?.(nextLowerFloor)}
                className={`py-1.5 px-2.5 rounded-lg border text-center transition-colors ${
                  dark
                    ? "border-[#2F8F68]/50 bg-[#2F8F68]/15 text-[#2F8F68]"
                    : "border-[#2F8F68]/50 bg-[#2F8F68]/20 text-[#263746]"
                }`}
              >
                ↓ MENUJU BASEMENT / BAWAH ({nextLowerFloor})
              </button>
            ) : (
              <div
                className={`py-1.5 px-2.5 rounded-lg border text-center flex items-center justify-center gap-1 ${
                  dark
                    ? "border-[#2F8F68]/40 bg-[#2F8F68]/10 text-[#2F8F68]"
                    : "border-[#2F8F68]/40 bg-[#2F8F68]/15 text-[#263746]"
                }`}
              >
                {navMode === "visual" ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
                <span>{activeFloor || "Area Parkir"}</span>
              </div>
            )}
            <div
              className={`py-1.5 px-2.5 rounded-lg border text-center ${
                dark
                  ? "border-[#2F8F68]/50 bg-[#2F8F68]/15 text-[#2F8F68]"
                  : "border-[#2F8F68]/40 bg-[#F7F5F0] text-[#263746]"
              }`}
            >
              GATE IN / GATE OUT LOKASI
            </div>
          </div>

          {/* Legenda Jalan Biru & Titik Pemberhentian Kuning */}
          <div
            className={`flex flex-wrap items-center justify-center gap-3 pt-1 text-[10px] ${dark ? "text-[#263746]/75" : "text-[#617181]"}`}
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-2 rounded-sm bg-[#263746] inline-block" />
              <span>Jalur Kendaraan</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-2.5 rounded-sm bg-[#2F8F68] inline-block" />
              <span>Titik Berhenti / Gate Zona Tap-In & Out</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function formatLiveDuration(isoStart) {
  const diff = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoStart).getTime()) / 1000),
  );
  const j = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const d = diff % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(j)}j : ${pad(m)}m : ${pad(d)}d`;
}
