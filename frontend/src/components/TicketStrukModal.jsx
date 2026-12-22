import { Download, Printer, X } from "lucide-react";
import QRCode from "qrcode";
import { buildQrLink, formatRupiah, formatWaktu } from "../api.js";
import { ParkirAjaLogo } from "./ParkirAjaLogo.jsx";
import { TicketQrSvg, formatLiveDuration } from "./VisualWidgets.jsx";
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
export async function downloadTicketStrukPng({ tiket, lokasiNama }) {
  if (!tiket) return;
  const width = 760;
  const rows = [
    [
      "Kendaraan:",
      `${tiket.jenis_kendaraan} (${tiket.plat_nomor || (tiket.jenis_kendaraan === "Sepeda" ? "Sepeda" : "Tanpa Plat")})`,
      "#263746",
    ],
    ["Masuk:", formatWaktu(tiket.waktu_masuk_gatein), "#263746"],
    [
      "Keluar:",
      tiket.waktu_keluar_gateout
        ? formatWaktu(tiket.waktu_keluar_gateout)
        : "-",
      "#263746",
    ],
    [
      "Durasi:",
      tiket.waktu_keluar_gateout
        ? `${tiket.estimasi?.durasiJam || 1} jam`
        : formatLiveDuration(tiket.waktu_masuk_gatein),
      "#2F8F68",
    ],
    [
      "Kategori / Diskon:",
      `${tiket.kategori_pengunjung || tiket.peran_pengunjung}${tiket.estimasi?.diskonPersen ? ` (${tiket.estimasi.diskonPersen}%)` : ""}`,
      "#263746",
    ],
    ["Metode:", tiket.metode_bayar || "-", "#263746"],
  ];
  if (tiket.uid_money) {
    rows.push(["Kartu E-Money:", tiket.uid_money, "#2F8F68"]);
  }
  if (tiket.id_sementara) {
    rows.push([
      "ID Backup:",
      `${tiket.id_sementara} · ${tiket.pin_sementara}`,
      "#2F8F68",
    ]);
  }
  const divider2Y = 212 + 230 + 90;
  const rowsStartY = divider2Y + 42;
  const divider3Y = rowsStartY + rows.length * 46 + 10;
  const totalY = divider3Y + 52;
  const footerY = totalY + 56;
  const height = footerY + 48;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return; // Background putih bersih dengan border tipis ctx.fillStyle = '#F7F5F0'; ctx.fillRect(0, 0, width, height); ctx.strokeStyle = '#F7F5F0'; ctx.lineWidth = 4; drawRoundRect(ctx, 16, 16, width - 32, height - 32, 28); ctx.stroke(); // Logo Pin ParkirAja di atas tengah const pinCx = width / 2 - 96; const pinCy = 86; // Pin body ctx.fillStyle = '#263746'; ctx.beginPath(); ctx.arc(pinCx, pinCy - 6, 26, Math.PI, 0, false); ctx.lineTo(pinCx, pinCy + 34); ctx.closePath(); ctx.fill(); // Gold tip ctx.fillStyle = '#2F8F68'; ctx.beginPath(); ctx.moveTo(pinCx - 7, pinCy + 22); ctx.lineTo(pinCx + 7, pinCy + 22); ctx.lineTo(pinCx, pinCy + 35); ctx.closePath(); ctx.fill(); // Inner circle ctx.fillStyle = '#F7F5F0'; ctx.beginPath(); ctx.arc(pinCx, pinCy - 8, 17, 0, Math.PI * 2); ctx.fill(); // Green P arc ctx.strokeStyle = '#2F8F68'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(pinCx + 2, pinCy - 8, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.fillStyle = '#263746'; ctx.fillRect(pinCx - 7, pinCy - 17, 5.5, 21); ctx.fillStyle = '#2F8F68'; ctx.beginPath(); ctx.arc(pinCx + 3, pinCy - 8, 3.5, 0, Math.PI * 2); ctx.fill(); // Wordmark ParkirAja ctx.textBaseline = 'middle'; ctx.font = 'bold 42px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#263746'; ctx.fillText('Parkir', pinCx + 40, pinCy - 2); const parkirW = ctx.measureText('Parkir').width; ctx.fillStyle = '#2F8F68'; ctx.fillText('Aja', pinCx + 40 + parkirW, pinCy - 2); // Nama Lokasi ctx.textAlign = 'center'; ctx.fillStyle = '#617181'; ctx.font = '600 22px "DM Sans", system-ui, sans-serif'; ctx.fillText(lokasiNama || 'ParkirAja Smart Parking', width / 2, 145); // Garis putus-putus 1 ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = '#F7F5F0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(54, 184); ctx.lineTo(width - 54, 184); ctx.stroke(); ctx.restore(); // Kotak QR Code tajam (agar tetap terbaca oleh jsQR saat diunggah kembali) const qrDataUrl = await QRCode.toDataURL(buildQrLink(tiket.kode_tiket || '#PA-0000'), { width: 300, margin: 2, color: { dark: '#F7F5F0', light: '#F7F5F0' }, }); const qrImg = await new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = qrDataUrl; }); const qrSize = 230; const qrX = (width - qrSize) / 2; const qrY = 212; ctx.strokeStyle = '#F7F5F0'; ctx.lineWidth = 3; drawRoundRect(ctx, qrX - 14, qrY - 14, qrSize + 28, qrSize + 28, 22); ctx.stroke(); ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize); ctx.fillStyle = '#263746'; ctx.font = 'bold 30px "JetBrains Mono", monospace'; ctx.fillText(tiket.kode_tiket, width / 2, qrY + qrSize + 52); // Garis putus-putus 2 (divider2Y = qrY + qrSize + 90) ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = '#F7F5F0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(54, divider2Y); ctx.lineTo(width - 54, divider2Y); ctx.stroke(); ctx.restore(); // Baris detail let rowY = divider2Y + 42; for (const [label, val, color] of rows) { ctx.textAlign = 'left'; ctx.fillStyle = '#617181'; ctx.font = '500 22px "DM Sans", system-ui, sans-serif'; ctx.fillText(label, 58, rowY); ctx.textAlign = 'right'; ctx.fillStyle = color; ctx.font = '700 22px "JetBrains Mono", monospace'; ctx.fillText(String(val), width - 58, rowY); rowY += 46; } // Garis putus-putus 3 ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = '#F7F5F0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(54, divider3Y); ctx.lineTo(width - 54, divider3Y); ctx.stroke(); ctx.restore(); // Total const totalNominal = tiket.total_bayar || tiket.estimasi?.totalBayar || 0; ctx.textAlign = 'left'; ctx.fillStyle = '#263746'; ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif'; ctx.fillText('Total:', 58, totalY); ctx.textAlign = 'right'; ctx.fillStyle = '#2F8F68'; ctx.font = '800 34px "JetBrains Mono", monospace'; ctx.fillText(formatRupiah(totalNominal), width - 58, totalY); // Footer ctx.textAlign = 'center'; ctx.fillStyle = '#617181'; ctx.font = '600 18px "DM Sans", system-ui, sans-serif'; ctx.fillText('ParkirAja · Scan, Parkir, Pulang.', width / 2, footerY); const link = document.createElement('a'); link.href = canvas.toDataURL('image/png'); link.download = `Struk-ParkirAja-${String(tiket.kode_tiket || 'tiket').replace('#', '')}.png`; link.click();
}
export function TicketStrukModal({
  tiket,
  lokasiNama,
  onClose,
  cardBg = "bg-[#F7F5F0] border-[#263746]/15 text-[#263746]",
  subCardBg = "bg-[#F7F5F0] border-[#263746]/15 text-[#263746]",
  mutedText = "text-[#617181]",
}) {
  if (!tiket) return null;
  return (
    <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 -sm flex items-center justify-center p-4">
      {" "}
      <div
        className={` w-full max-w-sm rounded-2xl border p-6 space-y-3.5 ${cardBg}`}
      >
        {" "}
        <div className="relative flex flex-col items-center text-center space-y-1">
          {" "}
          <ParkirAjaLogo size="sm" />{" "}
          <div className={`text-xs ${mutedText}`}>
            {lokasiNama || "ParkirAja Smart Parking"}
          </div>{" "}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-0 top-0 p-1 rounded-lg hover:bg-[#F7F5F0]/5"
            aria-label="Tutup Struk"
          >
            {" "}
            <X className="w-4 h-4" />{" "}
          </button>{" "}
        </div>{" "}
        <div className="border-t border-dashed border-[#617181]/30 pt-3 flex flex-col items-center gap-1.5">
          {" "}
          <TicketQrSvg code={tiket.kode_tiket} size={136} showDownload />{" "}
          <div className="font-mono font-bold text-sm tracking-wide">
            {tiket.kode_tiket}
          </div>{" "}
          <div className=" text-[10px] text-center text-[#2F8F68] font-semibold leading-tight">
            {" "}
            Scan QR ini pakai kamera HP biasa → langsung ke web ParkirAja{" "}
          </div>{" "}
        </div>{" "}
        <div className="border-t border-dashed border-[#617181]/30 pt-3 space-y-1.5 text-xs">
          {" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Kendaraan:</span>{" "}
            <span className="font-semibold text-right">
              {" "}
              {tiket.jenis_kendaraan} (
              {tiket.plat_nomor ||
                (tiket.jenis_kendaraan === "Sepeda" ? "Sepeda" : "Tanpa Plat")}
              ){" "}
            </span>{" "}
          </div>{" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Masuk:</span>{" "}
            <span className="font-mono">
              {formatWaktu(tiket.waktu_masuk_gatein)}
            </span>{" "}
          </div>{" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Keluar:</span>{" "}
            <span className="font-mono">
              {" "}
              {tiket.waktu_keluar_gateout
                ? formatWaktu(tiket.waktu_keluar_gateout)
                : "-"}{" "}
            </span>{" "}
          </div>{" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Durasi:</span>{" "}
            <span className="font-mono font-semibold text-[#2F8F68]">
              {" "}
              {tiket.waktu_keluar_gateout
                ? `${tiket.estimasi?.durasiJam || 1} jam`
                : formatLiveDuration(tiket.waktu_masuk_gatein)}{" "}
            </span>{" "}
          </div>{" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Kategori / Diskon:</span>{" "}
            <span className="font-semibold">
              {" "}
              {tiket.kategori_pengunjung || tiket.peran_pengunjung}{" "}
              {tiket.estimasi?.diskonPersen
                ? ` (${tiket.estimasi.diskonPersen}%)`
                : ""}{" "}
            </span>{" "}
          </div>{" "}
          <div className="flex justify-between gap-2">
            {" "}
            <span className={mutedText}>Metode:</span>{" "}
            <span className="font-semibold">
              {tiket.metode_bayar || "-"}
            </span>{" "}
          </div>{" "}
          {tiket.uid_money && (
            <div className="flex justify-between gap-2">
              {" "}
              <span className={mutedText}>Kartu E-Money:</span>{" "}
              <span className="font-mono font-bold text-[#263746]">
                {tiket.uid_money}
              </span>{" "}
            </div>
          )}{" "}
          {tiket.id_sementara && (
            <div className="flex justify-between gap-2">
              {" "}
              <span className={mutedText}>ID Backup:</span>{" "}
              <span className="font-mono font-bold text-[#2F8F68]">
                {" "}
                {tiket.id_sementara} · {tiket.pin_sementara}{" "}
              </span>{" "}
            </div>
          )}{" "}
        </div>{" "}
        <div className="border-t border-dashed border-[#617181]/30 pt-3 flex items-center justify-between">
          {" "}
          <span className="font-display text-sm font-bold">Total:</span>{" "}
          <span className="font-mono text-lg font-bold text-[#2F8F68]">
            {" "}
            {formatRupiah(
              tiket.total_bayar || tiket.estimasi?.totalBayar || 0,
            )}{" "}
          </span>{" "}
        </div>{" "}
        <div className=" flex justify-end gap-2 pt-1">
          {" "}
          <button
            type="button"
            onClick={onClose}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold ${subCardBg}`}
          >
            {" "}
            Tutup{" "}
          </button>{" "}
          <button
            type="button"
            onClick={() => downloadTicketStrukPng({ tiket, lokasiNama })}
            className="h-9 px-3.5 rounded-xl bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {" "}
            <Download className="w-3.5 h-3.5" /> <span>Unduh Struk</span>{" "}
          </button>{" "}
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3.5 rounded-xl bg-[#263746] hover:bg-[#263746]/85 text-[#F7F5F0] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            {" "}
            <Printer className="w-3.5 h-3.5" /> <span>Cetak</span>{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
