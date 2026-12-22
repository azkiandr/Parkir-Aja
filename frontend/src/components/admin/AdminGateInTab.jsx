import { AlertTriangle } from "lucide-react";
import { AnprCameraCard, VehicleTypeIcon } from "../VisualWidgets.jsx";
export function AdminGateInTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  loading,
  inKendaraan,
  onInKendaraanChange,
  inPlat,
  onInPlatChange,
  inPeran,
  onInPeranChange,
  inSensorGagal,
  onInSensorGagalChange,
  onSubmitGateIn,
  gateInWarnings,
  verifPlatMap,
  onVerifPlatChange,
  onVerifikasiGateIn,
  tiketAktifAll,
  antreMasukCount,
  onOpenQrModal,
}) {
  const antreMasuk = tiketAktifAll.filter(
    (t) =>
      t.status_parkir === "Antre Masuk" ||
      t.status_parkir === "Menunggu Verifikasi Pos",
  );
  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Pos Masuk
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Gate-In & Verifikasi ANPR
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Terbitkan karcis masuk manual, simulasikan sensor ANPR, dan
            selesaikan verifikasi plat.
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 text-[11px]">
          {" "}
          <span
            className={`px-3 py-1.5 rounded-full border font-semibold ${cardBg}`}
          >
            Antre masuk{" "}
            <span className="font-mono text-[#2F8F68]">{antreMasukCount}</span>
          </span>{" "}
          <span
            className={`px-3 py-1.5 rounded-full border font-semibold ${gateInWarnings.length > 0 ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] dark:text-[#263746]" : cardBg}`}
          >
            {" "}
            Peringatan{" "}
            <span className="font-mono">{gateInWarnings.length}</span>{" "}
          </span>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] gap-5 items-start">
        {" "}
        <form
          onSubmit={onSubmitGateIn}
          className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}
        >
          {" "}
          <div>
            {" "}
            <h3 className="font-display text-base font-bold tracking-tight">
              Terminal Petugas Gate-In
            </h3>{" "}
            <p className={`text-xs mt-1 ${mutedText}`}>
              Pilih jenis kendaraan, isi plat (jika ada), lalu terbitkan karcis
              masuk.
            </p>{" "}
          </div>{" "}
          <div className="space-y-1.5">
            {" "}
            <label className={`text-[11px] font-semibold ${mutedText}`}>
              Jenis Kendaraan
            </label>{" "}
            <div className="grid grid-cols-3 gap-2">
              {" "}
              {["Mobil", "Motor", "Sepeda"].map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => onInKendaraanChange(j)}
                  className={`h-11 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${inKendaraan === j ? "bg-[#2F8F68] text-[#263746] border-[#2F8F68] " : `${inputBg} hover:border-[#2F8F68]/40`}`}
                >
                  {" "}
                  <VehicleTypeIcon jenis={j} className="w-4 h-4" />{" "}
                  <span>{j}</span>{" "}
                </button>
              ))}{" "}
            </div>{" "}
          </div>{" "}
          {inKendaraan !== "Sepeda" && (
            <div className="space-y-1.5">
              {" "}
              <label className={`text-[11px] font-semibold ${mutedText}`}>
                Plat Nomor (ANPR)
              </label>{" "}
              <input
                required={!inSensorGagal}
                disabled={inSensorGagal}
                value={inSensorGagal ? "" : inPlat}
                onChange={(e) => onInPlatChange(e.target.value)}
                placeholder={
                  inSensorGagal
                    ? "Sensor gagal baca plat — akan diverifikasi manual"
                    : "Contoh: D 8810 PVJ"
                }
                className={`w-full h-11 px-3.5 rounded-xl border text-xs font-mono uppercase ${inputBg} disabled:opacity-60`}
              />{" "}
            </div>
          )}{" "}
          <div className="space-y-1.5">
            {" "}
            <label className={`text-[11px] font-semibold ${mutedText}`}>
              Kategori Pengunjung
            </label>{" "}
            <select
              value={inPeran}
              onChange={(e) => onInPeranChange(e.target.value)}
              className={`w-full h-11 px-3.5 rounded-xl border text-xs ${inputBg}`}
            >
              {" "}
              <option value="Umum">Pengunjung Umum</option>{" "}
              <option value="Staff">Staff / Dosen Lokasi</option>{" "}
            </select>{" "}
          </div>{" "}
          {inKendaraan !== "Sepeda" && (
            <label
              className={`flex items-start gap-2.5 text-xs cursor-pointer p-3 rounded-xl border ${inSensorGagal ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] dark:text-[#263746]" : `${subCardBg} ${mutedText}`}`}
            >
              {" "}
              <input
                type="checkbox"
                checked={inSensorGagal}
                onChange={(e) => onInSensorGagalChange(e.target.checked)}
                className="mt-0.5"
              />{" "}
              <span>
                {" "}
                <span className="font-semibold block">
                  Simulasi Sensor ANPR Gagal / Tanpa Plat
                </span>{" "}
                <span className="text-[10px] opacity-80">
                  Tiket dibuat dengan status peringatan dan butuh verifikasi
                  manual.
                </span>{" "}
              </span>{" "}
            </label>
          )}{" "}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-sm font-bold disabled:opacity-60"
          >
            {" "}
            {loading ? "Memproses..." : "Proses Gate-In & Cetak Karcis"}{" "}
          </button>{" "}
        </form>{" "}
        <div className="space-y-4">
          {" "}
          <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
            {" "}
            <div className="px-4 py-3 border-b border-black/10 dark:border-[#263746]/10 flex items-center justify-between gap-2">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${gateInWarnings.length > 0 ? "bg-[#F7F5F0] text-[#263746]" : "bg-[#2F8F68]/10 text-[#2F8F68]"}`}
                >
                  {" "}
                  <AlertTriangle className="w-4 h-4" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-display text-sm font-bold tracking-tight">
                    Peringatan ANPR Gate-In
                  </h3>{" "}
                  <p className={`text-[10px] ${mutedText}`}>
                    Kendaraan yang butuh verifikasi plat manual
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${gateInWarnings.length > 0 ? "bg-[#F7F5F0] text-[#263746] dark:text-[#263746]" : "bg-[#2F8F68]/10 text-[#2F8F68]"}`}
              >
                {" "}
                {gateInWarnings.length} kasus{" "}
              </span>{" "}
            </div>{" "}
            <div className="p-4">
              {" "}
              {gateInWarnings.length === 0 ? (
                <div
                  className={`text-xs py-6 px-4 text-center rounded-xl border border-dashed ${subCardBg} ${mutedText}`}
                >
                  {" "}
                  <div className="font-semibold text-[#2F8F68]">
                    Semua aman
                  </div>{" "}
                  <div className="mt-1">
                    Tidak ada antrean verifikasi manual ANPR saat ini.
                  </div>{" "}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {" "}
                  {gateInWarnings.map((t) => (
                    <div
                      key={t.id_tiket}
                      className={`rounded-xl border border-[#263746]/14 p-3 space-y-2.5 ${subCardBg}`}
                    >
                      {" "}
                      <AnprCameraCard
                        jenis={t.jenis_kendaraan}
                        plat={t.plat_nomor}
                        camLabel="CAM-GATE-IN-ALERT"
                        waktu={t.waktu_masuk_gatein}
                        sensorWarning
                        compact
                      />{" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <div className="text-xs font-mono font-bold">
                          {t.kode_tiket}
                        </div>{" "}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7F5F0] text-[#263746] dark:text-[#263746] font-semibold">
                          {t.jenis_kendaraan}
                        </span>{" "}
                      </div>{" "}
                      <div className={`text-[11px] font-mono ${mutedText}`}>
                        {" "}
                        ID:{" "}
                        <strong className="text-[#2F8F68]">
                          {t.identitas_pengguna || "Tamu"}
                        </strong>{" "}
                        ({t.nama_pengguna || "Pengunjung"}){" "}
                      </div>{" "}
                      <div className="text-[11px] text-[#263746]">
                        {t.peringatan_gatein}
                      </div>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <input
                          value={verifPlatMap[t.id_tiket] ?? ""}
                          onChange={(e) =>
                            onVerifPlatChange(t.id_tiket, e.target.value)
                          }
                          placeholder="Ketik plat hasil cek manual"
                          className={`flex-1 min-w-0 h-9 px-3 rounded-lg border text-xs font-mono uppercase ${inputBg}`}
                        />{" "}
                        <button
                          type="button"
                          onClick={() => onVerifikasiGateIn(t)}
                          className="h-9 px-3 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-xs font-semibold shrink-0"
                        >
                          {" "}
                          Verifikasi{" "}
                        </button>{" "}
                      </div>{" "}
                    </div>
                  ))}{" "}
                </div>
              )}{" "}
            </div>{" "}
          </div>{" "}
          <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
            {" "}
            <div className="px-4 py-3 border-b border-black/10 dark:border-[#263746]/10 flex items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <h3 className="font-display text-sm font-bold tracking-tight">
                  Antrean Baru Masuk
                </h3>{" "}
                <p className={`text-[10px] ${mutedText}`}>
                  Kendaraan yang baru gate-in / menunggu verifikasi
                </p>{" "}
              </div>{" "}
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[#2F8F68]/15 text-[#2F8F68] font-bold">
                {antreMasuk.length}
              </span>{" "}
            </div>{" "}
            <div className="p-3 space-y-2 max-h-[360px] overflow-y-auto">
              {" "}
              {antreMasuk.length === 0 ? (
                <div className={`text-xs py-6 text-center ${mutedText}`}>
                  Belum ada antrean masuk.
                </div>
              ) : (
                antreMasuk.map((t, i) => (
                  <div
                    key={t.id_tiket}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${subCardBg}`}
                  >
                    {" "}
                    <div className="min-w-0">
                      {" "}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {" "}
                        <span className="font-mono font-bold">
                          {i + 1}. {t.kode_tiket}
                        </span>{" "}
                        <span className="font-mono text-[#2F8F68] font-semibold">
                          [{t.identitas_pengguna || "Tamu"}]
                        </span>{" "}
                        <span className={mutedText}>{t.jenis_kendaraan}</span>{" "}
                        <span className={`font-mono ${mutedText}`}>
                          ({t.plat_nomor || "Menunggu Verif"})
                        </span>{" "}
                      </div>{" "}
                      <div className="mt-1.5">
                        {" "}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${t.status_parkir === "Menunggu Verifikasi Pos" ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14" : "bg-[#2F8F68]/15 text-[#2F8F68] border-[#2F8F68]/30"}`}
                        >
                          {" "}
                          {t.status_parkir}{" "}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <button
                      type="button"
                      onClick={() => onOpenQrModal(t)}
                      className="px-3 py-1.5 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] font-semibold shrink-0"
                    >
                      {" "}
                      Lihat QR{" "}
                    </button>{" "}
                  </div>
                ))
              )}{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
