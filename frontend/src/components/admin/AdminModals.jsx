import { AlertTriangle, CreditCard, ScanLine, X } from "lucide-react";
import { formatRupiah, formatWaktu } from "../../api.js";
import { TicketStrukModal } from "../TicketStrukModal.jsx";
import {
  AnprCameraCard,
  TicketQrSvg,
  formatLiveDuration,
} from "../VisualWidgets.jsx";
export function AdminModals({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  overview,
  loading,
  kasirTiket,
  posDarurat,
  posMetode,
  onPosMetodeChange,
  posUangDiterima,
  onPosUangDiterimaChange,
  posCatatanDarurat,
  onPosCatatanDaruratChange,
  onCloseKasir,
  onSimulasiJam,
  onSubmitPosGateOut,
  posVerifyModalTiket,
  onClosePosVerify,
  onVerifikasiPos,
  zoneConfirmModal,
  onCloseZoneConfirm,
  onConfirmZoneChange,
  editHistTiket,
  editHistForm,
  onEditHistFormChange,
  onCloseEditHist,
  onSaveEditHistory,
  qrModalTiket,
  onCloseQrModal,
}) {
  return (
    <>
      {" "}
      {/* MODAL: POS KASIR KELUAR */}{" "}
      {kasirTiket && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <form
            onSubmit={onSubmitPosGateOut}
            className={`w-full max-w-2xl rounded-3xl border overflow-hidden ${cardBg}`}
          >
            {" "}
            <div className="px-5 py-4 text-[#263746] flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <CreditCard className="w-4 h-4 text-[#2F8F68]" />{" "}
                <span className="font-display text-base font-bold">
                  {" "}
                  {posDarurat
                    ? "Mode Darurat / Karcis Hilang"
                    : "Pos Kasir Gate Out & Rekaman CCTV Masuk"}{" "}
                </span>{" "}
              </div>{" "}
              <button type="button" onClick={onCloseKasir}>
                {" "}
                <X className="w-4 h-4 text-[#263746]/80 hover:text-[#263746]" />{" "}
              </button>{" "}
            </div>{" "}
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {" "}
              <div className="space-y-3">
                {" "}
                <AnprCameraCard
                  jenis={kasirTiket.jenis_kendaraan}
                  plat={kasirTiket.plat_nomor}
                  camLabel={`CAM-${(overview?.lokasi?.username_admin || "POS").toUpperCase()}-GATE01`}
                  waktu={kasirTiket.waktu_masuk_gatein}
                />{" "}
                <div
                  className={`p-3 rounded-xl border flex items-center gap-3 text-xs ${subCardBg}`}
                >
                  {" "}
                  <TicketQrSvg code={kasirTiket.kode_tiket} size={56} />{" "}
                  <div className="min-w-0 space-y-0.5">
                    {" "}
                    <div className="font-mono font-bold text-sm">
                      {kasirTiket.kode_tiket}
                    </div>{" "}
                    <div className={mutedText}>
                      {" "}
                      {kasirTiket.jenis_kendaraan} ·{" "}
                      {kasirTiket.plat_nomor || "Tanpa Plat"}{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <span className="text-[10px] font-bold text-[#2F8F68]">
                        {" "}
                        {kasirTiket.kategori_pengunjung ||
                          kasirTiket.peran_pengunjung}{" "}
                        {kasirTiket.estimasi?.diskonPersen
                          ? ` (Diskon ${kasirTiket.estimasi.diskonPersen}%)`
                          : ""}{" "}
                      </span>{" "}
                      <span
                        className={`text-[10px] font-mono ${Number(kasirTiket.sudah_scan_pos) === 1 ? "text-[#2F8F68]" : Number(kasirTiket.sudah_scan_pos) === 2 ? "text-[#263746] font-bold" : "text-[#263746]"}`}
                      >
                        {" "}
                        {Number(kasirTiket.sudah_scan_pos) === 1
                          ? "· POS ✓"
                          : Number(kasirTiket.sudah_scan_pos) === 2
                            ? "· POS Menunggu Konfirmasi"
                            : "· Belum POS"}{" "}
                      </span>{" "}
                    </div>{" "}
                    <div className={`text-[10px] font-mono ${mutedText}`}>
                      {" "}
                      ID: {kasirTiket.identitas_pengguna || "Tamu"} (
                      {kasirTiket.nama_pengguna || "Pengunjung"}){" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3 text-xs">
                {" "}
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${subCardBg}`}
                >
                  {" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className={mutedText}>Masuk:</span>{" "}
                    <span className="font-mono font-semibold">
                      {formatWaktu(kasirTiket.waktu_masuk_gatein)}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between">
                    {" "}
                    <span className={mutedText}>Durasi Live:</span>{" "}
                    <span className="font-mono font-bold text-[#2F8F68]">
                      {" "}
                      {formatLiveDuration(kasirTiket.waktu_masuk_gatein)}{" "}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex items-center justify-between pt-1">
                    {" "}
                    <span className={mutedText}>Simulasi Durasi:</span>{" "}
                    <div className="flex gap-1.5">
                      {" "}
                      <button
                        type="button"
                        onClick={() => onSimulasiJam(kasirTiket.id_tiket, 1)}
                        className="px-2.5 py-1 rounded-lg bg-[#2F8F68] text-[#263746] font-bold"
                      >
                        {" "}
                        +1 Jam{" "}
                      </button>{" "}
                      <button
                        type="button"
                        onClick={() => onSimulasiJam(kasirTiket.id_tiket, 3)}
                        className="px-2.5 py-1 rounded-lg bg-[#263746] text-[#263746] font-bold"
                      >
                        {" "}
                        +3 Jam{" "}
                      </button>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-4 rounded-2xl bg-[#F7F5F0] text-[#263746] border border-[#2F8F68]/30 flex items-center justify-between">
                  {" "}
                  <span className="font-bold">
                    Total ({kasirTiket.estimasi?.durasiJam || 1} Jam):
                  </span>{" "}
                  <span className="font-mono text-xl font-bold">
                    {" "}
                    {formatRupiah(
                      posDarurat ? 0 : kasirTiket.estimasi?.totalBayar || 0,
                    )}{" "}
                  </span>{" "}
                </div>{" "}
                {!posDarurat ? (
                  <>
                    {" "}
                    <div className="grid grid-cols-3 gap-1.5">
                      {" "}
                      {[
                        "QRIS",
                        "DANA",
                        "OVO",
                        "GoPay",
                        "Kartu Kredit",
                        "Kartu E-Money / Flazz",
                        "Tunai",
                      ].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => onPosMetodeChange(m)}
                          className={`min-h-[34px] px-1.5 rounded-lg text-[10px] font-semibold border truncate ${posMetode === m ? "bg-[#2F8F68] text-[#263746] border-[#2F8F68]" : inputBg}`}
                        >
                          {" "}
                          {m}{" "}
                        </button>
                      ))}{" "}
                    </div>{" "}
                    {posMetode === "Tunai" && (
                      <input
                        type="number"
                        value={posUangDiterima}
                        onChange={(e) =>
                          onPosUangDiterimaChange(e.target.value)
                        }
                        placeholder="Uang Diterima (Rp)"
                        className={`w-full h-9 px-3 rounded-xl border text-xs font-mono ${inputBg}`}
                      />
                    )}{" "}
                  </>
                ) : (
                  <textarea
                    required
                    rows={3}
                    value={posCatatanDarurat}
                    onChange={(e) => onPosCatatanDaruratChange(e.target.value)}
                    placeholder="Alasan / verifikasi KTP / STNK..."
                    className={`w-full p-2.5 rounded-xl border text-xs ${inputBg}`}
                  />
                )}{" "}
                <div className="flex gap-2 pt-1">
                  {" "}
                  <button
                    type="button"
                    onClick={onCloseKasir}
                    className={`h-10 px-4 rounded-xl border font-semibold ${subCardBg}`}
                  >
                    {" "}
                    Tutup{" "}
                  </button>{" "}
                  <button
                    type="submit"
                    disabled={loading}
                    className={`flex-1 h-10 rounded-xl text-[#263746] font-bold ${posDarurat ? "bg-[#F7F5F0]" : "bg-[#2F8F68]"}`}
                  >
                    {" "}
                    {posDarurat
                      ? "Buka Gerbang Darurat (Hijau)"
                      : "Verifikasi & Lunaskan"}{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </form>{" "}
        </div>
      )}{" "}
      {/* MODAL: VERIFIKASI POS E-MONEY / QR GATE-OUT */}{" "}
      {posVerifyModalTiket && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <div
            className={`w-full max-w-md rounded-2xl border p-5 space-y-4 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <ScanLine className="w-4 h-4 text-[#2F8F68]" />{" "}
                <h3 className="font-display text-base font-bold tracking-tight">
                  {" "}
                  Konfirmasi Pos E-Money / QR Gate-Out{" "}
                </h3>{" "}
              </div>{" "}
              <button type="button" onClick={onClosePosVerify}>
                {" "}
                <X className="w-4 h-4" />{" "}
              </button>{" "}
            </div>{" "}
            {Number(posVerifyModalTiket.sudah_scan_pos) === 2 && (
              <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] dark:text-[#263746] text-xs font-bold">
                {" "}
                Pengunjung baru saja melakukan Scan QR / Tap Kartu di Pos Keluar
                dari HP. Setujui konfirmasi di bawah agar pembayaran
                terbuka!{" "}
              </div>
            )}{" "}
            <AnprCameraCard
              jenis={posVerifyModalTiket.jenis_kendaraan}
              plat={posVerifyModalTiket.plat_nomor}
              camLabel={`CAM-POS-${(overview?.lokasi?.username_admin || "GATE").toUpperCase()}`}
              waktu={posVerifyModalTiket.waktu_masuk_gatein}
              compact
            />{" "}
            <div
              className={`p-3 rounded-xl border flex items-center gap-3 text-xs ${subCardBg}`}
            >
              {" "}
              <TicketQrSvg
                code={posVerifyModalTiket.kode_tiket}
                size={64}
              />{" "}
              <div className="space-y-0.5 min-w-0">
                {" "}
                <div className="font-mono font-bold text-sm">
                  {posVerifyModalTiket.kode_tiket}
                </div>{" "}
                <div className="font-semibold">
                  {" "}
                  {posVerifyModalTiket.jenis_kendaraan} ·{" "}
                  {posVerifyModalTiket.plat_nomor || "Tanpa Plat"}{" "}
                </div>{" "}
                <div className={`text-[10px] font-mono ${mutedText}`}>
                  {" "}
                  ID: {posVerifyModalTiket.identitas_pengguna || "Tamu"} (
                  {posVerifyModalTiket.nama_pengguna || "Pengunjung"}){" "}
                </div>{" "}
                <div className={mutedText}>
                  {" "}
                  Status: {posVerifyModalTiket.status_parkir} · Tagihan{" "}
                  <strong className="font-mono text-[#2F8F68]">
                    {" "}
                    {formatRupiah(
                      posVerifyModalTiket.estimasi?.totalBayar || 0,
                    )}{" "}
                  </strong>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <button
                type="button"
                onClick={onClosePosVerify}
                className={`h-10 px-4 rounded-xl border text-xs font-semibold ${subCardBg}`}
              >
                {" "}
                Tutup{" "}
              </button>{" "}
              <button
                type="button"
                onClick={async () => {
                  await onVerifikasiPos(posVerifyModalTiket);
                  onClosePosVerify();
                }}
                className="flex-1 h-10 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold"
              >
                {" "}
                {Number(posVerifyModalTiket.sudah_scan_pos) === 1
                  ? "Perbarui Status Scan Pos"
                  : "Setujui & Konfirmasi Scan Pos Gate-Out"}{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}{" "}
      {/* MODAL: KONFIRMASI PENYESUAIAN SLOT ZONA */}{" "}
      {zoneConfirmModal && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <div
            className={`w-full max-w-md rounded-2xl border p-5 space-y-4 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center gap-2 text-[#263746]">
              {" "}
              <AlertTriangle className="w-5 h-5" />{" "}
              <h3 className="font-display text-base font-bold tracking-tight">
                Konfirmasi Penyesuaian Slot Zona
              </h3>{" "}
            </div>{" "}
            <p className={`text-xs leading-relaxed ${mutedText}`}>
              {" "}
              Perubahan ini akan membuat total slot terisi di seluruh zona
              menjadi{" "}
              <strong className="font-mono">
                {zoneConfirmModal.nextTotalZona}
              </strong>
              , sedangkan jumlah tiket yang sedang berstatus{" "}
              <strong>Terparkir</strong> saat ini adalah{" "}
              <strong className="font-mono">
                {zoneConfirmModal.activeParkedCount}
              </strong>
              .{" "}
            </p>{" "}
            <div className={`p-3 rounded-xl border text-[11px] ${subCardBg}`}>
              {" "}
              Apakah ini kendaraan keluar/masuk manual atau penataan ulang zona?
              Data slot akan tersimpan setelah Anda konfirmasi.{" "}
            </div>{" "}
            <div className="flex justify-end gap-2">
              {" "}
              <button
                type="button"
                onClick={onCloseZoneConfirm}
                className={`h-9 px-4 rounded-xl border text-xs font-semibold ${subCardBg}`}
              >
                {" "}
                Batal{" "}
              </button>{" "}
              <button
                type="button"
                onClick={onConfirmZoneChange}
                className="h-9 px-4 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold"
              >
                {" "}
                Konfirmasi & Simpan{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}{" "}
      {/* MODAL: EDIT RIWAYAT TRANSAKSI */}{" "}
      {editHistTiket && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <form
            onSubmit={onSaveEditHistory}
            className={`w-full max-w-md rounded-3xl border p-5 space-y-3 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <h3 className="font-display text-base font-bold tracking-tight">
                Edit Riwayat {editHistTiket.kode_tiket}
              </h3>{" "}
              <button type="button" onClick={onCloseEditHist}>
                {" "}
                <X className="w-4 h-4" />{" "}
              </button>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 gap-2 text-xs">
              {" "}
              <label className="space-y-1">
                {" "}
                <span className={mutedText}>Kendaraan</span>{" "}
                <select
                  value={editHistForm.jenis_kendaraan}
                  onChange={(e) =>
                    onEditHistFormChange({
                      ...editHistForm,
                      jenis_kendaraan: e.target.value,
                    })
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border ${inputBg}`}
                >
                  {" "}
                  <option value="Mobil">Mobil</option>{" "}
                  <option value="Motor">Motor</option>{" "}
                  <option value="Sepeda">Sepeda</option>{" "}
                </select>{" "}
              </label>{" "}
              <label className="space-y-1">
                {" "}
                <span className={mutedText}>Kategori</span>{" "}
                <select
                  value={editHistForm.kategori_pengunjung}
                  onChange={(e) =>
                    onEditHistFormChange({
                      ...editHistForm,
                      kategori_pengunjung: e.target.value,
                    })
                  }
                  className={`w-full h-9 px-2.5 rounded-lg border ${inputBg}`}
                >
                  {" "}
                  <option value="Umum">Umum</option>{" "}
                  <option value="Member">Member</option>{" "}
                  <option value="Staff">Staff</option>{" "}
                </select>{" "}
              </label>{" "}
            </div>{" "}
            <label className="block space-y-1 text-xs">
              {" "}
              <span className={mutedText}>Plat Nomor</span>{" "}
              <input
                value={editHistForm.plat_nomor}
                onChange={(e) =>
                  onEditHistFormChange({
                    ...editHistForm,
                    plat_nomor: e.target.value,
                  })
                }
                className={`w-full h-9 px-3 rounded-lg border font-mono uppercase ${inputBg}`}
              />{" "}
            </label>{" "}
            <div className="grid grid-cols-2 gap-2 text-xs">
              {" "}
              <label className="space-y-1">
                {" "}
                <span className={mutedText}>Metode Bayar</span>{" "}
                <input
                  value={editHistForm.metode_bayar}
                  onChange={(e) =>
                    onEditHistFormChange({
                      ...editHistForm,
                      metode_bayar: e.target.value,
                    })
                  }
                  className={`w-full h-9 px-3 rounded-lg border ${inputBg}`}
                />{" "}
              </label>{" "}
              <label className="space-y-1">
                {" "}
                <span className={mutedText}>Total (Rp)</span>{" "}
                <input
                  type="number"
                  value={editHistForm.total_bayar}
                  onChange={(e) =>
                    onEditHistFormChange({
                      ...editHistForm,
                      total_bayar: Number(e.target.value),
                    })
                  }
                  className={`w-full h-9 px-3 rounded-lg border font-mono ${inputBg}`}
                />{" "}
              </label>{" "}
            </div>{" "}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold"
            >
              {" "}
              Simpan Perubahan Riwayat{" "}
            </button>{" "}
          </form>{" "}
        </div>
      )}{" "}
      {/* MODAL: STRUK / QR LENGKAP */}{" "}
      <TicketStrukModal
        tiket={qrModalTiket}
        lokasiNama={overview?.lokasi?.nama_lokasi}
        onClose={onCloseQrModal}
        cardBg={cardBg}
        subCardBg={subCardBg}
        mutedText={mutedText}
      />{" "}
    </>
  );
}
