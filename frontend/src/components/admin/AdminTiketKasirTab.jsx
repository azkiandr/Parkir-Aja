import { QrCode } from "lucide-react";
import { formatRupiah, formatWaktu } from "../../api.js";
import { formatLiveDuration } from "../VisualWidgets.jsx";
export function AdminTiketKasirTab({
  cardBg,
  subCardBg,
  mutedText,
  tiketAktifFiltered,
  tiketFilter,
  onTiketFilterChange,
  onOpenQrModal,
  onOpenPosVerifyModal,
  onSimulasiJam,
  onOpenKasirModal,
}) {
  const filters = ["Semua", "Mobil", "Motor", "Sepeda"];
  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Operasional Kasir
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Tiket Aktif & Pos Kasir
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Pantau tiket aktif, cek status POS, simulasi durasi, dan proses
            pembayaran keluar.
          </p>{" "}
        </div>{" "}
        <div
          className={`inline-flex items-center gap-1 p-1 rounded-xl border ${cardBg}`}
        >
          {" "}
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onTiketFilterChange(f)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${tiketFilter === f ? "bg-[#2F8F68] text-[#263746] " : `${mutedText} hover:bg-[#F7F5F0]/5 dark:hover:bg-[#F7F5F0]/5`}`}
            >
              {" "}
              {f}{" "}
            </button>
          ))}{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {" "}
        <div className="px-4 py-3 border-b border-black/10 dark:border-[#263746]/10 flex items-center justify-between gap-2">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <span className="w-2 h-2 rounded-full bg-[#2F8F68] " />{" "}
            <span className="text-xs font-semibold">
              Kendaraan aktif saat ini
            </span>{" "}
          </div>{" "}
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#2F8F68]/10 text-[#2F8F68] font-bold">
            {" "}
            {tiketAktifFiltered.length} tiket{" "}
          </span>{" "}
        </div>{" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full text-left text-xs min-w-[860px]">
            {" "}
            <thead
              className={`${subCardBg} border-b border-black/10 dark:border-[#263746]/10`}
            >
              {" "}
              <tr
                className={`text-[10px] uppercase tracking-wider ${mutedText}`}
              >
                {" "}
                <th className="py-3 px-3 font-bold">No</th>{" "}
                <th className="py-3 px-3 font-bold">QR & POS</th>{" "}
                <th className="py-3 px-3 font-bold">Kode Tiket / ID</th>{" "}
                <th className="py-3 px-3 font-bold">Kendaraan</th>{" "}
                <th className="py-3 px-3 font-bold">Waktu Masuk</th>{" "}
                <th className="py-3 px-3 font-bold">Status & Tagihan</th>{" "}
                <th className="py-3 px-3 font-bold text-right">Aksi</th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="divide-y divide-black/10 dark:divide-white/10">
              {" "}
              {tiketAktifFiltered.length === 0 ? (
                <tr>
                  {" "}
                  <td colSpan={7} className={`py-10 text-center ${mutedText}`}>
                    {" "}
                    <div className="font-semibold">
                      Tidak ada tiket aktif
                    </div>{" "}
                    <div className="text-[11px] mt-1">
                      Tiket yang masih parkir akan tampil di sini.
                    </div>{" "}
                  </td>{" "}
                </tr>
              ) : (
                tiketAktifFiltered.map((t, i) => {
                  const posState = Number(t.sudah_scan_pos || 0);
                  return (
                    <tr key={t.id_tiket} className="hover:bg-[#2F8F68]/[0.04]">
                      {" "}
                      <td className="py-3 px-3 font-mono font-bold text-[#2F8F68]">
                        {i + 1}
                      </td>{" "}
                      <td className="py-3 px-3">
                        {" "}
                        <div className="flex items-center gap-1.5">
                          {" "}
                          <button
                            type="button"
                            onClick={() => onOpenQrModal(t)}
                            className={`p-1.5 rounded-lg border hover:border-[#2F8F68] hover:bg-[#2F8F68]/5 ${subCardBg}`}
                            title="Lihat QR Tiket"
                          >
                            {" "}
                            <QrCode className="w-4 h-4 text-[#2F8F68]" />{" "}
                          </button>{" "}
                          <button
                            type="button"
                            onClick={() => onOpenPosVerifyModal(t)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors ${posState === 1 ? "bg-[#2F8F68]/15 border-[#2F8F68]/40 text-[#2F8F68]" : posState === 2 ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14 " : `${subCardBg} hover:border-[#2F8F68]`}`}
                          >
                            {" "}
                            {posState === 1
                              ? "POS ✓"
                              : posState === 2
                                ? "POS: Konfirmasi!"
                                : "POS"}{" "}
                          </button>{" "}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-3 px-3">
                        {" "}
                        <div className="font-mono font-bold">
                          {t.kode_tiket}
                        </div>{" "}
                        <div
                          className={`text-[10px] font-mono mt-0.5 ${mutedText}`}
                        >
                          {" "}
                          ID:{" "}
                          <strong className="text-[#2F8F68]">
                            {t.identitas_pengguna || "Tamu"}
                          </strong>{" "}
                        </div>{" "}
                        {t.nama_pengguna && (
                          <div className={`text-[10px] ${mutedText}`}>
                            {t.nama_pengguna}
                          </div>
                        )}{" "}
                      </td>{" "}
                      <td className="py-3 px-3">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <span className="font-bold">
                            {t.jenis_kendaraan}
                          </span>{" "}
                          <span
                            className={`font-mono text-[11px] ${mutedText}`}
                          >
                            {t.plat_nomor || "Tanpa Plat"}
                          </span>{" "}
                        </div>{" "}
                        <div className="mt-1 flex items-center gap-1.5">
                          {" "}
                          <span className="inline-flex px-1.5 py-0.5 rounded-md bg-[#2F8F68]/10 text-[#2F8F68] text-[10px] font-semibold">
                            {" "}
                            {t.kategori_pengunjung || t.peran_pengunjung}{" "}
                          </span>{" "}
                          {t.estimasi?.diskonPersen ? (
                            <span className="text-[10px] text-[#2F8F68] font-semibold">
                              Diskon {t.estimasi.diskonPersen}%
                            </span>
                          ) : null}{" "}
                        </div>{" "}
                      </td>{" "}
                      <td className={`py-3 px-3 font-mono ${mutedText}`}>
                        {" "}
                        <div>{formatWaktu(t.waktu_masuk_gatein)}</div>{" "}
                        <div className="text-[#2F8F68] font-semibold mt-0.5">
                          {formatLiveDuration(t.waktu_masuk_gatein)}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-3 px-3">
                        {" "}
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${t.status_parkir === "Menunggu Verifikasi Pos" || t.peringatan_gatein ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14" : t.status_parkir === "Antre Masuk" ? "bg-[#2F8F68]/15 text-[#2F8F68] border-[#2F8F68]/30" : t.status_parkir === "Antre Keluar" ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14" : "bg-[#2F8F68]/10 text-[#2F8F68] border-[#2F8F68]/25"}`}
                        >
                          {" "}
                          {t.status_parkir}{" "}
                        </span>{" "}
                        <div className="font-mono font-bold mt-1.5">
                          {formatRupiah(t.estimasi?.totalBayar || 0)}
                        </div>{" "}
                        {t.peringatan_gatein && (
                          <div className="text-[10px] text-[#263746] font-semibold mt-0.5">
                            ! Sensor ANPR perlu verifikasi
                          </div>
                        )}{" "}
                        {posState === 2 && (
                          <div className="text-[10px] text-[#263746] font-semibold mt-0.5">
                            ! Menunggu konfirmasi POS
                          </div>
                        )}{" "}
                      </td>{" "}
                      <td className="py-3 px-3 text-right">
                        {" "}
                        <div className="inline-flex items-center gap-1.5">
                          {" "}
                          <button
                            type="button"
                            onClick={() => onSimulasiJam(t.id_tiket, 1)}
                            className={`h-8 px-2.5 rounded-lg border font-semibold ${subCardBg} hover:border-[#2F8F68]/50`}
                          >
                            {" "}
                            +1 Jam{" "}
                          </button>{" "}
                          <button
                            type="button"
                            onClick={() => onOpenKasirModal(t.id_tiket)}
                            className="h-8 px-3 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] font-semibold"
                          >
                            {" "}
                            Pos Kasir{" "}
                          </button>{" "}
                        </div>{" "}
                      </td>{" "}
                    </tr>
                  );
                })
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
