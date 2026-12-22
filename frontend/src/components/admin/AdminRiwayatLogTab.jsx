import { Download, Edit3, RotateCcw, Trash2 } from "lucide-react";
import { formatRupiah, formatWaktu } from "../../api.js";
function tipeKeluarBadgeClass(tipe) {
  if (tipe === "Darurat")
    return "bg-[#F7F5F0] text-[#263746] border-[#263746]/14";
  if (tipe === "Tanpa Tap In Zona")
    return "bg-[#F7F5F0] text-[#263746] dark:text-[#263746] border-[#263746]/14";
  if (tipe === "Tanpa Tap Out Zona")
    return "bg-[#F7F5F0] text-[#263746] dark:text-[#263746] border-[#263746]/14";
  return "bg-[#2F8F68]/15 text-[#2F8F68] border-[#2F8F68]/30";
}
export function AdminRiwayatLogTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  historyRows,
  filteredLogRows,
  histVehicleFilter,
  onHistVehicleFilterChange,
  histTierFilter,
  onHistTierFilterChange,
  histTimeFilter,
  onHistTimeFilterChange,
  histTipeKeluarFilter = "Semua",
  onHistTipeKeluarFilterChange,
  logVehicleFilter,
  onLogVehicleFilterChange,
  logTierFilter,
  onLogTierFilterChange,
  logTimeFilter,
  onLogTimeFilterChange,
  logTipeFilter = "Semua",
  onLogTipeFilterChange,
  onDownloadCsv,
  onOpenEditHist,
  onClearLog,
  onResetDemo,
}) {
  return (
    <div className="space-y-5">
      {" "}
      <div>
        {" "}
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
          Rekap & Audit
        </p>{" "}
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          Riwayat Transaksi & Log
        </h2>{" "}
        <p className={`text-xs mt-1 ${mutedText}`}>
          Pantau transaksi selesai, ekspor CSV, dan audit aktivitas operasional
          lokasi.
        </p>{" "}
      </div>{" "}
      {/* Riwayat Transaksi Selesai */}{" "}
      <div className={`rounded-2xl border p-4 space-y-4 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {" "}
          <div>
            {" "}
            <h3 className="font-display text-base font-bold tracking-tight">
              {" "}
              Riwayat Transaksi Selesai{" "}
              <span className="text-[#2F8F68]">
                ({historyRows.length})
              </span>{" "}
            </h3>{" "}
            <p className={`text-xs ${mutedText}`}>
              {" "}
              Data transaksi lengkap dengan zona parkir, durasi, tipe keluar,
              dan ekspor CSV siap olah.{" "}
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center gap-2">
            {" "}
            <button
              type="button"
              onClick={() =>
                onDownloadCsv("riwayat", historyRows, filteredLogRows)
              }
              className="h-9 px-3 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-semibold flex items-center gap-1.5"
            >
              {" "}
              <Download className="w-3.5 h-3.5" />{" "}
              <span>Unduh Riwayat (.csv)</span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={() => onDownloadCsv("log", historyRows, filteredLogRows)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subCardBg}`}
            >
              {" "}
              <Download className="w-3.5 h-3.5 text-[#2F8F68]" />{" "}
              <span>Unduh Log (.csv)</span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={() =>
                onDownloadCsv("gabungan", historyRows, filteredLogRows)
              }
              className="h-9 px-3 rounded-xl bg-[#263746] text-[#263746] text-xs font-semibold flex items-center gap-1.5"
            >
              {" "}
              <Download className="w-3.5 h-3.5" />{" "}
              <span>Unduh Riwayat + Log (.csv)</span>{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {" "}
          <select
            value={histVehicleFilter}
            onChange={(e) => onHistVehicleFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Kendaraan</option>{" "}
            <option value="Mobil">Mobil</option>{" "}
            <option value="Motor">Motor</option>{" "}
            <option value="Sepeda">Sepeda</option>{" "}
          </select>{" "}
          <select
            value={histTierFilter}
            onChange={(e) => onHistTierFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Kategori</option>{" "}
            <option value="Umum">Umum</option>{" "}
            <option value="Member">Member</option>{" "}
            <option value="Staff">Staff / Dosen</option>{" "}
          </select>{" "}
          <select
            value={histTipeKeluarFilter}
            onChange={(e) => onHistTipeKeluarFilterChange?.(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Tipe Keluar</option>{" "}
            <option value="Normal">Normal (Tap In & Out)</option>{" "}
            <option value="Tanpa Tap In Zona">Tanpa Tap In Zona</option>{" "}
            <option value="Tanpa Tap Out Zona">Tanpa Tap Out Zona</option>{" "}
            <option value="Darurat">Darurat</option>{" "}
          </select>{" "}
          <select
            value={histTimeFilter}
            onChange={(e) => onHistTimeFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Waktu</option>{" "}
            <option value="Hari Ini">Hari Ini</option>{" "}
            <option value="Kemarin">Kemarin</option>{" "}
          </select>{" "}
        </div>{" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full text-left text-xs">
            {" "}
            <thead
              className={`border-b border-black/10 text-[11px] uppercase tracking-wider ${subCardBg} ${mutedText}`}
            >
              {" "}
              <tr>
                {" "}
                <th className="py-2.5 px-3">NO</th>{" "}
                <th className="py-2.5 px-3">Kode & ID</th>{" "}
                <th className="py-2.5 px-3">Kendaraan & Plat</th>{" "}
                <th className="py-2.5 px-3">Zona</th>{" "}
                <th className="py-2.5 px-3">Kategori</th>{" "}
                <th className="py-2.5 px-3">Tipe Keluar</th>{" "}
                <th className="py-2.5 px-3">Masuk → Keluar</th>{" "}
                <th className="py-2.5 px-3">Metode & Nominal</th>{" "}
                <th className="py-2.5 px-3 text-right">Edit</th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="divide-y divide-black/10">
              {" "}
              {historyRows.length === 0 ? (
                <tr>
                  {" "}
                  <td colSpan={9} className={`py-6 text-center ${mutedText}`}>
                    {" "}
                    Tidak ada riwayat transaksi yang cocok dengan filter.{" "}
                  </td>{" "}
                </tr>
              ) : (
                historyRows.map((r, i) => {
                  const tipe = r.tipe_keluar || "Normal";
                  return (
                    <tr key={r.id_tiket} className="hover:bg-[#2F8F68]/5">
                      {" "}
                      <td className="py-2.5 px-3 font-mono font-bold">
                        {i + 1}
                      </td>{" "}
                      <td className="py-2.5 px-3">
                        {" "}
                        <div className="font-mono font-bold">
                          {r.kode_tiket}
                        </div>{" "}
                        <div className={`text-[10px] font-mono ${mutedText}`}>
                          {" "}
                          ID:{" "}
                          <strong className="text-[#2F8F68]">
                            {r.identitas_pengguna || "Tamu"}
                          </strong>{" "}
                          {r.nama_pengguna ? ` · ${r.nama_pengguna}` : ""}{" "}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3">
                        {" "}
                        <div className="font-semibold">
                          {r.jenis_kendaraan}
                        </div>{" "}
                        <div className={`text-[11px] font-mono ${mutedText}`}>
                          {r.plat_nomor || "-"}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3">
                        {" "}
                        <span className="font-semibold">
                          {r.nama_zona || "-"}
                        </span>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3">
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-[#2F8F68]/15 text-[#2F8F68] font-semibold">
                          {" "}
                          {r.kategori_pengunjung || r.peran_pengunjung}{" "}
                        </span>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3">
                        {" "}
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${tipeKeluarBadgeClass(tipe)}`}
                        >
                          {" "}
                          {tipe}{" "}
                        </span>{" "}
                      </td>{" "}
                      <td
                        className={`py-2.5 px-3 font-mono text-[11px] ${mutedText}`}
                      >
                        {" "}
                        <div>In: {formatWaktu(r.waktu_masuk_gatein)}</div>{" "}
                        <div>
                          Out:{" "}
                          {r.waktu_keluar_gateout
                            ? formatWaktu(r.waktu_keluar_gateout)
                            : "-"}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 font-mono">
                        {" "}
                        <div className="font-bold text-[#2F8F68]">
                          {formatRupiah(r.total_bayar)}
                        </div>{" "}
                        <div className={`text-[10px] ${mutedText}`}>
                          {r.metode_bayar}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 text-right">
                        {" "}
                        <button
                          type="button"
                          onClick={() => onOpenEditHist(r)}
                          className={`h-7 px-2.5 rounded-lg border font-semibold inline-flex items-center gap-1 ${subCardBg}`}
                        >
                          {" "}
                          <Edit3 className="w-3 h-3" /> <span>Edit</span>{" "}
                        </button>{" "}
                      </td>{" "}
                    </tr>
                  );
                })
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
      {/* Log Aktivitas Terstruktur & Reset */}{" "}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <h3 className="font-display text-base font-bold tracking-tight">
              Log Aktivitas{" "}
              <span className="text-[#2F8F68]">({filteredLogRows.length})</span>
            </h3>{" "}
            <p className={`text-xs ${mutedText}`}>
              {" "}
              Catatan kronologis operasional gerbang, pembayaran, laporan, dan
              perubahan admin.{" "}
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap gap-2">
            {" "}
            <button
              type="button"
              onClick={onClearLog}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subCardBg}`}
            >
              {" "}
              <Trash2 className="w-3.5 h-3.5 text-[#263746]" />{" "}
              <span>Hapus Log</span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={onResetDemo}
              className="h-9 px-3 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold flex items-center gap-1.5"
            >
              {" "}
              <RotateCcw className="w-3.5 h-3.5" />{" "}
              <span>Reset Data Pagi & Demo</span>{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {" "}
          <select
            value={logVehicleFilter}
            onChange={(e) => onLogVehicleFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Kendaraan</option>{" "}
            <option value="Mobil">Mobil</option>{" "}
            <option value="Motor">Motor</option>{" "}
            <option value="Sepeda">Sepeda</option>{" "}
          </select>{" "}
          <select
            value={logTierFilter}
            onChange={(e) => onLogTierFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Kategori</option>{" "}
            <option value="Umum">Umum</option>{" "}
            <option value="Member">Member</option>{" "}
            <option value="Staff">Staff / Dosen</option>{" "}
          </select>{" "}
          <select
            value={logTipeFilter}
            onChange={(e) => onLogTipeFilterChange?.(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Tipe Keluar</option>{" "}
            <option value="Normal">Normal</option>{" "}
            <option value="Tanpa Tap In Zona">Tanpa Tap In Zona</option>{" "}
            <option value="Tanpa Tap Out Zona">Tanpa Tap Out Zona</option>{" "}
            <option value="Darurat">Darurat</option>{" "}
          </select>{" "}
          <select
            value={logTimeFilter}
            onChange={(e) => onLogTimeFilterChange(e.target.value)}
            className={`h-9 px-3 rounded-xl border ${inputBg}`}
          >
            {" "}
            <option value="Semua">Semua Waktu</option>{" "}
            <option value="Hari Ini">Hari Ini</option>{" "}
            <option value="Kemarin">Kemarin</option>{" "}
          </select>{" "}
        </div>{" "}
        <div className="overflow-x-auto max-h-80 overflow-y-auto rounded-xl border border-black/10">
          {" "}
          <table className="w-full text-left text-xs">
            {" "}
            <thead
              className={`sticky top-0 border-b border-black/10 text-[11px] uppercase tracking-wider ${subCardBg} ${mutedText}`}
            >
              {" "}
              <tr>
                {" "}
                <th className="py-2.5 px-3">Waktu</th>{" "}
                <th className="py-2.5 px-3">Kategori</th>{" "}
                <th className="py-2.5 px-3">Tiket / ID</th>{" "}
                <th className="py-2.5 px-3">Tipe Keluar</th>{" "}
                <th className="py-2.5 px-3">Keterangan Aktivitas</th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="divide-y divide-black/10">
              {" "}
              {filteredLogRows.length === 0 ? (
                <tr>
                  {" "}
                  <td colSpan={5} className={`py-6 text-center ${mutedText}`}>
                    {" "}
                    Tidak ada log aktivitas yang sesuai dengan filter.{" "}
                  </td>{" "}
                </tr>
              ) : (
                filteredLogRows.map((l) => {
                  const msg = String(l.pesan_log || "");
                  const tipeFound =
                    l.tipe_keluar ||
                    (msg.includes("Tanpa Tap In Zona")
                      ? "Tanpa Tap In Zona"
                      : msg.includes("Tanpa Tap Out Zona")
                        ? "Tanpa Tap Out Zona"
                        : msg.includes("(Darurat)") ||
                            l.kategori_log === "DARURAT"
                          ? "Darurat"
                          : null);
                  return (
                    <tr key={l.id_log} className="hover:bg-[#2F8F68]/5">
                      {" "}
                      <td
                        className={`py-2.5 px-3 font-mono text-[11px] whitespace-nowrap ${mutedText}`}
                      >
                        {" "}
                        {formatWaktu(l.waktu_log)}{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {" "}
                        <span className="px-2 py-0.5 rounded bg-[#2F8F68]/15 text-[#2F8F68] font-mono text-[10px] font-bold">
                          {" "}
                          {l.kategori_log}{" "}
                        </span>{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                        {" "}
                        {l.kode_tiket || l.identitas_pengguna ? (
                          <div className="space-y-0.5">
                            {" "}
                            {l.kode_tiket && (
                              <div className="font-bold">{l.kode_tiket}</div>
                            )}{" "}
                            {l.identitas_pengguna && (
                              <span className="inline-block px-1.5 py-0.5 rounded bg-[#2F8F68]/20 text-[#2F8F68] text-[10px] font-bold">
                                {" "}
                                ID: {l.identitas_pengguna}{" "}
                              </span>
                            )}{" "}
                            {l.nama_pengguna &&
                              !String(l.nama_pengguna).includes(
                                String(l.identitas_pengguna || ""),
                              ) && (
                                <div
                                  className={`text-[10px] font-sans ${mutedText}`}
                                >
                                  {l.nama_pengguna}
                                </div>
                              )}{" "}
                          </div>
                        ) : (
                          <span className={mutedText}>-</span>
                        )}{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {" "}
                        {tipeFound ? (
                          <span
                            className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${tipeKeluarBadgeClass(tipeFound)}`}
                          >
                            {" "}
                            {tipeFound}{" "}
                          </span>
                        ) : (
                          <span className={mutedText}>-</span>
                        )}{" "}
                      </td>{" "}
                      <td className="py-2.5 px-3 leading-relaxed">
                        {l.pesan_log}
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
