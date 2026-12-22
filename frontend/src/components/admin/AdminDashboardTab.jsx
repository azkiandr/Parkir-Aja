import { useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  MapPinned,
  QrCode,
  Search,
} from "lucide-react";
import { formatRupiah, formatWaktu } from "../../api.js";
import {
  AnprCameraCard,
  VehicleTypeIcon,
  formatLiveDuration,
} from "../VisualWidgets.jsx";
export function AdminDashboardTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  overview,
  totalSisa,
  totalKap,
  sisaMbl,
  kapMbl,
  sisaMtr,
  kapMtr,
  sisaSpd,
  kapSpd,
  antreMasukCount,
  terparkirCount,
  antreKeluarCount,
  totalOmzetFiltered,
  omzetFilteredList,
  omzetFilter,
  onOmzetFilterChange,
  gateInWarnings,
  tiketAktifAll,
  cctvPosMode = "keluar",
  onCctvPosModeChange,
  cctvPosKeluarCam,
  onCctvPosKeluarCamChange,
  lastGateEvent = null,
  onNavigateSection,
  onOpenQrModal,
  onOpenPosVerifyModal,
  onOpenKasirModal,
}) {
  const [activeSearch, setActiveSearch] = useState("");
  const [activeStatusFilter, setActiveStatusFilter] = useState("Semua");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("Semua");
  const [posTicketIdx, setPosTicketIdx] = useState(0);
  const filteredActiveTickets = tiketAktifAll.filter((t) => {
    const q = activeSearch.trim().toLowerCase();
    const matchQuery =
      !q ||
      String(t.kode_tiket || "")
        .toLowerCase()
        .includes(q) ||
      String(t.plat_nomor || "")
        .toLowerCase()
        .includes(q) ||
      String(t.identitas_pengguna || "")
        .toLowerCase()
        .includes(q) ||
      String(t.nama_pengguna || "")
        .toLowerCase()
        .includes(q) ||
      String(t.id_sementara || "")
        .toLowerCase()
        .includes(q);
    const matchStatus =
      activeStatusFilter === "Semua" ||
      t.status_parkir === activeStatusFilter ||
      (activeStatusFilter === "Menunggu Verifikasi Pos" &&
        Boolean(t.peringatan_gatein));
    const tier = t.kategori_pengunjung || t.peran_pengunjung || "Umum";
    const matchCategory =
      activeCategoryFilter === "Semua" || tier === activeCategoryFilter;
    return matchQuery && matchStatus && matchCategory;
  });
  const posModeIsMasuk = cctvPosMode === "masuk";
  const matchingPosTickets = posModeIsMasuk
    ? tiketAktifAll.filter(
        (t) =>
          t.jenis_kendaraan === cctvPosKeluarCam &&
          (t.status_parkir === "Menunggu Verifikasi Pos" ||
            Boolean(t.peringatan_gatein)),
      )
    : tiketAktifAll.filter(
        (t) =>
          t.jenis_kendaraan === cctvPosKeluarCam &&
          (t.status_parkir === "Antre Keluar" ||
            Number(t.sudah_scan_pos) === 2),
      );
  const safePosIdx =
    matchingPosTickets.length > 0
      ? posTicketIdx % matchingPosTickets.length
      : 0;
  const activePosTicket = matchingPosTickets[safePosIdx] || null;
  const matchingGateEvent =
    lastGateEvent &&
    lastGateEvent.gate === (posModeIsMasuk ? "in" : "out") &&
    (!lastGateEvent.jenis || lastGateEvent.jenis === cctvPosKeluarCam)
      ? lastGateEvent
      : null;
  return (
    <div className="space-y-5">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Ringkasan Operasional
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Dashboard Pos Parkir
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Pantau kapasitas zona, antrean gate, omzet, dan aktivitas kendaraan
            secara real-time.
          </p>{" "}
        </div>{" "}
        <div
          className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold ${cardBg}`}
        >
          {" "}
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2F8F68] mr-1.5 align-middle" />{" "}
          Live Monitor{" "}
        </div>{" "}
      </div>{" "}
      {/* 4 Kartu Ketersediaan Slot */}{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {" "}
        {[
          {
            title: "TOTAL KETERSEDIAAN",
            sisa: totalSisa,
            kap: totalKap,
            icon: "Total",
            accent: "#2F8F68",
          },
          {
            title: "SLOT MOBIL",
            sisa: sisaMbl,
            kap: kapMbl,
            icon: "Mobil",
            accent: "#2F8F68",
          },
          {
            title: "SLOT MOTOR",
            sisa: sisaMtr,
            kap: kapMtr,
            icon: "Motor",
            accent: "#2F8F68",
          },
          {
            title: "SLOT SEPEDA",
            sisa: sisaSpd,
            kap: kapSpd,
            icon: "Sepeda",
            accent: "#2F8F68",
          },
        ].map((card) => {
          const terisi = Math.max(0, card.kap - card.sisa);
          const persen = Math.min(100, (terisi / Math.max(1, card.kap)) * 100);
          return (
            <div
              key={card.title}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${cardBg}`}
            >
              {" "}
              <div className="flex items-start justify-between gap-3">
                {" "}
                <div className="flex items-center gap-3 min-w-0">
                  {" "}
                  <div className="w-11 h-11 rounded-xl bg-[#263746] text-[#263746] flex items-center justify-center shrink-0 ">
                    {" "}
                    {card.icon === "Total" ? (
                      <MapPinned className="w-5 h-5" />
                    ) : (
                      <VehicleTypeIcon jenis={card.icon} className="w-5 h-5" />
                    )}{" "}
                  </div>{" "}
                  <div className="min-w-0">
                    {" "}
                    <div
                      className={`text-[10px] font-bold tracking-wider ${mutedText}`}
                    >
                      {card.title}
                    </div>{" "}
                    <div className="font-mono text-2xl font-bold leading-tight mt-0.5">
                      {" "}
                      {card.sisa}
                      <span className={`text-xs font-normal ml-1 ${mutedText}`}>
                        / {card.kap}
                      </span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-[#2F8F68]/10 text-[#2F8F68] shrink-0">
                  {Math.round(persen)}%
                </span>{" "}
              </div>{" "}
              <div className="space-y-1.5">
                {" "}
                <div className="w-full h-1.5 rounded-full bg-[#F7F5F0]/10 dark:bg-[#F7F5F0]/10 overflow-hidden">
                  {" "}
                  <div
                    className="h-full rounded-full bg-[#2F8F68]"
                    style={{ width: `${persen}%` }}
                  />{" "}
                </div>{" "}
                <div className="flex items-center justify-between gap-2">
                  {" "}
                  <span className={`text-[10px] ${mutedText}`}>
                    {terisi} terisi
                  </span>{" "}
                  <button
                    type="button"
                    onClick={() => onNavigateSection("zona")}
                    className="text-[11px] font-semibold text-[#2F8F68] hover:underline"
                  >
                    {" "}
                    Lihat Zona →{" "}
                  </button>{" "}
                </div>{" "}
              </div>{" "}
            </div>
          );
        })}{" "}
      </div>{" "}
      {/* 4 Kartu Antrean & Omzet */}{" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {" "}
        <div className={`rounded-2xl border p-4 ${cardBg}`}>
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className={`text-[11px] font-bold ${mutedText}`}>
              1. ANTRE MASUK
            </div>{" "}
            <span className="w-2 h-2 rounded-full bg-[#2F8F68]" />{" "}
          </div>{" "}
          <div className="font-mono text-3xl font-bold text-[#2F8F68] mt-2">
            {antreMasukCount}
          </div>{" "}
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            Sudah gate-in, belum tap-in zona
          </div>{" "}
        </div>{" "}
        <div className={`rounded-2xl border border-[#2F8F68]/30 p-4 ${cardBg}`}>
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className="text-[11px] font-bold text-[#2F8F68]">
              2. TERPARKIR DI ZONA
            </div>{" "}
            <span className="w-2 h-2 rounded-full bg-[#2F8F68]" />{" "}
          </div>{" "}
          <div className="font-mono text-3xl font-bold text-[#2F8F68] mt-2">
            {terparkirCount}
          </div>{" "}
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            Aktif menempati slot zona
          </div>{" "}
          <button
            type="button"
            onClick={() => onNavigateSection("zona")}
            className="text-[11px] font-semibold text-[#2F8F68] hover:underline mt-2 inline-block"
          >
            {" "}
            Lihat Detail Parkir Zona →{" "}
          </button>{" "}
        </div>{" "}
        <div className={`rounded-2xl border p-4 ${cardBg}`}>
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <div className={`text-[11px] font-bold ${mutedText}`}>
              3. ANTRE KELUAR
            </div>{" "}
            <span className="w-2 h-2 rounded-full bg-[#F7F5F0]" />{" "}
          </div>{" "}
          <div className="font-mono text-3xl font-bold text-[#263746] mt-2">
            {antreKeluarCount}
          </div>{" "}
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            Sudah tap-out, menuju gate keluar
          </div>{" "}
        </div>{" "}
        <div className={`rounded-2xl border border-[#2F8F68]/35 p-4 ${cardBg}`}>
          {" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <span className="text-[11px] font-bold text-[#2F8F68]">
              4. OMZET LOKASI
            </span>{" "}
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${subCardBg}`}
            >
              {omzetFilteredList.length} lunas
            </span>{" "}
          </div>{" "}
          <div className="font-mono text-2xl font-bold mt-2">
            {formatRupiah(totalOmzetFiltered)}
          </div>{" "}
          <div className="grid grid-cols-4 gap-1 mt-3">
            {" "}
            {["Semua", "Mobil", "Motor", "Sepeda"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onOmzetFilterChange(f)}
                className={`py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${omzetFilter === f ? "bg-[#2F8F68] text-[#263746]" : `${subCardBg} ${mutedText}`}`}
              >
                {" "}
                {f === "Semua" ? "All" : f}{" "}
              </button>
            ))}{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Ringkasan Status Tap & Peringatan */}{" "}
      <div
        className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${cardBg}`}
      >
        {" "}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          {" "}
          <div>
            {" "}
            <div
              className={`text-[10px] uppercase font-bold tracking-wider ${mutedText}`}
            >
              Status Alur Kendaraan
            </div>{" "}
            <div className="font-semibold mt-0.5">
              Ringkasan Tap-In / Tap-Out
            </div>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2F8F68]" />
            <span>
              Belum Tap-In:{" "}
              <strong className="font-mono">{antreMasukCount}</strong>
            </span>
          </div>{" "}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2F8F68]" />
            <span>
              Terparkir: <strong className="font-mono">{terparkirCount}</strong>
            </span>
          </div>{" "}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F7F5F0]" />
            <span>
              Antre Keluar:{" "}
              <strong className="font-mono">{antreKeluarCount}</strong>
            </span>
          </div>{" "}
        </div>{" "}
        {gateInWarnings.length > 0 && (
          <button
            type="button"
            onClick={() => onNavigateSection("gatein")}
            className="px-3.5 py-2 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] dark:text-[#263746] text-xs font-bold flex items-center gap-2"
          >
            {" "}
            <AlertTriangle className="w-4 h-4" />{" "}
            <span>
              {gateInWarnings.length} peringatan ANPR — Verifikasi
            </span>{" "}
          </button>
        )}{" "}
      </div>{" "}
      {/* Tabel Antrean Aktif + CCTV Pos */}{" "}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5 items-start">
        {" "}
        <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
          {" "}
          <div className="px-4 py-3 border-b border-black/10 dark:border-[#263746]/10 space-y-3">
            {" "}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {" "}
              <div>
                {" "}
                <h3 className="font-display text-sm font-bold tracking-tight">
                  Antrean & Kendaraan Aktif
                </h3>{" "}
                <p className={`text-[10px] ${mutedText}`}>
                  Klik QR untuk struk, POS untuk konfirmasi, Kasir untuk bayar
                </p>{" "}
              </div>{" "}
              <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#2F8F68]/10 text-[#2F8F68] font-bold">
                {" "}
                {filteredActiveTickets.length}
                {filteredActiveTickets.length !== tiketAktifAll.length
                  ? `/${tiketAktifAll.length}`
                  : ""}{" "}
              </span>{" "}
            </div>{" "}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {" "}
              <div className="relative flex-1 min-w-[180px]">
                {" "}
                <Search
                  className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />{" "}
                <input
                  type="text"
                  value={activeSearch}
                  onChange={(e) => setActiveSearch(e.target.value)}
                  placeholder="Cari kode, plat, ID, nama..."
                  className={`w-full h-9 pl-8 pr-3 rounded-lg border text-xs ${inputBg}`}
                />{" "}
              </div>{" "}
              <select
                value={activeStatusFilter}
                onChange={(e) => setActiveStatusFilter(e.target.value)}
                className={`h-9 px-2.5 rounded-lg border text-xs ${inputBg}`}
              >
                {" "}
                <option value="Semua">Semua Status</option>{" "}
                <option value="Menunggu Verifikasi Pos">
                  Menunggu Verif Pos
                </option>{" "}
                <option value="Antre Masuk">Antre Masuk</option>{" "}
                <option value="Terparkir">Terparkir</option>{" "}
                <option value="Antre Keluar">Antre Keluar</option>{" "}
              </select>{" "}
              <select
                value={activeCategoryFilter}
                onChange={(e) => setActiveCategoryFilter(e.target.value)}
                className={`h-9 px-2.5 rounded-lg border text-xs ${inputBg}`}
              >
                {" "}
                <option value="Semua">Semua Kategori</option>{" "}
                <option value="Umum">Umum</option>{" "}
                <option value="Member">Member</option>{" "}
                <option value="Staff">Staff</option>{" "}
              </select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="overflow-x-auto">
            {" "}
            <table className="w-full text-left text-xs min-w-[760px]">
              {" "}
              <thead
                className={`${subCardBg} border-b border-black/10 dark:border-[#263746]/10`}
              >
                {" "}
                <tr
                  className={`text-[10px] uppercase tracking-wider ${mutedText}`}
                >
                  {" "}
                  <th className="py-2.5 px-3">No</th>{" "}
                  <th className="py-2.5 px-3">Tiket / POS</th>{" "}
                  <th className="py-2.5 px-3">Kendaraan</th>{" "}
                  <th className="py-2.5 px-3">Durasi & Tagihan</th>{" "}
                  <th className="py-2.5 px-3">Status</th>{" "}
                  <th className="py-2.5 px-3 text-right">Aksi</th>{" "}
                </tr>{" "}
              </thead>{" "}
              <tbody className="divide-y divide-black/10 dark:divide-white/10">
                {" "}
                {filteredActiveTickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className={`py-10 text-center ${mutedText}`}
                    >
                      {tiketAktifAll.length === 0
                        ? "Belum ada kendaraan aktif saat ini."
                        : "Tidak ada data yang cocok dengan filter."}
                    </td>
                  </tr>
                ) : (
                  filteredActiveTickets.map((t, idx) => {
                    const posState = Number(t.sudah_scan_pos || 0);
                    return (
                      <tr
                        key={t.id_tiket}
                        className="hover:bg-[#2F8F68]/[0.04]"
                      >
                        {" "}
                        <td className="py-3 px-3 font-mono font-bold text-[#2F8F68]">
                          {idx + 1}
                        </td>{" "}
                        <td className="py-3 px-3">
                          {" "}
                          <div className="flex items-center gap-1.5">
                            {" "}
                            <button
                              type="button"
                              onClick={() => onOpenQrModal(t)}
                              className={`p-1.5 rounded-lg border hover:border-[#2F8F68] ${subCardBg}`}
                              title="Lihat QR & Struk"
                            >
                              <QrCode className="w-4 h-4 text-[#2F8F68]" />
                            </button>{" "}
                            <button
                              type="button"
                              onClick={() => onOpenPosVerifyModal(t)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${posState === 1 ? "bg-[#2F8F68]/15 border-[#2F8F68]/40 text-[#2F8F68]" : posState === 2 ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14 " : `${subCardBg} hover:border-[#2F8F68]`}`}
                            >
                              {posState === 1
                                ? "POS ✓"
                                : posState === 2
                                  ? "POS: Konfirmasi!"
                                  : "POS"}
                            </button>{" "}
                            <span className="font-mono font-bold">
                              {t.kode_tiket}
                            </span>{" "}
                          </div>{" "}
                          <div
                            className={`text-[10px] font-mono mt-1 ${mutedText}`}
                          >
                            {" "}
                            {t.id_pengguna || t.id_staff ? (
                              <>
                                Akun:{" "}
                                <strong className="text-[#2F8F68]">
                                  {t.identitas_pengguna}
                                </strong>
                                {t.nama_pengguna ? ` • ${t.nama_pengguna}` : ""}
                              </>
                            ) : t.id_sementara ? (
                              <>
                                ID Sementara:{" "}
                                <strong className="text-[#2F8F68]">
                                  {t.id_sementara}
                                </strong>
                              </>
                            ) : (
                              <>
                                ID:{" "}
                                <strong className="text-[#2F8F68]">
                                  {t.identitas_pengguna || "Tamu"}
                                </strong>
                                {t.nama_pengguna ? ` • ${t.nama_pengguna}` : ""}
                              </>
                            )}{" "}
                          </div>{" "}
                        </td>{" "}
                        <td className="py-3 px-3">
                          {" "}
                          <div className="flex items-center gap-1.5">
                            {" "}
                            <span className="font-bold">
                              {t.jenis_kendaraan}
                            </span>{" "}
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${t.kategori_pengunjung === "Member" ? "bg-[#2F8F68]/15 text-[#2F8F68]" : t.kategori_pengunjung === "Staff" ? "bg-[#2F8F68]/20 text-[#2F8F68]" : subCardBg}`}
                            >
                              {t.kategori_pengunjung || t.peran_pengunjung}
                            </span>{" "}
                          </div>{" "}
                          <div className={`font-mono text-[11px] ${mutedText}`}>
                            {t.plat_nomor || "Sensor Gagal / Tanpa Plat"}
                          </div>{" "}
                        </td>{" "}
                        <td className="py-3 px-3 font-mono">
                          {" "}
                          <div className="text-[#2F8F68] font-semibold">
                            {formatLiveDuration(t.waktu_masuk_gatein)}
                          </div>{" "}
                          <div className={mutedText}>
                            Est: {formatRupiah(t.estimasi?.totalBayar || 0)}
                          </div>{" "}
                        </td>{" "}
                        <td className="py-3 px-3">
                          {" "}
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${t.status_parkir === "Menunggu Verifikasi Pos" || t.peringatan_gatein ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14" : t.status_parkir === "Antre Masuk" ? "bg-[#2F8F68]/15 text-[#2F8F68] border-[#2F8F68]/30" : t.status_parkir === "Antre Keluar" ? "bg-[#F7F5F0] text-[#263746] border-[#263746]/14" : "bg-[#2F8F68]/10 text-[#2F8F68] border-[#2F8F68]/25"}`}
                          >
                            {t.status_parkir}
                          </span>{" "}
                          {t.peringatan_gatein && (
                            <div className="text-[10px] text-[#263746] font-semibold mt-0.5">
                              ! Wajib verif ANPR
                            </div>
                          )}{" "}
                        </td>{" "}
                        <td className="py-3 px-3 text-right">
                          {" "}
                          <button
                            type="button"
                            onClick={() => onOpenKasirModal(t.id_tiket)}
                            className="h-8 px-3 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] font-semibold"
                          >
                            Pos Kasir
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
        <div className="space-y-4">
          {" "}
          <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div className="flex items-center gap-1 p-0.5 rounded-lg border border-black/10 dark:border-[#263746]/10 text-[11px]">
                {" "}
                <button
                  type="button"
                  onClick={() => {
                    onCctvPosModeChange?.("keluar");
                    setPosTicketIdx(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-md font-bold ${!posModeIsMasuk ? "bg-[#2F8F68] text-[#263746]" : mutedText}`}
                >
                  Pos Keluar
                </button>{" "}
                <button
                  type="button"
                  onClick={() => {
                    onCctvPosModeChange?.("masuk");
                    setPosTicketIdx(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-md font-bold ${posModeIsMasuk ? "bg-[#2F8F68] text-[#263746]" : mutedText}`}
                >
                  Pos Masuk
                </button>{" "}
              </div>{" "}
              <select
                value={cctvPosKeluarCam}
                onChange={(e) => {
                  onCctvPosKeluarCamChange(e.target.value);
                  setPosTicketIdx(0);
                }}
                className={`h-8 px-2 rounded-lg border text-[11px] ${inputBg}`}
              >
                {" "}
                <option value="Mobil">Mobil</option>{" "}
                <option value="Motor">Motor</option>{" "}
                <option value="Sepeda">Sepeda</option>{" "}
              </select>{" "}
            </div>{" "}
            <AnprCameraCard
              jenis={cctvPosKeluarCam}
              plat={activePosTicket?.plat_nomor || matchingGateEvent?.plat}
              waktu={activePosTicket?.waktu_masuk_gatein}
              sensorWarning={Boolean(
                activePosTicket?.peringatan_gatein ||
                matchingGateEvent?.status === "warning",
              )}
              empty={!activePosTicket && !matchingGateEvent}
              emptyLabel={
                posModeIsMasuk
                  ? `Area Pos Masuk ${cctvPosKeluarCam} Kosong (Standby)`
                  : `Area Pos Keluar ${cctvPosKeluarCam} Kosong (Standby)`
              }
              gateStatus={
                matchingGateEvent
                  ? matchingGateEvent.status
                  : activePosTicket?.peringatan_gatein
                    ? "warning"
                    : "standby"
              }
              gateSuccessLabel={matchingGateEvent?.label || ""}
              camLabel={`CAM-${posModeIsMasuk ? "POSIN" : "POSOUT"}-${cctvPosKeluarCam.toUpperCase()}`}
            />{" "}
            {matchingPosTickets.length > 1 && (
              <div
                className={`flex items-center justify-between text-[11px] px-2 py-1.5 rounded-lg border ${subCardBg}`}
              >
                {" "}
                <button
                  type="button"
                  onClick={() =>
                    setPosTicketIdx(
                      (i) =>
                        (i - 1 + matchingPosTickets.length) %
                        matchingPosTickets.length,
                    )
                  }
                  className="p-1 rounded hover:bg-[#F7F5F0]/10 dark:hover:bg-[#F7F5F0]/10"
                  aria-label="Kendaraan sebelumnya"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>{" "}
                <span className="font-mono font-semibold">
                  {activePosTicket?.kode_tiket} • {safePosIdx + 1}/
                  {matchingPosTickets.length}
                </span>{" "}
                <button
                  type="button"
                  onClick={() =>
                    setPosTicketIdx((i) => (i + 1) % matchingPosTickets.length)
                  }
                  className="p-1 rounded hover:bg-[#F7F5F0]/10 dark:hover:bg-[#F7F5F0]/10"
                  aria-label="Kendaraan berikutnya"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>{" "}
              </div>
            )}{" "}
          </div>{" "}
          <div className={`rounded-2xl border p-4 space-y-2.5 ${cardBg}`}>
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-xs font-bold">
                Log Aktivitas Terbaru
              </span>{" "}
              <button
                type="button"
                onClick={() => onNavigateSection("log")}
                className="text-[11px] font-semibold text-[#2F8F68] hover:underline"
              >
                Lihat Semua
              </button>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              {(overview?.log || []).slice(0, 4).map((l) => {
                const isAccount =
                  l.nama_pengguna &&
                  l.identitas_pengguna &&
                  !l.nama_pengguna.includes(l.identitas_pengguna);
                const idLabel = l.identitas_pengguna
                  ? isAccount
                    ? `${l.identitas_pengguna} (${l.nama_pengguna})`
                    : l.id_sementara
                      ? `ID: ${l.id_sementara}`
                      : l.nama_pengguna || l.identitas_pengguna
                  : null;
                return (
                  <div
                    key={l.id_log}
                    className={`p-2.5 rounded-xl border text-[11px] space-y-0.5 ${subCardBg}`}
                  >
                    {" "}
                    <div
                      className={`flex items-center justify-between gap-2 font-mono ${mutedText}`}
                    >
                      {" "}
                      <span className="font-bold text-[#2F8F68] truncate">
                        {l.kategori_log}
                        {idLabel ? ` • ${idLabel}` : ""}
                      </span>{" "}
                      <span className="shrink-0">
                        {formatWaktu(l.waktu_log)}
                      </span>{" "}
                    </div>{" "}
                    <div className="leading-relaxed">{l.pesan_log}</div>{" "}
                  </div>
                );
              })}{" "}
              {(!overview?.log || overview.log.length === 0) && (
                <div className={`text-[11px] ${mutedText}`}>Belum ada log.</div>
              )}{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Strip 3 Kamera Gerbang */}{" "}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        {" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <h3 className="text-sm font-bold tracking-tight">
              Monitor Kamera Gerbang
            </h3>{" "}
            <p className={`text-[10px] ${mutedText}`}>
              Mobil • Motor • Sepeda (Gate In/Out)
            </p>{" "}
          </div>{" "}
          <button
            type="button"
            onClick={() => onNavigateSection("cctv")}
            className="text-[11px] font-semibold text-[#2F8F68] hover:underline"
          >
            Buka Semua CCTV →
          </button>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {["Mobil", "Motor", "Sepeda"].map((j, idx) => {
            const gateTicket = tiketAktifAll.find(
              (t) =>
                t.jenis_kendaraan === j &&
                (t.status_parkir === "Menunggu Verifikasi Pos" ||
                  Boolean(t.peringatan_gatein) ||
                  t.status_parkir === "Antre Keluar" ||
                  Number(t.sudah_scan_pos) === 2),
            );
            const ev =
              lastGateEvent &&
              (!lastGateEvent.jenis || lastGateEvent.jenis === j)
                ? lastGateEvent
                : null;
            return (
              <AnprCameraCard
                key={j}
                jenis={j}
                plat={gateTicket?.plat_nomor || ev?.plat}
                waktu={gateTicket?.waktu_masuk_gatein}
                sensorWarning={Boolean(
                  gateTicket?.peringatan_gatein || ev?.status === "warning",
                )}
                empty={!gateTicket && !ev}
                emptyLabel={`Gerbang ${j} Kosong (Standby)`}
                gateStatus={
                  ev
                    ? ev.status
                    : gateTicket?.peringatan_gatein
                      ? "warning"
                      : "standby"
                }
                gateSuccessLabel={ev?.label || ""}
                camLabel={`CAM-GATE-0${idx + 1}`}
                compact
              />
            );
          })}{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
