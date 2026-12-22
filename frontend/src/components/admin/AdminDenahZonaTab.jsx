import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Camera,
  Check,
  MapPinned,
  Plus,
  Save,
  X,
} from "lucide-react";
import { HallwayMap2D, ZoneParkingCctvCard } from "../VisualWidgets.jsx";
function getZoneShortCode(namaZona, idx) {
  const m = String(namaZona || "").match(
    /(\d+[A-Za-z]+|[A-Za-z]+\d+|[A-Za-z]{1,3})$/,
  );
  if (m) return m[1].toUpperCase();
  return String(idx + 1);
}
export function AdminDenahZonaTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  darkAdmin,
  overview,
  tiketAktifAll = [],
  groupedFloors,
  selectedFloorAdmin,
  onSelectFloorAdmin,
  zonaVehicleFilter,
  onZonaVehicleFilterChange,
  selectedZonaId,
  onSelectZonaId,
  selectedZonaObj,
  showAddZona,
  onToggleAddZona,
  newZonaForm,
  onNewZonaFormChange,
  onAddZona,
  onRequestAdjustZona,
  onUpdateZonaInfo,
  onNavigateSection,
  loading,
}) {
  const [zonaInfoForm, setZonaInfoForm] = useState({
    nama_kawasan_lantai: "",
    area_dekat: "",
    arah_find_my: "",
  });
  const [infoSaved, setInfoSaved] = useState(false);
  const [cctvModalZona, setCctvModalZona] = useState(null);
  useEffect(() => {
    if (selectedZonaObj) {
      setZonaInfoForm({
        nama_kawasan_lantai: selectedZonaObj.nama_kawasan_lantai || "",
        area_dekat: selectedZonaObj.area_dekat || "",
        arah_find_my: selectedZonaObj.arah_find_my || "",
      });
      setInfoSaved(false);
    }
  }, [
    selectedZonaObj?.id_zona,
    selectedZonaObj?.nama_kawasan_lantai,
    selectedZonaObj?.area_dekat,
    selectedZonaObj?.arah_find_my,
  ]);
  async function handleSubmitZonaInfo(e) {
    e.preventDefault();
    if (!selectedZonaObj || !onUpdateZonaInfo) return;
    await onUpdateZonaInfo(selectedZonaObj, zonaInfoForm);
    setInfoSaved(true);
    setTimeout(() => setInfoSaved(false), 3000);
  }
  const floorZones = (overview?.zona || []).filter(
    (z) => !selectedFloorAdmin || z.nama_kawasan_lantai === selectedFloorAdmin,
  );
  const nextFloor = (() => {
    if (!groupedFloors || groupedFloors.length <= 1) return null;
    const idx = Math.max(0, groupedFloors.indexOf(selectedFloorAdmin));
    return groupedFloors[(idx + 1) % groupedFloors.length];
  })();
  return (
    <div className="space-y-4">
      {" "}
      <div className="flex flex-wrap items-end justify-between gap-3">
        {" "}
        <div>
          {" "}
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
            Manajemen Area
          </p>{" "}
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            Denah & Zona Parkir
          </h2>{" "}
          <p className={`text-xs mt-1 ${mutedText}`}>
            {" "}
            Pantau keterisian tiap zona, inspeksi CCTV zona, dan atur
            slot/patokan Find My.{" "}
          </p>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center gap-2">
          {" "}
          <div
            className={`flex items-center gap-1 p-1 rounded-xl border text-xs ${cardBg}`}
          >
            {" "}
            {["Semua", "Mobil", "Motor", "Sepeda"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onZonaVehicleFilterChange(f)}
                className={`px-2.5 py-1 rounded-lg font-semibold ${zonaVehicleFilter === f ? "bg-[#2F8F68] text-[#263746]" : mutedText}`}
              >
                {" "}
                {f}{" "}
              </button>
            ))}{" "}
          </div>{" "}
          <button
            type="button"
            onClick={onToggleAddZona}
            className="h-9 px-3.5 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-semibold flex items-center gap-1.5"
          >
            {" "}
            <Plus className="w-4 h-4" /> <span>Tambah Zona</span>{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
      {showAddZona && (
        <form
          onSubmit={onAddZona}
          className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-3 gap-3 ${cardBg}`}
        >
          {" "}
          <input
            required
            value={newZonaForm.lantai}
            onChange={(e) =>
              onNewZonaFormChange({ ...newZonaForm, lantai: e.target.value })
            }
            placeholder="Lantai / Kawasan"
            className={`h-10 px-3 rounded-lg border text-xs ${inputBg}`}
          />{" "}
          <input
            required
            value={newZonaForm.nama}
            onChange={(e) =>
              onNewZonaFormChange({ ...newZonaForm, nama: e.target.value })
            }
            placeholder="Nama Zona"
            className={`h-10 px-3 rounded-lg border text-xs ${inputBg}`}
          />{" "}
          <input
            required
            value={newZonaForm.dekat}
            onChange={(e) =>
              onNewZonaFormChange({ ...newZonaForm, dekat: e.target.value })
            }
            placeholder="Area Dekat"
            className={`h-10 px-3 rounded-lg border text-xs ${inputBg}`}
          />{" "}
          <input
            required
            value={newZonaForm.arah}
            onChange={(e) =>
              onNewZonaFormChange({ ...newZonaForm, arah: e.target.value })
            }
            placeholder="Panduan Arah Find My"
            className={`md:col-span-2 h-10 px-3 rounded-lg border text-xs ${inputBg}`}
          />{" "}
          <div className="flex items-center justify-between gap-2">
            {" "}
            <label className="flex items-center gap-1.5 text-xs font-semibold">
              {" "}
              <input
                type="checkbox"
                checked={newZonaForm.staff}
                onChange={(e) =>
                  onNewZonaFormChange({
                    ...newZonaForm,
                    staff: e.target.checked,
                  })
                }
              />{" "}
              <span>Khusus Staff</span>{" "}
            </label>{" "}
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#2F8F68] text-[#263746] text-xs font-semibold"
            >
              {" "}
              Simpan{" "}
            </button>{" "}
          </div>{" "}
        </form>
      )}{" "}
      {/* DENAH MAP PARKIRAN (INSPEKSI ADMIN + TOMBOL CCTV ZONA) */}{" "}
      <div className={`rounded-2xl border p-4 space-y-3.5 ${cardBg}`}>
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {" "}
          <div>
            {" "}
            <h3 className="font-display text-sm font-bold flex items-center gap-2 tracking-tight">
              {" "}
              <MapPinned className="w-4 h-4 text-[#2F8F68]" />{" "}
              <span>Denah Map Parkiran (Inspeksi Admin)</span>{" "}
            </h3>{" "}
            <p className={`text-xs ${mutedText}`}>
              {" "}
              Pilih lantai/kawasan untuk melihat peta denah zona, slot terisi,
              dan akses kamera CCTV tiap zona{" "}
            </p>{" "}
          </div>{" "}
          <div className="flex flex-wrap gap-1.5">
            {" "}
            {groupedFloors.map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => onSelectFloorAdmin(floor)}
                className={`h-8 px-3 rounded-xl border text-xs font-semibold transition-colors ${selectedFloorAdmin === floor ? "bg-[#2F8F68] text-[#263746] border-[#2F8F68]" : `${subCardBg} ${mutedText} hover:border-[#2F8F68]/50`}`}
              >
                {" "}
                {floor}{" "}
              </button>
            ))}{" "}
          </div>{" "}
        </div>{" "}
        {/* Panel Gelap Denah Area Parkir Terkoneksi */}{" "}
        <div className="rounded-2xl bg-[#F7F5F0] border border-[#263746] p-4 space-y-3.5 text-[#263746]">
          {" "}
          <div className="py-2 px-3 rounded-xl bg-[#F7F5F0] border border-[#263746]/10 text-center text-[11px] font-bold tracking-wider text-[#263746]/80">
            {" "}
            ▲ DENAH AREA PARKIR TERKONEKSI ▲{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {" "}
            {floorZones.map((z, idx) => {
              const sisaMbl = Math.max(0, z.kapasitas_mobil - z.terisi_mobil);
              const sisaMtr = Math.max(0, z.kapasitas_motor - z.terisi_motor);
              const sisaSpd = Math.max(0, z.kapasitas_sepeda - z.terisi_sepeda);
              const isSelected = selectedZonaId === z.id_zona;
              const shortCode = getZoneShortCode(z.nama_zona, idx);
              const statusBarColor =
                sisaMbl === 0
                  ? "bg-[#F7F5F0]"
                  : sisaMbl <= 5
                    ? "bg-[#2F8F68]"
                    : "bg-[#2F8F68]";
              return (
                <div
                  key={z.id_zona}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectZonaId(z.id_zona)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectZonaId(z.id_zona);
                    }
                  }}
                  className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors duration-200 ${isSelected ? "bg-[#263746] border-[#2F8F68] ring-1 ring-[#2F8F68]" : "bg-[#F7F5F0] border-[#263746]/10 hover:border-[#2F8F68]/60"}`}
                >
                  {" "}
                  <div className="flex items-center gap-3 min-w-0">
                    {" "}
                    <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] text-[#263746] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                      {" "}
                      {shortCode}{" "}
                    </div>{" "}
                    <div className="min-w-0 space-y-0.5">
                      {" "}
                      <div className="text-sm font-bold text-[#263746] truncate">
                        {z.nama_zona}
                      </div>{" "}
                      <div className="text-xs font-semibold text-[#2F8F68] truncate">
                        {z.area_dekat}
                      </div>{" "}
                      <div className="text-[11px] font-mono text-[#263746]/75 truncate">
                        {" "}
                        Sisa Mobil:{" "}
                        <strong className="text-[#263746]">
                          {sisaMbl}/{z.kapasitas_mobil}
                        </strong>{" "}
                        · Motor:{" "}
                        <strong className="text-[#263746]">{sisaMtr}</strong> ·
                        Sepeda:{" "}
                        <strong className="text-[#263746]">
                          {sisaSpd}
                        </strong>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {" "}
                    <span
                      className={`w-8 h-1.5 rounded-full ${statusBarColor}`}
                    />{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectZonaId(z.id_zona);
                        setCctvModalZona(z);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] hover:bg-[#263746] border border-[#263746]/15 text-[#263746] text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      {" "}
                      <Camera className="w-3.5 h-3.5 text-[#2F8F68]" />{" "}
                      <span>CCTV Zona</span>{" "}
                    </button>{" "}
                  </div>{" "}
                </div>
              );
            })}{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {" "}
            <button
              type="button"
              disabled={!nextFloor}
              onClick={() => nextFloor && onSelectFloorAdmin(nextFloor)}
              className="h-10 rounded-xl bg-[#2F8F68] hover:bg-[#2F8F68] disabled:opacity-50 text-[#263746] text-xs font-extrabold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
            >
              {" "}
              <ArrowLeftRight className="w-4 h-4" />{" "}
              <span>AKSES JALUR ANTAR LANTAI / KAWASAN</span>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={() => onNavigateSection?.("cctv")}
              className="h-10 rounded-xl bg-[#263746] hover:bg-[#F7F5F0] border border-[#2F8F68] text-[#263746] text-xs font-extrabold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
            >
              {" "}
              <Camera className="w-4 h-4 text-[#2F8F68]" />{" "}
              <span>GATE MASUK / KELUAR UTAMA (CCTV AKTIF)</span>{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Peta Jalur 2D & Panel Edit Slot + Patokan Zona */}{" "}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 items-start">
        {" "}
        <div className={`rounded-2xl border p-4 space-y-2 ${cardBg}`}>
          {" "}
          <div className="text-xs font-bold">
            Pratinjau Peta Jalur & Titik Pemberhentian Zona
          </div>{" "}
          <HallwayMap2D
            zones={overview?.zona || []}
            vehicleType={
              zonaVehicleFilter === "Semua" ? "Mobil" : zonaVehicleFilter
            }
            activeZoneId={selectedZonaId}
            onSelectZone={(z) => onSelectZonaId(z.id_zona)}
            floorOptions={groupedFloors}
            activeFloor={selectedFloorAdmin}
            onSelectFloor={onSelectFloorAdmin}
            dark={darkAdmin}
            compact
            hideVoiceControls
            hideRoutePath
          />{" "}
        </div>{" "}
        <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <span className="font-display text-sm font-bold">
              Detail & Edit Slot Zona
            </span>{" "}
            {selectedZonaObj && (
              <button
                type="button"
                onClick={() => onSelectZonaId(null)}
                className={`text-xs ${mutedText} hover:underline`}
              >
                {" "}
                Tutup{" "}
              </button>
            )}{" "}
          </div>{" "}
          {!selectedZonaObj ? (
            <div
              className={`p-4 rounded-xl border text-xs text-center space-y-1.5 ${subCardBg} ${mutedText}`}
            >
              {" "}
              <MapPinned className="w-6 h-6 mx-auto text-[#2F8F68]" />{" "}
              <div className="font-semibold">Belum ada zona dipilih</div>{" "}
              <p>
                Klik salah satu kartu zona pada denah di atas untuk mengedit
                slot terisi atau patokan Find My.
              </p>{" "}
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {" "}
              <div className={`p-3 rounded-xl border space-y-1 ${subCardBg}`}>
                {" "}
                <div className="flex items-center justify-between gap-2">
                  {" "}
                  <span className="font-bold text-sm">
                    {selectedZonaObj.nama_zona}
                  </span>{" "}
                  <button
                    type="button"
                    onClick={() => setCctvModalZona(selectedZonaObj)}
                    className="px-2 py-1 rounded-lg bg-[#263746] text-[#263746] text-[10px] font-semibold inline-flex items-center gap-1"
                  >
                    {" "}
                    <Camera className="w-3 h-3 text-[#2F8F68]" />{" "}
                    <span>Lihat CCTV</span>{" "}
                  </button>{" "}
                </div>{" "}
                <div className="text-[#2F8F68] font-semibold">
                  {" "}
                  {selectedZonaObj.nama_kawasan_lantai} · Dekat{" "}
                  {selectedZonaObj.area_dekat}{" "}
                </div>{" "}
                <div className={`text-[11px] leading-relaxed ${mutedText}`}>
                  {" "}
                  {selectedZonaObj.arah_find_my}{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {["mobil", "motor", "sepeda"].map((type) => {
                  const terisiKey = `terisi_${type}`;
                  const kapKey = `kapasitas_${type}`;
                  const sisa = Math.max(
                    0,
                    selectedZonaObj[kapKey] - selectedZonaObj[terisiKey],
                  );
                  return (
                    <div
                      key={type}
                      className={`p-2.5 rounded-xl border flex items-center justify-between font-mono ${subCardBg}`}
                    >
                      {" "}
                      <div>
                        {" "}
                        <div className="font-sans font-bold capitalize text-xs">
                          {type}
                        </div>{" "}
                        <div className={`text-[11px] ${mutedText}`}>
                          {" "}
                          Terisi {selectedZonaObj[terisiKey]}/
                          {selectedZonaObj[kapKey]} (Sisa {sisa}){" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1.5">
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            onRequestAdjustZona(
                              selectedZonaObj,
                              terisiKey,
                              selectedZonaObj[terisiKey] - 1,
                            )
                          }
                          className={`w-7 h-7 rounded-lg border font-bold ${cardBg}`}
                        >
                          {" "}
                          -{" "}
                        </button>{" "}
                        <button
                          type="button"
                          onClick={() =>
                            onRequestAdjustZona(
                              selectedZonaObj,
                              terisiKey,
                              selectedZonaObj[terisiKey] + 1,
                            )
                          }
                          className={`w-7 h-7 rounded-lg border font-bold ${cardBg}`}
                        >
                          {" "}
                          +{" "}
                        </button>{" "}
                      </div>{" "}
                    </div>
                  );
                })}{" "}
              </div>{" "}
              {/* Edit Patokan Area Dekat & Panduan Find My */}{" "}
              <form
                onSubmit={handleSubmitZonaInfo}
                className={`p-3 rounded-xl border space-y-2.5 ${subCardBg}`}
              >
                {" "}
                <div className="flex items-center justify-between gap-2">
                  {" "}
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#2F8F68]">
                    {" "}
                    Edit Patokan Area Dekat & Find My{" "}
                  </div>{" "}
                  {infoSaved && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2F8F68]">
                      {" "}
                      <Check className="w-3 h-3" /> Tersimpan{" "}
                    </span>
                  )}{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <label
                    className={`block text-[10px] font-semibold ${mutedText}`}
                  >
                    Lantai / Kawasan
                  </label>{" "}
                  <input
                    required
                    value={zonaInfoForm.nama_kawasan_lantai}
                    onChange={(e) => {
                      setInfoSaved(false);
                      setZonaInfoForm({
                        ...zonaInfoForm,
                        nama_kawasan_lantai: e.target.value,
                      });
                    }}
                    className={`w-full h-8 px-2.5 rounded-lg border text-xs ${inputBg}`}
                  />{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <label
                    className={`block text-[10px] font-semibold ${mutedText}`}
                  >
                    Dekat Area / Tenant
                  </label>{" "}
                  <input
                    required
                    value={zonaInfoForm.area_dekat}
                    onChange={(e) => {
                      setInfoSaved(false);
                      setZonaInfoForm({
                        ...zonaInfoForm,
                        area_dekat: e.target.value,
                      });
                    }}
                    placeholder="Contoh: Zara, Uniqlo, Pintu Timur"
                    className={`w-full h-8 px-2.5 rounded-lg border text-xs font-semibold ${inputBg}`}
                  />{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <label
                    className={`block text-[10px] font-semibold ${mutedText}`}
                  >
                    Panduan Arah Find My
                  </label>{" "}
                  <textarea
                    required
                    rows={2}
                    value={zonaInfoForm.arah_find_my}
                    onChange={(e) => {
                      setInfoSaved(false);
                      setZonaInfoForm({
                        ...zonaInfoForm,
                        arah_find_my: e.target.value,
                      });
                    }}
                    className={`w-full p-2 rounded-lg border text-[11px] leading-relaxed ${inputBg}`}
                  />{" "}
                </div>{" "}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-8 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  {" "}
                  <Save className="w-3.5 h-3.5" />{" "}
                  <span>Simpan Patokan Lokasi</span>{" "}
                </button>{" "}
              </form>{" "}
            </div>
          )}{" "}
        </div>{" "}
      </div>{" "}
      {/* MODAL INSPEKSI CCTV ZONA */}{" "}
      {cctvModalZona && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <div
            className={`w-full max-w-xl rounded-2xl border p-5 space-y-4 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center justify-between gap-2">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <Camera className="w-4 h-4 text-[#2F8F68]" />{" "}
                <h3 className="font-display text-base font-bold tracking-tight">
                  {" "}
                  CCTV Area Zona — {cctvModalZona.nama_zona}{" "}
                </h3>{" "}
              </div>{" "}
              <button type="button" onClick={() => setCctvModalZona(null)}>
                {" "}
                <X className="w-4 h-4" />{" "}
              </button>{" "}
            </div>{" "}
            <ZoneParkingCctvCard
              zona={
                overview?.zona?.find(
                  (z) => z.id_zona === cctvModalZona.id_zona,
                ) || cctvModalZona
              }
              vehicleFilter={zonaVehicleFilter}
              parkedTickets={tiketAktifAll.filter(
                (t) =>
                  t.id_zona === cctvModalZona.id_zona &&
                  t.status_parkir === "Terparkir",
              )}
            />{" "}
            <div className="flex justify-end">
              {" "}
              <button
                type="button"
                onClick={() => setCctvModalZona(null)}
                className="h-9 px-4 rounded-xl bg-[#263746] text-[#263746] text-xs font-bold"
              >
                {" "}
                Tutup Kamera Zona{" "}
              </button>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}{" "}
    </div>
  );
}
