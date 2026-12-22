import { ArrowRight, Camera, Compass, Lock, Play, QrCode } from "lucide-react";
import { HallwayMap2D, speakRouteVoice } from "../VisualWidgets.jsx";
export function NavigasiPetaTab({
  navSectionRef,
  cardBg,
  inputBg,
  mutedText,
  darkPhone,
  tiketAktif,
  zonaList,
  floorOptions,
  lantaiAktif,
  onSelectFloor,
  arahkanZonaId,
  tapInZonaId,
  rekomendasiZona,
  routeStarted,
  navMode,
  onNavModeChange,
  loading,
  onSelectZoneOnMap,
  onStartRoute,
  onTapIn,
  onTapOut,
  onTapInCamera,
  onTapOutCamera,
  onNotify,
}) {
  const targetZona = zonaList.find(
    (z) => z.id_zona === (arahkanZonaId || rekomendasiZona?.id_zona),
  );
  const waitingGateInVerif = Boolean(
    tiketAktif &&
    (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" ||
      tiketAktif.peringatan_gatein),
  );
  return (
    <div ref={navSectionRef} className="pa-fade-up space-y-3 scroll-mt-4">
      {" "}
      <div className={`pa-card-hover rounded-3xl p-4 border ${cardBg}`}>
        {" "}
        <div className="flex items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <div className="text-sm font-extrabold font-display tracking-tight">
              Navigasi Indoor
            </div>{" "}
            <div className={`text-[11px] ${mutedText}`}>
              Pilih zona, mulai rute, lalu tap in/out.
            </div>{" "}
          </div>{" "}
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] text-[10px] font-bold">
            {" "}
            <span className="w-1.5 h-1.5 rounded-full bg-[#F7F5F0] " /> Live
            Map{" "}
          </span>{" "}
        </div>{" "}
      </div>{" "}
      {!tiketAktif ? (
        <div
          className={`rounded-2xl p-6 border text-center space-y-3 ${cardBg}`}
        >
          {" "}
          <Lock className="w-8 h-8 text-[#2F8F68] mx-auto" />{" "}
          <div className="text-sm font-bold">Belum Ada Karcis Aktif</div>{" "}
          <p className={`text-xs ${mutedText}`}>
            {" "}
            Belum ada karcis aktif. Gate-In tersedia di Remote Demo.{" "}
          </p>{" "}
        </div>
      ) : waitingGateInVerif ? (
        <div
          className={`rounded-2xl p-6 border border-[#263746]/14 text-center space-y-3 ${cardBg}`}
        >
          {" "}
          <Lock className="w-8 h-8 text-[#263746] mx-auto" />{" "}
          <div className="text-sm font-bold text-[#263746]">
            Navigasi Terkunci (Menunggu Verifikasi Pos)
          </div>{" "}
          <p className={`text-xs leading-relaxed ${mutedText}`}>
            {" "}
            Sensor ANPR gagal membaca plat nomor Anda. Akses navigasi, kode
            karcis, dan palang gerbang masih ditahan hingga petugas Admin
            memverifikasi kendaraan Anda.{" "}
          </p>{" "}
        </div>
      ) : (
        <div className={`rounded-2xl p-3.5 border space-y-3 ${cardBg}`}>
          {" "}
          {/* Info tujuan terpilih — menunggu user menekan tombol Mulai Rute Navigasi (Revisi #2) */}{" "}
          {arahkanZonaId && targetZona && !routeStarted && (
            <div className="p-3 rounded-xl bg-[#2F8F68]/15 border border-[#2F8F68]/45 text-xs space-y-1">
              {" "}
              <div className="font-bold text-[#2F8F68] flex items-center gap-1.5">
                {" "}
                <Compass className="w-3.5 h-3.5 shrink-0" />{" "}
                <span>
                  Tujuan Dipilih: {targetZona.nama_zona} (
                  {targetZona.nama_kawasan_lantai})
                </span>{" "}
              </div>{" "}
              <p className={`text-[11px] ${mutedText}`}>
                {" "}
                Tekan tombol <strong>Mulai Rute Navigasi</strong> di bawah saat
                siap memulai panduan animasi & suara.{" "}
              </p>{" "}
            </div>
          )}{" "}
          <HallwayMap2D
            zones={zonaList}
            vehicleType={tiketAktif.jenis_kendaraan}
            targetZoneId={arahkanZonaId}
            activeZoneId={tiketAktif.id_zona}
            floorOptions={floorOptions}
            activeFloor={lantaiAktif}
            onSelectFloor={onSelectFloor}
            routeStarted={routeStarted}
            navMode={navMode}
            onNavModeChange={onNavModeChange}
            dark={darkPhone}
            onSelectZone={onSelectZoneOnMap}
          />{" "}
          <button
            type="button"
            onClick={() => {
              const target = arahkanZonaId || rekomendasiZona?.id_zona;
              if (!target) return;
              const z = zonaList.find((item) => item.id_zona === target);
              if (z) {
                onSelectFloor(z.nama_kawasan_lantai);
                if (navMode !== "visual") {
                  speakRouteVoice(
                    `Menuju ${z.nama_zona} dekat ${z.area_dekat}. ${z.arah_find_my}`,
                  );
                }
              }
              onStartRoute(target);
              onNotify(
                "ok",
                `Rute animasi & panduan menuju ${z?.nama_zona || "zona"} berjalan.`,
              );
            }}
            className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {" "}
            <Play className="w-3.5 h-3.5" />{" "}
            <span>
              {routeStarted ? "Putar Ulang Rute" : "Mulai Rute Navigasi"}
            </span>{" "}
          </button>{" "}
          {/* Tombol Tap-In & Tap-Out Terpisah */}{" "}
          <div className="grid grid-cols-2 gap-2">
            {" "}
            <button
              type="button"
              onClick={() =>
                onTapIn(
                  tapInZonaId || arahkanZonaId || rekomendasiZona?.id_zona,
                )
              }
              disabled={loading || tiketAktif.status_parkir !== "Antre Masuk"}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${tiketAktif.status_parkir === "Antre Masuk" ? "bg-[#F7F5F0] text-[#263746]" : `${inputBg} opacity-50`}`}
            >
              {" "}
              <QrCode className="w-3.5 h-3.5" />{" "}
              <span>
                {" "}
                {tiketAktif.status_parkir === "Menunggu Verifikasi Pos"
                  ? "Tunggu Verif Pos"
                  : `Tap-In Zona (${tiketAktif.jumlah_tap}/2)`}{" "}
              </span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={onTapOut}
              disabled={loading || tiketAktif.status_parkir !== "Terparkir"}
              className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${tiketAktif.status_parkir === "Terparkir" ? "bg-[#2F8F68] text-[#263746]" : `${inputBg} opacity-50`}`}
            >
              {" "}
              <ArrowRight className="w-3.5 h-3.5" />{" "}
              <span>Tap-Out Zona ({tiketAktif.jumlah_tap}/2)</span>{" "}
            </button>{" "}
          </div>{" "}
          {/* Scan QR Zona / Karcis pakai kamera (tombol biasa di atas tetap jadi fallback) */}{" "}
          <div className="grid grid-cols-2 gap-2">
            {" "}
            <button
              type="button"
              onClick={onTapInCamera}
              disabled={loading || tiketAktif.status_parkir !== "Antre Masuk"}
              className={`min-h-[36px] rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 ${tiketAktif.status_parkir === "Antre Masuk" ? "border-[#263746]/14 bg-[#F7F5F0] text-[#263746]" : `${inputBg} opacity-50`}`}
            >
              {" "}
              <Camera className="w-3.5 h-3.5" />{" "}
              <span>Tap-In · Kamera</span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={onTapOutCamera}
              disabled={loading || tiketAktif.status_parkir !== "Terparkir"}
              className={`min-h-[36px] rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 ${tiketAktif.status_parkir === "Terparkir" ? "border-[#2F8F68]/50 bg-[#2F8F68]/15 text-[#2F8F68]" : `${inputBg} opacity-50`}`}
            >
              {" "}
              <Camera className="w-3.5 h-3.5" />{" "}
              <span>Tap-Out · Kamera</span>{" "}
            </button>{" "}
          </div>{" "}
        </div>
      )}{" "}
    </div>
  );
}
