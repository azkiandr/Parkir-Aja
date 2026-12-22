import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Keyboard,
  MapPin,
  Power,
  QrCode,
  ScanLine,
  Ticket,
  ZapOff,
} from "lucide-react";
import { VehicleTypeIcon } from "../VisualWidgets.jsx";
const JENIS_LIST = ["Mobil", "Motor", "Sepeda"];
const GROUPS = [
  {
    id: "gatein",
    label: "01 · GATE-IN",
    hint: "Masuk area parkir",
    tone: "#2F8F68",
    buttons: [
      {
        id: "karcis",
        label: "Karcis QR",
        desc: "Gate-In langsung",
        icon: QrCode,
        action: "gatein",
        payload: { direct: true },
      },
      {
        id: "emoney",
        label: "Tap E-Money",
        desc: "Kartu FLAZZ-8801",
        icon: CreditCard,
        action: "gatein_emoney",
        payload: { uid_money: "FLAZZ-8801", direct: true },
      },
      {
        id: "anpr-kamera",
        label: "ANPR Kamera",
        desc: "Baca plat via OCR",
        icon: Camera,
        action: "gatein_anpr",
        payload: { anprMode: "kamera" },
      },
      {
        id: "anpr-manual",
        label: "ANPR Gagal",
        desc: "Input plat manual",
        icon: Keyboard,
        action: "anpr_manual",
        payload: { sensor_gagal: true, direct: true },
      },
    ],
  },
  {
    id: "parkir",
    label: "02 · DI DALAM PARKIR",
    hint: "Catat posisi kendaraan",
    tone: "#2F8F68",
    buttons: [
      {
        id: "tap-in",
        label: "Tap In Zona",
        desc: "Simpan posisi (1/2)",
        icon: MapPin,
        action: "tap_in",
      },
      {
        id: "tap-out",
        label: "Tap Out Zona",
        desc: "Selesai parkir (2/2)",
        icon: ScanLine,
        action: "tap_out",
      },
      {
        id: "tap-in-cam",
        label: "Tap In · Kamera",
        desc: "Scan QR Zona / Karcis",
        icon: Camera,
        action: "tap_in_camera",
      },
      {
        id: "tap-out-cam",
        label: "Tap Out · Kamera",
        desc: "Scan QR Zona / Karcis",
        icon: Camera,
        action: "tap_out_camera",
      },
    ],
  },
  {
    id: "pos",
    label: "03 · POS GATE-OUT",
    hint: "Verifikasi & pembayaran",
    tone: "#2F8F68",
    buttons: [
      {
        id: "scan-pos",
        label: "Scan QR di Pos",
        desc: "QR dipindai petugas",
        icon: QrCode,
        action: "scan_pos",
      },
      {
        id: "tap-pos",
        label: "Tap E-Money Pos",
        desc: "Kartu dipindai pos",
        icon: CreditCard,
        action: "scan_pos_emoney",
        payload: { uid_money: "FLAZZ-8801" },
      },
      {
        id: "bayar-qris",
        label: "Bayar QRIS",
        desc: "Lunas & palang hijau",
        icon: CheckCircle2,
        action: "bayar",
        payload: { metode: "QRIS" },
      },
      {
        id: "bayar-emoney",
        label: "Bayar E-Money",
        desc: "Lunas via kartu",
        icon: Ticket,
        action: "bayar",
        payload: { metode: "Kartu E-Money / Flazz", uid_money: "FLAZZ-8801" },
      },
    ],
  },
  {
    id: "admin",
    label: "04 · ADMIN / DARURAT",
    hint: "Penanganan khusus pos",
    tone: "#F7F5F0",
    admin: true,
    buttons: [
      {
        id: "verif-plat",
        label: "Verifikasi Plat",
        desc: "ANPR gagal → input manual",
        icon: Keyboard,
        action: "admin_verify",
        payload: {},
      },
      {
        id: "setujui-pos",
        label: "Setujui Pos",
        desc: "Konfirmasi scan keluar",
        icon: CheckCircle2,
        action: "admin_pos_verify",
      },
      {
        id: "darurat",
        label: "Gerbang Darurat",
        desc: "Palang dibuka petugas",
        icon: ZapOff,
        action: "admin_darurat",
        payload: { catatan: "Gerbang dibuka darurat dari Remote Demo" },
      },
    ],
  },
]; /** * Remote kontrol demo terpisah: semua tombol alur parkir ada di satu panel. * Tombol pengguna dijalankan lewat onUserAction, tombol admin lewat onAdminAction. */
export function DemoRemoteControl({
  lokasiId = 1,
  kendaraan = "Mobil",
  onUserAction = null,
  onAdminAction = null,
}) {
  const [jenis, setJenis] = useState(kendaraan || "Mobil");
  const [plat, setPlat] = useState("D 1892 AB");
  const [enabled, setEnabled] = useState(true);
  const [last, setLast] = useState(null);
  function run(group, button) {
    if (!enabled) return;
    const payload = {
      id_lokasi: lokasiId,
      jenis_kendaraan: jenis,
      ...(button.payload || {}),
    };
    if (
      ["gatein_anpr", "anpr_manual", "admin_verify"].includes(button.action)
    ) {
      payload.plat = plat;
    }
    if (group.admin) onAdminAction?.(button.action, payload);
    else onUserAction?.(button.action, payload);
    setLast({
      label: button.label,
      group: group.label,
      at: new Date().toLocaleTimeString("id-ID", { hour12: false }),
    });
  }
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#2F8F68]/35 bg-[#F7F5F0] p-3 space-y-3">
      {" "}
      <div className="pointer-events-none absolute -right-10 -top-12 w-32 h-32 rounded-full bg-[#2F8F68]/15 " />{" "}
      {/* Header remote + toggle master */}{" "}
      <div className="relative flex items-center justify-between gap-2">
        {" "}
        <div className="flex items-center gap-2 min-w-0">
          {" "}
          <span className="relative flex w-2.5 h-2.5 shrink-0">
            {" "}
            {enabled && (
              <span className="absolute inline-flex w-full h-full rounded-full bg-[#2F8F68] opacity-70 " />
            )}{" "}
            <span
              className={`relative inline-flex w-2.5 h-2.5 rounded-full ${enabled ? "bg-[#2F8F68]" : "bg-[#F7F5F0]/25"}`}
            />{" "}
          </span>{" "}
          <div className="min-w-0">
            {" "}
            <div className="font-display text-[11px] font-extrabold tracking-[0.14em] text-[#263746] truncate">
              {" "}
              REMOTE CONTROL DEMO{" "}
            </div>{" "}
            <div className="font-mono text-[8px] tracking-[0.18em] text-[#263746]/40">
              {" "}
              PARKIRAJA · CONTROL ROOM{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-1.5 shrink-0">
          {" "}
          <span
            className={`font-mono text-[9px] font-bold ${enabled ? "text-[#2F8F68]" : "text-[#263746]/30"}`}
          >
            {" "}
            {enabled ? "ON" : "OFF"}{" "}
          </span>{" "}
          <button
            type="button"
            onClick={() => setEnabled((v) => !v)}
            title={enabled ? "Matikan remote demo" : "Aktifkan remote demo"}
            className={`h-8 w-11 rounded-full border p-0.5 flex items-center transition-colors ${enabled ? "bg-[#2F8F68] border-[#2F8F68]" : "bg-[#F7F5F0]/10 border-[#263746]/20"}`}
          >
            {" "}
            <span
              className={`w-6 h-6 rounded-full bg-[#F7F5F0] flex items-center justify-center transition-transform ${enabled ? "translate-x-3" : "translate-x-0"}`}
            >
              {" "}
              <Power
                className={`w-3 h-3 ${enabled ? "text-[#2F8F68]" : "text-[#263746]/40"}`}
              />{" "}
            </span>{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
      {/* Toggle kendaraan — dipakai semua tombol di bawah */}{" "}
      <div
        className={`relative rounded-xl border border-[#263746]/10 bg-[#F7F5F0]/[0.04] p-2 ${!enabled ? "opacity-45" : ""}`}
      >
        {" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <span className="font-mono text-[9px] tracking-wider text-[#263746]/45">
            {" "}
            JENIS KENDARAAN{" "}
          </span>{" "}
          <span className="font-mono text-[9px] font-bold text-[#2F8F68]">
            {jenis.toUpperCase()}
          </span>{" "}
        </div>{" "}
        <div className="grid grid-cols-3 gap-1.5 mt-1.5">
          {" "}
          {JENIS_LIST.map((j) => {
            const active = j === jenis;
            return (
              <button
                key={j}
                type="button"
                disabled={!enabled}
                onClick={() => setJenis(j)}
                className={`min-h-[32px] rounded-lg border text-[10px] font-bold inline-flex items-center justify-center gap-1 transition-colors duration-200 active:scale-95 disabled:cursor-not-allowed ${active ? "bg-[#2F8F68] border-[#2F8F68] text-[#F7F5F0] " : "bg-[#F7F5F0]/5 border-[#263746]/15 text-[#263746]/60 hover:bg-[#F7F5F0]/10"}`}
              >
                {" "}
                <VehicleTypeIcon jenis={j} className="w-4 h-4" /> {j}{" "}
              </button>
            );
          })}{" "}
        </div>{" "}
      </div>{" "}
      {/* Plat nomor (dipakai ANPR kamera / ANPR gail) */}{" "}
      <div
        className={`relative rounded-xl border border-[#263746]/10 bg-[#F7F5F0]/[0.04] p-2 ${!enabled ? "opacity-45" : ""}`}
      >
        {" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <span className="font-mono text-[9px] tracking-wider text-[#263746]/45">
            {" "}
            PLAT NOMOR (ANPR){" "}
          </span>{" "}
          <span className="font-mono text-[9px] text-[#263746]/45">
            opsional
          </span>{" "}
        </div>{" "}
        <input
          value={plat}
          onChange={(e) => setPlat(e.target.value)}
          placeholder="cth: D 1892 AB"
          className="mt-1.5 w-full min-h-[32px] px-2 rounded-lg border border-[#263746]/15 bg-[#F7F5F0]/[0.04] text-[10px] font-mono text-[#263746]/80 placeholder:text-[#263746]/30 focus:outline-none focus:border-[#2F8F68]"
        />{" "}
      </div>{" "}
      {/* Tombol-tombol skenario */}{" "}
      <div
        className={`relative space-y-2.5 ${!enabled ? "opacity-45 pointer-events-none" : ""}`}
      >
        {" "}
        {GROUPS.map((group) => (
          <div key={group.id} className="space-y-1.5">
            {" "}
            <div className="flex items-center gap-1.5 min-w-0">
              {" "}
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: group.tone }}
              />{" "}
              <span className="font-mono text-[9px] font-bold tracking-wider text-[#263746]/65 shrink-0">
                {" "}
                {group.label}{" "}
              </span>{" "}
              <span className="text-[9px] text-[#263746]/30 truncate">
                {group.hint}
              </span>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-1.5">
              {" "}
              {group.buttons.map((button) => {
                const Icon = button.icon;
                return (
                  <button
                    key={button.id}
                    type="button"
                    title={button.desc}
                    onClick={() => run(group, button)}
                    className={`min-h-[46px] px-2 rounded-xl border text-left inline-flex items-center gap-2 transition-colors duration-200 duration-200 hover:-translate-y-0.5 active:translate-y-0 ${group.admin ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] hover:bg-[#F7F5F0]" : button.id === "karcis" ? "bg-[#2F8F68] border-[#2F8F68] text-[#263746] hover:bg-[#F7F5F0]" : "bg-[#F7F5F0]/[0.05] border-[#263746]/12 text-[#263746]/85 hover:bg-[#F7F5F0]/[0.1]"}`}
                  >
                    {" "}
                    <Icon
                      className={`w-4 h-4 shrink-0 ${group.admin ? "text-[#263746]" : button.id === "karcis" ? "text-[#263746]" : "text-[#2F8F68]"}`}
                    />{" "}
                    <span className="min-w-0">
                      {" "}
                      <span className="block text-[10px] font-extrabold leading-tight truncate">
                        {" "}
                        {button.label}{" "}
                      </span>{" "}
                      <span className="block text-[8px] opacity-55 leading-tight truncate">
                        {" "}
                        {button.desc}{" "}
                      </span>{" "}
                    </span>{" "}
                  </button>
                );
              })}{" "}
            </div>{" "}
          </div>
        ))}{" "}
      </div>{" "}
      {/* Indikator aksi terakhir */}{" "}
      <div className="relative border-t border-[#263746]/10 pt-2 space-y-1.5">
        {" "}
        <div className="flex items-center justify-between gap-2 text-[9px]">
          {" "}
          <span className="text-[#263746]/40 truncate">
            {" "}
            {last
              ? `${last.group} · ${last.label}`
              : "Siap menerima perintah"}{" "}
          </span>{" "}
          <span className="font-mono font-bold text-[#2F8F68] shrink-0">
            {" "}
            {last ? `TERKIRIM ${last.at}` : "IDLE"}{" "}
          </span>{" "}
        </div>{" "}
        <div className="h-0.5 w-full rounded-full bg-[#F7F5F0]/5 overflow-hidden">
          {" "}
          <div
            key={last ? `${last.label}-${last.at}` : "idle"}
            className={`h-full rounded-full bg-[#2F8F68] ${last ? "w-2/3 " : "w-1/6 opacity-30"}`}
          />{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
