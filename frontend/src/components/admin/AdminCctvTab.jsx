import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnprCameraCard, ZoneParkingCctvCard } from "../VisualWidgets.jsx";
export function AdminCctvTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  cctvFilter,
  onCctvFilterChange,
  cctvVehicles,
  tiketAktifAll,
  zonaList = [],
  lastGateEvent = null,
}) {
  const [selectedCctvZonaId, setSelectedCctvZonaId] = useState(null);
  const [inIdxMap, setInIdxMap] = useState({ Mobil: 0, Motor: 0, Sepeda: 0 });
  const [outIdxMap, setOutIdxMap] = useState({ Mobil: 0, Motor: 0, Sepeda: 0 });
  useEffect(() => {
    if (
      zonaList.length > 0 &&
      !zonaList.some((z) => z.id_zona === selectedCctvZonaId)
    ) {
      const preferred =
        zonaList.find(
          (z) => z.terisi_mobil + z.terisi_motor + z.terisi_sepeda > 0,
        ) || zonaList[0];
      setSelectedCctvZonaId(preferred.id_zona);
    }
  }, [zonaList, selectedCctvZonaId]);
  const activeZona =
    zonaList.find((z) => z.id_zona === selectedCctvZonaId) || zonaList[0];
  const parkedTicketsInZona = activeZona
    ? tiketAktifAll.filter(
        (t) =>
          t.status_parkir === "Terparkir" && t.id_zona === activeZona.id_zona,
      )
    : [];
  return (
    <div className="space-y-5">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Monitoring Visual
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Monitor CCTV Terintegrasi
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            Pantau gate masuk/keluar (ANPR) dan CCTV zona parkir. Tampilan
            simulasi untuk demo.
          </p>{" "}
        </div>{" "}
        <div
          className={`inline-flex items-center gap-1 p-1 rounded-xl border ${cardBg}`}
        >
          {" "}
          {["Semua", "Mobil", "Motor", "Sepeda"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onCctvFilterChange(f)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${cctvFilter === f ? "bg-[#2F8F68] text-[#263746] " : `${mutedText} hover:bg-[#F7F5F0]/5 dark:hover:bg-[#F7F5F0]/5`}`}
            >
              {" "}
              {f}{" "}
            </button>
          ))}{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <span className="w-7 h-7 rounded-lg bg-[#2F8F68]/10 text-[#2F8F68] flex items-center justify-center text-[11px] font-bold">
              1
            </span>{" "}
            <div>
              {" "}
              <div className="text-sm font-bold">
                CCTV Gate-In (ANPR Masuk)
              </div>{" "}
              <div className={`text-[10px] ${mutedText}`}>
                Standby saat kosong, tampil otomatis saat ada kendaraan masuk /
                kendala ANPR.
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {cctvVehicles.map((j, idx) => {
            const matchingIn = tiketAktifAll.filter(
              (t) =>
                t.jenis_kendaraan === j &&
                (t.status_parkir === "Menunggu Verifikasi Pos" ||
                  Boolean(t.peringatan_gatein)),
            );
            const curInIdx =
              matchingIn.length > 0
                ? (inIdxMap[j] || 0) % matchingIn.length
                : 0;
            const ticketIn = matchingIn[curInIdx] || null;
            const gateInEv =
              lastGateEvent &&
              lastGateEvent.gate === "in" &&
              (!lastGateEvent.jenis || lastGateEvent.jenis === j)
                ? lastGateEvent
                : null;
            const hasVehicle = Boolean(ticketIn || gateInEv);
            return (
              <div key={j} className="space-y-2">
                {" "}
                <AnprCameraCard
                  jenis={j}
                  plat={ticketIn?.plat_nomor || gateInEv?.plat}
                  waktu={ticketIn?.waktu_masuk_gatein}
                  sensorWarning={Boolean(
                    ticketIn?.peringatan_gatein ||
                    gateInEv?.status === "warning",
                  )}
                  empty={!hasVehicle}
                  emptyLabel={`Area Gate-In ${j} Kosong (Standby)`}
                  gateStatus={
                    gateInEv
                      ? gateInEv.status
                      : ticketIn?.peringatan_gatein
                        ? "warning"
                        : "standby"
                  }
                  gateSuccessLabel={gateInEv?.label || ""}
                  camLabel={`CAM-IN-${j.toUpperCase()}-0${idx + 1}`}
                />{" "}
                <div className="flex items-center justify-between text-xs px-1">
                  {" "}
                  <span className="font-semibold">Gate-In • {j}</span>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {matchingIn.length > 1 && (
                      <div className="flex items-center gap-1 text-[10px] font-mono">
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            setInIdxMap((p) => ({
                              ...p,
                              [j]:
                                ((p[j] || 0) - 1 + matchingIn.length) %
                                matchingIn.length,
                            }))
                          }
                          className="p-0.5 rounded border border-black/15 dark:border-[#263746]/15"
                          aria-label={`Gate-In ${j} sebelumnya`}
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>{" "}
                        <span>
                          {curInIdx + 1}/{matchingIn.length}
                        </span>{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setInIdxMap((p) => ({
                              ...p,
                              [j]: ((p[j] || 0) + 1) % matchingIn.length,
                            }))
                          }
                          className="p-0.5 rounded border border-black/15 dark:border-[#263746]/15"
                          aria-label={`Gate-In ${j} berikutnya`}
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>{" "}
                      </div>
                    )}{" "}
                    <span
                      className={`font-semibold ${ticketIn?.peringatan_gatein ? "text-[#263746]" : hasVehicle ? "text-[#2F8F68]" : mutedText}`}
                    >
                      {ticketIn?.peringatan_gatein
                        ? "Perlu Verifikasi"
                        : hasVehicle
                          ? "Terdeteksi"
                          : "Standby"}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            );
          })}{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <span className="w-7 h-7 rounded-lg bg-[#F7F5F0] text-[#263746] flex items-center justify-center text-[11px] font-bold">
              2
            </span>{" "}
            <div>
              {" "}
              <div className="text-sm font-bold">
                CCTV Gate-Out / Pos Keluar
              </div>{" "}
              <div className={`text-[10px] ${mutedText}`}>
                Menampilkan antre keluar, konfirmasi scan POS, atau palang hijau
                saat sukses.
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          {cctvVehicles.map((j, idx) => {
            const matchingOut = tiketAktifAll.filter(
              (t) =>
                t.jenis_kendaraan === j &&
                (t.status_parkir === "Antre Keluar" ||
                  Number(t.sudah_scan_pos) === 2),
            );
            const curOutIdx =
              matchingOut.length > 0
                ? (outIdxMap[j] || 0) % matchingOut.length
                : 0;
            const ticketOut = matchingOut[curOutIdx] || null;
            const gateOutEv =
              lastGateEvent &&
              lastGateEvent.gate === "out" &&
              (!lastGateEvent.jenis || lastGateEvent.jenis === j)
                ? lastGateEvent
                : null;
            const hasVehicle = Boolean(ticketOut || gateOutEv);
            return (
              <div key={j} className="space-y-2">
                {" "}
                <AnprCameraCard
                  jenis={j}
                  plat={ticketOut?.plat_nomor || gateOutEv?.plat}
                  waktu={ticketOut?.waktu_masuk_gatein}
                  empty={!hasVehicle}
                  emptyLabel={`Area Gate-Out ${j} Kosong (Standby)`}
                  gateStatus={gateOutEv ? gateOutEv.status : "standby"}
                  gateSuccessLabel={gateOutEv?.label || ""}
                  camLabel={`CAM-OUT-${j.toUpperCase()}-0${idx + 1}`}
                />{" "}
                <div className="flex items-center justify-between text-xs px-1">
                  {" "}
                  <span className="font-semibold">Gate-Out • {j}</span>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {matchingOut.length > 1 && (
                      <div className="flex items-center gap-1 text-[10px] font-mono">
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            setOutIdxMap((p) => ({
                              ...p,
                              [j]:
                                ((p[j] || 0) - 1 + matchingOut.length) %
                                matchingOut.length,
                            }))
                          }
                          className="p-0.5 rounded border border-black/15 dark:border-[#263746]/15"
                          aria-label={`Gate-Out ${j} sebelumnya`}
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>{" "}
                        <span>
                          {curOutIdx + 1}/{matchingOut.length}
                        </span>{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setOutIdxMap((p) => ({
                              ...p,
                              [j]: ((p[j] || 0) + 1) % matchingOut.length,
                            }))
                          }
                          className="p-0.5 rounded border border-black/15 dark:border-[#263746]/15"
                          aria-label={`Gate-Out ${j} berikutnya`}
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>{" "}
                      </div>
                    )}{" "}
                    <span
                      className={`font-semibold ${gateOutEv ? "text-[#263746]" : hasVehicle ? "text-[#263746]" : mutedText}`}
                    >
                      {gateOutEv
                        ? "Palang Hijau"
                        : hasVehicle
                          ? "Di Pos Keluar"
                          : "Standby"}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            );
          })}{" "}
        </div>{" "}
      </div>{" "}
      <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <span className="w-7 h-7 rounded-lg bg-[#2F8F68]/15 text-[#2F8F68] flex items-center justify-center text-[11px] font-bold">
              3
            </span>{" "}
            <div>
              {" "}
              <div className="text-sm font-bold">
                CCTV Zona Parkir Dalam
              </div>{" "}
              <div className={`text-[10px] ${mutedText}`}>
                Kamera pengawas area zona (tanpa ANPR). Pilih zona untuk
                dipantau.
              </div>{" "}
            </div>{" "}
          </div>{" "}
          {zonaList.length > 0 && (
            <div className="flex items-center gap-2">
              {" "}
              <select
                value={activeZona?.id_zona || ""}
                onChange={(e) => setSelectedCctvZonaId(Number(e.target.value))}
                className={`h-9 px-3 rounded-xl border text-xs font-semibold ${inputBg}`}
              >
                {" "}
                {zonaList.map((z) => {
                  const totalSlotTerisi =
                    z.terisi_mobil + z.terisi_motor + z.terisi_sepeda;
                  return (
                    <option key={z.id_zona} value={z.id_zona}>
                      {z.nama_zona} ({z.nama_kawasan_lantai}) •{" "}
                      {totalSlotTerisi} terisi
                    </option>
                  );
                })}{" "}
              </select>{" "}
              <button
                type="button"
                onClick={() => {
                  const idx = zonaList.findIndex(
                    (z) => z.id_zona === activeZona?.id_zona,
                  );
                  const next = zonaList[(idx + 1) % zonaList.length];
                  if (next) setSelectedCctvZonaId(next.id_zona);
                }}
                className={`h-9 px-3 rounded-xl border text-xs font-semibold ${subCardBg}`}
              >
                Zona Berikutnya →
              </button>{" "}
            </div>
          )}{" "}
        </div>{" "}
        <ZoneParkingCctvCard
          zona={activeZona}
          vehicleFilter={cctvFilter}
          parkedTickets={parkedTicketsInZona}
        />{" "}
      </div>{" "}
    </div>
  );
}
