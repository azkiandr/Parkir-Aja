import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Lock,
  MapPin,
  Volume2,
} from "lucide-react";
import {
  speakRouteVoice,
  TicketQrSvg,
  VehicleTypeIcon,
} from "../VisualWidgets.jsx";
export function FindMyVehicleTab({
  cardBg,
  inputBg,
  mutedText,
  darkPhone,
  tiketAktif,
  parkedZone,
  session,
  fotoPatokan,
  onUploadFoto,
  editCatatan,
  onEditCatatanChange,
  onSaveCatatan,
  catatanSaved = false,
  tapInZonaId,
  onTapInZonaChange,
  zonaTersediaUntukTapIn,
  loading,
  onTapIn,
  onTapOut,
  onTapInCamera,
  onTapOutCamera,
}) {
  const waitingPosVerif = Boolean(
    tiketAktif &&
    (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" ||
      tiketAktif.peringatan_gatein),
  );
  return (
    <div className={`rounded-2xl p-4 border space-y-3 ${cardBg}`}>
      {" "}
      {!tiketAktif ? (
        <div className="text-center py-6 space-y-2">
          {" "}
          <MapPin className="w-8 h-8 text-[#617181] mx-auto" />{" "}
          <div className="text-sm font-bold">Belum Ada Kendaraan Aktif</div>{" "}
          <p className={`text-xs ${mutedText}`}>
            {" "}
            Belum ada kendaraan aktif. Gunakan Remote Demo di panel atas untuk
            simulasi Gate-In.{" "}
          </p>{" "}
        </div>
      ) : waitingPosVerif ? (
        <div className="text-center py-6 space-y-2.5">
          {" "}
          <Lock className="w-8 h-8 text-[#263746] mx-auto" />{" "}
          <div className="text-sm font-bold text-[#263746]">
            {" "}
            Find My Vehicle Terkunci (Menunggu Verifikasi Pos){" "}
          </div>{" "}
          <p className={`text-xs leading-relaxed ${mutedText}`}>
            {" "}
            Kendaraan Anda belum diverifikasi di Pos. Kode karcis, QR, dan
            pencatatan zona baru aktif setelah petugas Admin menekan
            Verifikasi.{" "}
          </p>{" "}
        </div>
      ) : (
        <>
          {" "}
          <div
            className={`rounded-2xl p-4 border text-center space-y-3 ${inputBg}`}
          >
            {" "}
            <div className="text-xs font-bold text-[#2F8F68] tracking-wide">
              {" "}
              FIND MY CAR / FIND MY VEHICLE{" "}
            </div>{" "}
            <div className="w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto">
              {" "}
              <VehicleTypeIcon
                jenis={tiketAktif.jenis_kendaraan}
                className="w-6 h-6"
              />{" "}
            </div>{" "}
            {parkedZone ? (
              <div className="space-y-1">
                {" "}
                <div className="font-display text-lg font-bold">
                  {parkedZone.nama_zona}
                </div>{" "}
                <div className="text-xs font-semibold text-[#2F8F68]">
                  {" "}
                  {parkedZone.nama_kawasan_lantai} · Dekat{" "}
                  {parkedZone.area_dekat}{" "}
                </div>{" "}
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  {" "}
                  {parkedZone.arah_find_my}{" "}
                </p>{" "}
                <button
                  type="button"
                  onClick={() =>
                    speakRouteVoice(
                      `Kendaraan Anda di ${parkedZone.nama_zona}, ${parkedZone.nama_kawasan_lantai}, dekat ${parkedZone.area_dekat}. ${parkedZone.arah_find_my}. Catatan Anda: ${tiketAktif.catatan_posisi_by_user || "tidak ada catatan tambahan"}.`,
                    )
                  }
                  className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F8F68] text-[#263746] text-[11px] font-bold hover:brightness-110 transition-colors duration-200"
                >
                  {" "}
                  <Volume2 className="w-3.5 h-3.5" /> Putar Arah + Catatan{" "}
                </button>{" "}
              </div>
            ) : (
              <div className="space-y-1">
                {" "}
                <div className="font-display text-base font-bold">
                  Belum Tap In di Zona
                </div>{" "}
                <p className={`text-xs ${mutedText}`}>
                  {" "}
                  Lokasi zona tersimpan otomatis setelah Tap In di mesin
                  pemindai zona. Anda tetap dapat menyimpan catatan posisi
                  kendaraan di bawah.{" "}
                </p>{" "}
              </div>
            )}{" "}
            {/* Tampilkan Catatan Posisi yang sudah tersimpan di database */}{" "}
            {tiketAktif.catatan_posisi_by_user && (
              <div className="pa-fade-up rounded-xl px-3 py-2 bg-[#2F8F68]/15 border border-[#2F8F68]/35 text-left text-xs space-y-0.5">
                {" "}
                <div className="text-[10px] font-bold uppercase text-[#2F8F68]">
                  {" "}
                  Catatan Posisi Tersimpan{" "}
                </div>{" "}
                <div className="font-medium">
                  {tiketAktif.catatan_posisi_by_user}
                </div>{" "}
              </div>
            )}{" "}
            <div className="pt-2 border-t border-[#263746]/10 flex items-center justify-between text-xs text-left">
              {" "}
              <div>
                {" "}
                <div className={`text-[10px] ${mutedText}`}>
                  Kendaraan & Plat
                </div>{" "}
                <div className="font-bold uppercase">
                  {" "}
                  {tiketAktif.jenis_kendaraan} ·{" "}
                  {tiketAktif.plat_nomor || "Menunggu Verif Pos"}{" "}
                </div>{" "}
              </div>{" "}
              <div className="text-right">
                {" "}
                <div className={`text-[10px] ${mutedText}`}>
                  ID Terdaftar
                </div>{" "}
                <div className="font-mono font-bold text-[#2F8F68]">
                  {" "}
                  {tiketAktif.id_sementara ||
                    session?.pengguna?.username_pengguna ||
                    session?.staff?.username_staff ||
                    "-"}{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="pt-1 flex flex-col items-center gap-1">
              {" "}
              <TicketQrSvg
                code={tiketAktif.kode_tiket}
                size={88}
                showDownload
              />{" "}
              <span className={`font-mono text-[11px] ${mutedText}`}>
                {" "}
                {tiketAktif.kode_tiket}{" "}
              </span>{" "}
            </div>{" "}
          </div>{" "}
          {/* Foto Patokan & Komentar/Catatan Posisi (selalu bisa diisi & disimpan selama tiket aktif) */}{" "}
          <label
            className={`w-full min-h-[40px] px-3 rounded-xl border border-dashed flex items-center justify-center gap-2 text-xs font-medium cursor-pointer ${darkPhone ? "border-[#263746]/25 text-[#263746]/80" : "border-[#263746]/25 text-[#263746]"}`}
          >
            {" "}
            <Camera className="w-4 h-4 text-[#2F8F68]" />{" "}
            <span>
              {fotoPatokan
                ? "Ganti Foto Patokan Tiang"
                : "Upload Foto Patokan Tiang / Area"}
            </span>{" "}
            <input
              type="file"
              accept="image/*"
              onChange={onUploadFoto}
              className="hidden"
            />{" "}
          </label>{" "}
          {fotoPatokan && (
            <img
              src={fotoPatokan}
              alt="Foto patokan kendaraan"
              className="w-full h-32 object-cover rounded-xl border border-[#263746]/15"
            />
          )}{" "}
          <div className="space-y-1.5">
            {" "}
            <div className="flex gap-2">
              {" "}
              <input
                value={editCatatan}
                onChange={(e) => onEditCatatanChange(e.target.value)}
                placeholder="Catatan posisi kendaraan (cth: Dekat tiang B4 merah)..."
                className={`flex-1 min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
              />{" "}
              <button
                type="button"
                onClick={onSaveCatatan}
                disabled={loading}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-xs font-semibold shrink-0"
              >
                {" "}
                Simpan{" "}
              </button>{" "}
            </div>{" "}
            {catatanSaved && (
              <div className="text-[11px] font-semibold text-[#2F8F68] flex items-center gap-1">
                {" "}
                <CheckCircle2 className="w-3.5 h-3.5" />{" "}
                <span>
                  Catatan posisi berhasil disimpan ke karcis Anda!
                </span>{" "}
              </div>
            )}{" "}
          </div>{" "}
          {parkedZone ? (
            <button
              type="button"
              onClick={onTapOut}
              disabled={loading}
              className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-[#263746] font-bold text-xs flex items-center justify-center gap-2"
            >
              {" "}
              <span>Tap-Out dari Zona Parkir (1/2 → 2/2)</span>{" "}
              <ArrowRight className="w-4 h-4" />{" "}
            </button>
          ) : null}{" "}
          {parkedZone ? (
            <button
              type="button"
              onClick={onTapOutCamera}
              disabled={loading}
              className="w-full min-h-[38px] rounded-xl bg-[#2F8F68]/15 border border-[#2F8F68]/45 text-[#2F8F68] font-bold text-xs flex items-center justify-center gap-2"
            >
              {" "}
              <Camera className="w-4 h-4" />{" "}
              <span>Tap-Out · Scan QR Pakai Kamera</span>{" "}
            </button>
          ) : (
            <div className="space-y-2">
              {" "}
              <select
                value={tapInZonaId}
                onChange={(e) => onTapInZonaChange(Number(e.target.value))}
                aria-label="Pilih Zona Tap-In"
                className={`w-full min-h-[42px] px-3 rounded-xl border text-xs ${inputBg}`}
              >
                {" "}
                {zonaTersediaUntukTapIn.map((z) => (
                  <option key={z.id_zona} value={z.id_zona}>
                    {" "}
                    {z.nama_zona} — {z.area_dekat} ({z.nama_kawasan_lantai}
                    ){" "}
                  </option>
                ))}{" "}
              </select>{" "}
              <button
                type="button"
                onClick={() => onTapIn(tapInZonaId)}
                disabled={loading || waitingPosVerif}
                className={`w-full min-h-[42px] rounded-xl font-semibold text-xs ${waitingPosVerif ? "bg-[#F7F5F0] text-[#263746] border border-[#263746]/14 cursor-not-allowed" : "bg-[#2F8F68] text-[#263746]"}`}
              >
                {" "}
                {waitingPosVerif
                  ? "Terkunci: Menunggu Verifikasi Plat oleh Admin Pos"
                  : "Tap-In Zona Sekarang (0/2 → 1/2)"}{" "}
              </button>{" "}
              <button
                type="button"
                onClick={onTapInCamera}
                disabled={loading || waitingPosVerif}
                className="w-full min-h-[40px] rounded-xl border border-[#263746]/14 bg-[#F7F5F0] text-[#263746] font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {" "}
                <Camera className="w-4 h-4" />{" "}
                <span>Tap-In · Scan QR Pakai Kamera</span>{" "}
              </button>{" "}
            </div>
          )}{" "}
        </>
      )}{" "}
    </div>
  );
}
