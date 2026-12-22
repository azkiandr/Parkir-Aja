export function AdminPengaturanTab({
  cardBg,
  inputBg,
  mutedText,
  tarifForm,
  onTarifFormChange,
  loading,
  onSaveTarif,
}) {
  return (
    <form onSubmit={onSaveTarif} className="space-y-4 max-w-4xl">
      {" "}
      <div>
        {" "}
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
          Konfigurasi Lokasi
        </p>{" "}
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          Pengaturan Lokasi & Tarif
        </h2>{" "}
        <p className={`text-xs mt-1 ${mutedText}`}>
          Atur identitas lokasi dan tarif parkir per jenis kendaraan. Perubahan
          berlaku untuk transaksi berikutnya.
        </p>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <span className="w-7 h-7 rounded-lg bg-[#2F8F68]/10 text-[#2F8F68] flex items-center justify-center text-xs font-bold">
            1
          </span>{" "}
          <h3 className="font-display text-sm font-bold tracking-tight">
            Identitas Lokasi
          </h3>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {" "}
          <label className="space-y-1.5">
            {" "}
            <span className={`font-semibold ${mutedText}`}>
              Nama Lokasi
            </span>{" "}
            <input
              value={tarifForm.nama_lokasi}
              onChange={(e) =>
                onTarifFormChange({ ...tarifForm, nama_lokasi: e.target.value })
              }
              className={`w-full h-11 px-3.5 rounded-xl border ${inputBg}`}
              placeholder="Contoh: Mall PVJ Bandung"
            />{" "}
          </label>{" "}
          <label className="space-y-1.5">
            {" "}
            <span className={`font-semibold ${mutedText}`}>
              Alamat Lokasi
            </span>{" "}
            <input
              value={tarifForm.alamat_lokasi}
              onChange={(e) =>
                onTarifFormChange({
                  ...tarifForm,
                  alamat_lokasi: e.target.value,
                })
              }
              className={`w-full h-11 px-3.5 rounded-xl border ${inputBg}`}
              placeholder="Alamat lengkap lokasi parkir"
            />{" "}
          </label>{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <span className="w-7 h-7 rounded-lg bg-[#2F8F68]/10 text-[#2F8F68] flex items-center justify-center text-xs font-bold">
            2
          </span>{" "}
          <div>
            {" "}
            <h3 className="font-display text-sm font-bold tracking-tight">
              Tarif Umum
            </h3>{" "}
            <p className={`text-[11px] ${mutedText}`}>
              Tarif per jam untuk pengunjung umum / non-staff.
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {" "}
          {[
            { key: "tarif_mobil", label: "Mobil", icon: "" },
            { key: "tarif_motor", label: "Motor", icon: "️" },
            { key: "tarif_sepeda", label: "Sepeda", icon: "" },
          ].map((item) => (
            <label key={item.key} className="space-y-1.5">
              {" "}
              <span
                className={`font-semibold flex items-center gap-1.5 ${mutedText}`}
              >
                {" "}
                <span>{item.icon}</span>
                <span>{item.label} (Rp / jam)</span>{" "}
              </span>{" "}
              <input
                type="number"
                min="0"
                value={tarifForm[item.key]}
                onChange={(e) =>
                  onTarifFormChange({
                    ...tarifForm,
                    [item.key]: Number(e.target.value),
                  })
                }
                className={`w-full h-11 px-3.5 rounded-xl border font-mono ${inputBg}`}
              />{" "}
            </label>
          ))}{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <span className="w-7 h-7 rounded-lg bg-[#2F8F68]/15 text-[#2F8F68] flex items-center justify-center text-xs font-bold">
            3
          </span>{" "}
          <div>
            {" "}
            <h3 className="font-display text-sm font-bold tracking-tight">
              Tarif Staff / Dosen
            </h3>{" "}
            <p className={`text-[11px] ${mutedText}`}>
              Tarif khusus untuk kategori Staff/Dosen (biasanya gratis atau
              lebih rendah).
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {" "}
          {[
            { key: "tarif_mobil_staff", label: "Mobil Staff" },
            { key: "tarif_motor_staff", label: "Motor Staff" },
            { key: "tarif_sepeda_staff", label: "Sepeda Staff" },
          ].map((item) => (
            <label key={item.key} className="space-y-1.5">
              {" "}
              <span className={`font-semibold ${mutedText}`}>
                {item.label} (Rp / jam)
              </span>{" "}
              <input
                type="number"
                min="0"
                value={tarifForm[item.key]}
                onChange={(e) =>
                  onTarifFormChange({
                    ...tarifForm,
                    [item.key]: Number(e.target.value),
                  })
                }
                className={`w-full h-11 px-3.5 rounded-xl border font-mono ${inputBg}`}
              />{" "}
            </label>
          ))}{" "}
        </div>{" "}
      </div>{" "}
      <div className="flex items-center justify-between gap-3 pt-1">
        {" "}
        <p className={`text-[11px] ${mutedText}`}>
          Pastikan tarif sudah benar sebelum menyimpan.
        </p>{" "}
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-xl bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-sm font-bold disabled:opacity-60"
        >
          {" "}
          {loading ? "Menyimpan..." : "Simpan Pengaturan"}{" "}
        </button>{" "}
      </div>{" "}
    </form>
  );
}
