import { useState } from "react";
import { Camera, Keyboard, Play, ZapOff } from "lucide-react";
/** * Remote control demo untuk skenario ANPR. * Terpisah dari form Gate-In: pilih mode lalu satu klik jalankan Gate-In. * * Mode: * - manual -> form plat terisi contoh, bisa diketik ulang * - kamera -> kamera ANPR langsung terbuka di layar HP * - gagal -> sensor gagal baca, tiket tanpa plat (verifikasi pos) */ const MODES =
  [
    { id: "manual", label: "Manual", icon: Keyboard, plat: "D 1892 AB" },
    { id: "kamera", label: "Kamera OCR", icon: Camera, plat: "" },
    { id: "gagal", label: "Sensor Gagal", icon: ZapOff, plat: "" },
  ];
const KETERANGAN = {
  manual:
    "Gate-In membuka form dengan plat contoh terisi — bisa langsung diubah manual.",
  kamera:
    "Gate-In langsung membuka kamera ANPR. Tekan “Baca Plat (OCR)” atau “Simulasi Bacaan” di layar HP.",
  gagal:
    "Gate-In menyimulasikan sensor gagal baca: tiket tanpa plat & menunggu verifikasi petugas pos.",
};
export function AnprDemoRemote({ onRun, defaultMode = "kamera", dark = true }) {
  const [mode, setMode] = useState(defaultMode);
  const aktif = MODES.find((m) => m.id === mode) || MODES[0];
  const subTeks = dark ? "text-[#263746]/50" : "text-[#617181]";
  return (
    <div
      className={`rounded-2xl border p-3 space-y-2.5 ${dark ? "bg-[#F7F5F0]/25 border-[#263746]/10" : "bg-[#F7F5F0] border-[#263746]/10"}`}
    >
      {" "}
      <div className="flex items-center justify-between gap-2">
        {" "}
        <div
          className={`flex items-center gap-1.5 text-[11px] font-bold ${dark ? "text-[#263746]" : "text-[#263746]"}`}
        >
          {" "}
          <Camera className="w-4 h-4 text-[#2F8F68]" />{" "}
          <span>Remote Simulasi ANPR</span>{" "}
        </div>{" "}
        <span className="font-mono text-[9px] font-bold text-[#2F8F68] uppercase">
          {" "}
          {aktif.label}{" "}
        </span>{" "}
      </div>{" "}
      <div className="grid grid-cols-3 gap-1.5">
        {" "}
        {MODES.map((m) => {
          const Icon = m.icon;
          const selected = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              title={KETERANGAN[m.id]}
              className={`min-h-[40px] rounded-xl border text-[9px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors ${selected ? "bg-[#2F8F68]/20 border-[#2F8F68]/70 text-[#2F8F68]" : dark ? "bg-[#F7F5F0]/[0.04] border-[#263746]/10 text-[#263746]/60 hover:bg-[#F7F5F0]/[0.08]" : "bg-[#F7F5F0] border-[#263746]/12 text-[#617181] hover:bg-[#F7F5F0]"}`}
            >
              {" "}
              <Icon className="w-3.5 h-3.5" /> <span>{m.label}</span>{" "}
            </button>
          );
        })}{" "}
      </div>{" "}
      <p className={`text-[10px] leading-relaxed ${subTeks}`}>
        {KETERANGAN[mode]}
      </p>{" "}
      <button
        type="button"
        onClick={() => onRun?.({ mode, plat: aktif.plat })}
        className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        {" "}
        <Play className="w-3.5 h-3.5" />{" "}
        <span>Jalankan Gate-In (ANPR)</span>{" "}
      </button>{" "}
    </div>
  );
}
