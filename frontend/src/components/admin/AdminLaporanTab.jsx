export function AdminLaporanTab({
  cardBg,
  inputBg,
  mutedText,
  laporanList = [],
  replyMap,
  onReplyChange,
  onReplyLaporan,
}) {
  const menunggu = laporanList.filter(
    (l) => l.status_laporan === "Menunggu",
  ).length;
  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Layanan Pengunjung
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Laporan & Bantuan
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Tanggapi laporan kehilangan, kendala karcis, atau permintaan bantuan
            dari pengunjung.
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 text-[11px]">
          {" "}
          <span
            className={`px-3 py-1.5 rounded-full border font-semibold ${cardBg}`}
          >
            {" "}
            Total{" "}
            <span className="font-mono text-[#2F8F68]">
              {laporanList.length}
            </span>{" "}
          </span>{" "}
          <span className="px-3 py-1.5 rounded-full bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] dark:text-[#263746] font-semibold">
            {" "}
            Menunggu <span className="font-mono">{menunggu}</span>{" "}
          </span>{" "}
        </div>{" "}
      </div>{" "}
      {laporanList.length === 0 && (
        <div className={`rounded-2xl border p-8 text-center ${cardBg}`}>
          {" "}
          <div className="w-12 h-12 rounded-2xl bg-[#2F8F68]/10 text-[#2F8F68] flex items-center justify-center mx-auto mb-3">
            {" "}
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>{" "}
          </div>{" "}
          <div className="font-display font-bold">Belum ada laporan masuk</div>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Laporan dari pengunjung akan muncul di sini secara real-time.
          </p>{" "}
        </div>
      )}{" "}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {" "}
        {laporanList.map((lap) => {
          const isMenunggu = lap.status_laporan === "Menunggu";
          const isSelesai = lap.status_laporan === "Selesai";
          return (
            <div
              key={lap.id_laporan}
              className={`rounded-2xl border p-4 space-y-3 transition-colors ${cardBg} ${isMenunggu ? "border-[#263746]/14" : ""}`}
            >
              {" "}
              <div className="flex items-start justify-between gap-3">
                {" "}
                <div className="min-w-0">
                  {" "}
                  <div className="flex flex-wrap items-center gap-2">
                    {" "}
                    <span className="font-mono text-[11px] font-bold text-[#2F8F68]">
                      #{lap.id_laporan}
                    </span>{" "}
                    <span
                      className={`font-mono text-xs font-semibold ${mutedText}`}
                    >
                      {lap.kode_tiket || "Tanpa Karcis"}
                    </span>{" "}
                  </div>{" "}
                  <div className="text-sm font-bold mt-1 leading-snug">
                    {lap.jenis_kendala}
                  </div>{" "}
                  <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                    {" "}
                    {lap.jenis_kendaraan || "Umum"}
                    {lap.plat_nomor ? ` • ${lap.plat_nomor}` : ""}{" "}
                  </div>{" "}
                </div>{" "}
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-bold border ${isSelesai ? "bg-[#2F8F68]/12 text-[#2F8F68] border-[#2F8F68]/25" : lap.status_laporan === "Dibalas" ? "bg-[#F7F5F0] text-[#263746] dark:text-[#263746] border-[#263746]/14" : "bg-[#F7F5F0] text-[#263746] dark:text-[#263746] border-[#263746]/14"}`}
                >
                  {" "}
                  {lap.status_laporan}{" "}
                </span>{" "}
              </div>{" "}
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                {lap.isi_laporan}
              </p>{" "}
              <div
                className={`rounded-xl border p-2.5 ${isSelesai ? "bg-[#2F8F68]/5 border-[#2F8F68]/15" : "bg-[#F7F5F0]/[0.02] dark:bg-[#F7F5F0]/[0.02] border-black/5 dark:border-[#263746]/10"}`}
              >
                {" "}
                <label
                  className={`block text-[10px] font-bold uppercase tracking-wider mb-1.5 ${mutedText}`}
                >
                  Balasan petugas
                </label>{" "}
                <div className="flex gap-2">
                  {" "}
                  <input
                    value={
                      replyMap[lap.id_laporan] ?? lap.balasan_petugas ?? ""
                    }
                    onChange={(e) =>
                      onReplyChange(lap.id_laporan, e.target.value)
                    }
                    placeholder="Tulis balasan / instruksi tindak lanjut..."
                    className={`flex-1 h-9 px-3 rounded-lg border text-xs ${inputBg}`}
                  />{" "}
                  <button
                    type="button"
                    onClick={() => onReplyLaporan(lap.id_laporan, "Dibalas")}
                    className="h-9 px-3 rounded-lg bg-[#263746] hover:bg-[#263746] text-[#263746] text-xs font-semibold"
                  >
                    {" "}
                    Balas{" "}
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() => onReplyLaporan(lap.id_laporan, "Selesai")}
                    className="h-9 px-3 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-xs font-semibold"
                  >
                    {" "}
                    Selesai{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          );
        })}{" "}
      </div>{" "}
    </div>
  );
}
