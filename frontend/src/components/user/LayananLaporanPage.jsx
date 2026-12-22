import { ArrowLeft } from "lucide-react";
export function LayananLaporanPage({
  cardBg,
  inputBg,
  mutedText,
  zonaList = [],
  laporNama,
  onLaporNamaChange,
  laporKode,
  onLaporKodeChange,
  laporZonaId,
  onLaporZonaIdChange,
  laporKendaraan,
  onLaporKendaraanChange,
  laporPlat,
  onLaporPlatChange,
  laporKendala,
  onLaporKendalaChange,
  laporIsi,
  onLaporIsiChange,
  laporanList,
  loading,
  onBack,
  onSubmitLaporan,
}) {
  return (
    <div className="space-y-3">
      {" "}
      <button
        type="button"
        onClick={onBack}
        className="text-xs font-semibold text-[#2F8F68] flex items-center gap-1"
      >
        {" "}
        <ArrowLeft className="w-3.5 h-3.5" />{" "}
        <span>Kembali ke Halaman Utama</span>{" "}
      </button>{" "}
      <form
        onSubmit={onSubmitLaporan}
        className={`rounded-2xl p-4 border space-y-2.5 ${cardBg}`}
      >
        {" "}
        <div className="font-display text-sm font-bold">
          Laporan & Layanan Pelanggan
        </div>{" "}
        <p className={`text-[11px] ${mutedText}`}>
          {" "}
          Bisa dikirim sebagai tamu (kolom karcis/kendaraan boleh dikosongkan)
          maupun pengguna terdaftar.{" "}
        </p>{" "}
        <input
          value={laporNama}
          onChange={(e) => onLaporNamaChange(e.target.value)}
          placeholder="Atas Nama / Pelapor (Opsional)"
          className={`w-full min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
        />{" "}
        <div className="grid grid-cols-2 gap-2">
          {" "}
          <input
            value={laporKode}
            onChange={(e) => onLaporKodeChange(e.target.value)}
            placeholder="Kode Tiket (Opsional)"
            className={`min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
          />{" "}
          <select
            value={laporKendaraan}
            onChange={(e) => onLaporKendaraanChange(e.target.value)}
            aria-label="Kendaraan (Opsional)"
            className={`min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
          >
            {" "}
            <option value="">Kendaraan (Opsional)</option>{" "}
            <option value="Mobil">Mobil</option>{" "}
            <option value="Motor">Motor</option>{" "}
            <option value="Sepeda">Sepeda</option>{" "}
          </select>{" "}
        </div>{" "}
        <select
          value={laporZonaId}
          onChange={(e) => onLaporZonaIdChange(e.target.value)}
          aria-label="Zona Lokasi (Opsional)"
          className={`w-full min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
        >
          {" "}
          <option value="">
            Semua Area / Tidak Spesifik Zona (Opsional)
          </option>{" "}
          {zonaList.map((z) => (
            <option key={z.id_zona} value={z.id_zona}>
              {" "}
              {z.nama_zona} — {z.area_dekat} ({z.nama_kawasan_lantai}){" "}
            </option>
          ))}{" "}
        </select>{" "}
        <input
          value={laporPlat}
          onChange={(e) => onLaporPlatChange(e.target.value)}
          placeholder="Plat Nomor (Opsional, membantu pelacakan Lupa ID)"
          className={`w-full min-h-[40px] px-3 rounded-xl border text-xs uppercase ${inputBg}`}
        />{" "}
        <select
          value={laporKendala}
          onChange={(e) => onLaporKendalaChange(e.target.value)}
          aria-label="Jenis Layanan"
          className={`w-full min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
        >
          {" "}
          <option value="Kendala Mesin Pemindai">
            Kendala Mesin Pemindai
          </option>{" "}
          <option value="Slot Penuh Padahal Kosong">
            Slot Penuh Padahal Kosong
          </option>{" "}
          <option value="Lupa Akun / ID Terdaftar">
            Lupa Akun / ID Terdaftar
          </option>{" "}
          <option value="Layanan & Fasilitas">Layanan & Fasilitas</option>{" "}
        </select>{" "}
        <textarea
          required
          rows={3}
          value={laporIsi}
          onChange={(e) => onLaporIsiChange(e.target.value)}
          placeholder="Tuliskan detail keluhan atau informasi lupa ID..."
          className={`w-full p-3 rounded-xl border text-xs ${inputBg}`}
        />{" "}
        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-semibold"
        >
          {" "}
          Kirim ke Pos Petugas{" "}
        </button>{" "}
      </form>{" "}
      <div className="space-y-2">
        {" "}
        {laporanList.map((lap) => (
          <div
            key={lap.id_laporan}
            className={`rounded-xl p-3 border text-xs space-y-1 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="font-bold">{lap.jenis_kendala}</span>{" "}
              <span className="font-semibold text-[#2F8F68]">
                {lap.status_laporan}
              </span>{" "}
            </div>{" "}
            <div className={mutedText}>{lap.isi_laporan}</div>{" "}
            {lap.balasan_petugas && (
              <div className="p-2 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/30 text-[#2F8F68]">
                {" "}
                Petugas: {lap.balasan_petugas}{" "}
              </div>
            )}{" "}
          </div>
        ))}{" "}
      </div>{" "}
    </div>
  );
}
