import {
  BadgeCheck,
  CalendarDays,
  Car,
  CreditCard,
  QrCode,
} from "lucide-react";
import { TicketQrSvg, VehicleTypeIcon } from "../VisualWidgets.jsx";
const JENIS_LIST = ["Mobil", "Motor", "Sepeda"];
const FOTO_TONE = {
  Mobil: {
    frame: " ",
    icon: "text-[#2F8F68]",
    chip: "bg-[#2F8F68]/15 text-[#263746] border-[#2F8F68]/25",
    label: "Mobil",
  },
  Motor: {
    frame: " ",
    icon: "text-[#263746]",
    chip: "bg-[#2F8F68]/15 text-[#263746] border-[#2F8F68]/25",
    label: "Motor",
  },
  Sepeda: {
    frame: " ",
    icon: "text-[#2F8F68]",
    chip: "bg-[#2F8F68]/15 text-[#2F8F68] border-[#2F8F68]/25",
    label: "Sepeda",
  },
}; /** * Kartu identitas digital pengunjung (tampilan ramah & berwarna). * Menampilkan QR, ikon kendaraan, ID terdaftar, peran/status, plat, dan masa berlaku. */
export function UserIdCard({
  nama = "-",
  id = "-",
  peran = "PENGUNJUNG",
  status = "AKTIF",
  plat = "",
  emoney = "",
  berlakuSampai = "",
  jenis = "Mobil",
  onJenisChange = null,
}) {
  const tone = FOTO_TONE[jenis] || FOTO_TONE.Mobil;
  const safeId = id && id !== "BELUM ADA" ? id : "PARKIRAJA";
  return (
    <div className="space-y-2.5">
      {" "}
      <div className="relative overflow-hidden rounded-[24px] border border-[#2F8F68]/20 p-4 text-[#263746] ">
        {" "}
        {/* hiasan warna friendly */}{" "}
        <div className="pointer-events-none absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#2F8F68]/70 " />{" "}
        <div className="pointer-events-none absolute -left-8 -bottom-10 w-32 h-32 rounded-full bg-[#2F8F68]/50 " />{" "}
        <div className="relative space-y-3">
          {" "}
          {/* Header */}{" "}
          <div className="flex items-start justify-between gap-2">
            {" "}
            <div className="min-w-0">
              {" "}
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#2F8F68]/10 border border-[#2F8F68]/20">
                {" "}
                <span className="w-2 h-2 rounded-full bg-[#2F8F68]" />{" "}
                <span className="font-display text-[10px] font-extrabold tracking-[0.14em] text-[#263746]">
                  {" "}
                  PARKIRAJA{" "}
                </span>{" "}
              </div>{" "}
              <div className="mt-1.5 text-[11px] font-bold text-[#F7F5F0]">
                Kartu ID Pengunjung
              </div>{" "}
            </div>{" "}
            <div className="shrink-0 text-right">
              {" "}
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#2F8F68] border border-[#2F8F68] text-[#2F8F68] text-[9px] font-extrabold max-w-[150px]">
                {" "}
                <BadgeCheck className="w-3.5 h-3.5 shrink-0" />{" "}
                <span className="truncate">{status}</span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          {/* Isi utama: foto kendaraan + identitas + QR */}{" "}
          <div className="flex items-start gap-3">
            {" "}
            <div
              className={`relative w-[84px] h-[100px] shrink-0 rounded-2xl border border-[#263746] ${tone.frame}  flex flex-col items-center justify-center`}
            >
              {" "}
              <span className="absolute top-1.5 left-2 text-[7px] font-bold tracking-[0.14em] text-[#617181]">
                FOTO
              </span>{" "}
              <VehicleTypeIcon
                jenis={jenis}
                className={`w-11 h-11 ${tone.icon}`}
              />{" "}
              <span
                className={`mt-1 px-2 py-0.5 rounded-full border text-[8px] font-extrabold ${tone.chip}`}
              >
                {tone.label}
              </span>{" "}
            </div>{" "}
            <div className="min-w-0 flex-1 space-y-1.5">
              {" "}
              <div>
                {" "}
                <div className="text-[8px] font-bold tracking-[0.14em] text-[#617181]">
                  NAMA
                </div>{" "}
                <div className="font-display text-[16px] font-extrabold leading-tight truncate text-[#263746]">
                  {" "}
                  {nama || "-"}{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <div className="text-[8px] font-bold tracking-[0.14em] text-[#617181]">
                  ID TERDAFTAR
                </div>{" "}
                <div className="font-mono text-[12px] font-bold text-[#263746] truncate">
                  {id || "-"}
                </div>{" "}
              </div>{" "}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {" "}
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#F7F5F0]/80 border border-[#F7F5F0] text-[9px] font-semibold text-[#263746]">
                  {" "}
                  <Car className="w-3 h-3 text-[#2F8F68]" />{" "}
                  <span className="truncate max-w-[120px]">
                    {plat || "Plat belum diisi"}
                  </span>{" "}
                </span>{" "}
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#F7F5F0] border border-[#263746]/14 text-[9px] font-semibold text-[#617181]">
                  {" "}
                  <QrCode className="w-3 h-3 text-[#2F8F68]" />{" "}
                  <span className="truncate max-w-[120px]">
                    {peran || "Pengunjung"}
                  </span>{" "}
                </span>{" "}
              </div>{" "}
            </div>{" "}
            <div className="shrink-0 rounded-2xl bg-[#F7F5F0] border border-[#F7F5F0] p-2 ">
              {" "}
              <TicketQrSvg code={safeId} size={64} kind="id" />{" "}
            </div>{" "}
          </div>{" "}
          {/* Detail bawah */}{" "}
          <div className="grid grid-cols-2 gap-2">
            {" "}
            <div className="rounded-xl bg-[#F7F5F0]/80 border border-[#F7F5F0] px-2.5 py-2">
              {" "}
              <div className="flex items-center gap-1 text-[8px] font-bold tracking-[0.08em] text-[#617181]">
                {" "}
                <CalendarDays className="w-3 h-3 text-[#2F8F68]" />{" "}
                <span>BERLAKU / STATUS</span>{" "}
              </div>{" "}
              <div className="mt-1 text-[10px] font-semibold text-[#263746] leading-snug">
                {" "}
                {berlakuSampai
                  ? `Berlaku s.d. ${berlakuSampai}`
                  : status || peran || "-"}{" "}
              </div>{" "}
            </div>{" "}
            <div className="rounded-xl bg-[#F7F5F0]/80 border border-[#F7F5F0] px-2.5 py-2">
              {" "}
              <div className="flex items-center gap-1 text-[8px] font-bold tracking-[0.08em] text-[#617181]">
                {" "}
                <CreditCard className="w-3 h-3 text-[#2F8F68]" />{" "}
                <span>E-MONEY / KARTU</span>{" "}
              </div>{" "}
              <div className="mt-1 text-[10px] font-semibold text-[#263746] leading-snug truncate">
                {" "}
                {emoney || "Belum terhubung"}{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Ganti foto kendaraan (berguna untuk demo) */}{" "}
      {onJenisChange && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-1">
          {" "}
          <span className="text-[10px] font-semibold text-[#263746]">
            Pilih foto kendaraan:
          </span>{" "}
          <div className="flex flex-wrap gap-1">
            {" "}
            {JENIS_LIST.map((j) => {
              const selected = j === jenis;
              return (
                <button
                  key={j}
                  type="button"
                  onClick={() => onJenisChange(j)}
                  title={`Ganti foto kartu ke ${j}`}
                  className={`min-h-[30px] px-2.5 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 transition-colors ${selected ? "bg-[#2F8F68] border-[#2F8F68] text-[#263746] " : "bg-[#F7F5F0] border-[#263746]/14 text-[#617181] hover:bg-[#263746]/5"}`}
                >
                  {" "}
                  <VehicleTypeIcon jenis={j} className="w-3.5 h-3.5" /> {j}{" "}
                </button>
              );
            })}{" "}
          </div>{" "}
        </div>
      )}{" "}
    </div>
  );
}
