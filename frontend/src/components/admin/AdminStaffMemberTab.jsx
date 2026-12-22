import { useState } from "react";
import { Edit3, Plus, X } from "lucide-react";
import { formatRupiah, formatWaktu } from "../../api.js";
export function AdminStaffMemberTab({
  cardBg,
  subCardBg,
  inputBg,
  mutedText,
  overview,
  loading = false,
  staffForm,
  onStaffFormChange,
  onAddStaff,
  memberForm,
  onMemberFormChange,
  onAddPengguna,
  onUpgradePengguna,
  onEditPengguna,
}) {
  const [showAddMember, setShowAddMember] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [editMemberForm, setEditMemberForm] = useState({
    nama_lengkap: "",
    no_hp: "",
    plat_nomor_kendaraan: "",
    uid_money: "",
    status_akun: "Biasa",
    pin_pengguna: "",
  });
  const paketList = overview?.paket || [];
  const paketBulanan = paketList.find((p) => /bulan/i.test(p.nama_paket));
  const paketTahunan = paketList.find((p) => /tahun/i.test(p.nama_paket));
  function openEditMemberModal(u) {
    setEditingMember(u);
    setEditMemberForm({
      nama_lengkap: u.nama_lengkap || "",
      no_hp: u.no_hp || "",
      plat_nomor_kendaraan: u.plat_nomor_kendaraan || "",
      uid_money: u.uid_money || "",
      status_akun: u.status_akun || "Biasa",
      pin_pengguna: "",
    });
  }
  async function handleSaveEditMember(e) {
    e.preventDefault();
    if (!editingMember || !onEditPengguna) return;
    const ok = await onEditPengguna(editingMember.id_pengguna, editMemberForm);
    if (ok) {
      setEditingMember(null);
    }
  }
  return (
    <div className="space-y-5 max-w-6xl">
      {" "}
      <div>
        {" "}
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
          Pengguna & Akses
        </p>{" "}
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          Staff & Member
        </h2>{" "}
        <p className={`text-xs mt-1 ${mutedText}`}>
          Kelola akun member/pengunjung, upgrade paket, dan akun staff/dosen
          lokasi.
        </p>{" "}
      </div>{" "}
      {/* KARTU UTAMA: AKUN PENGUNJUNG & MEMBERSHIP E-MONEY */}{" "}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {" "}
        <div className="px-5 py-4 border-b border-black/10 dark:border-[#263746]/10 flex flex-wrap items-center justify-between gap-3">
          {" "}
          <div>
            {" "}
            <h3 className="font-display text-base font-bold tracking-tight">
              {" "}
              Akun Pengunjung & Membership E-Money{" "}
            </h3>{" "}
            <p className={`text-xs ${mutedText}`}>
              {" "}
              Kelola akun terdaftar, upgrade paket Member Bulanan/Tahunan, atau
              edit data kendaraan & UID E-Money.{" "}
            </p>{" "}
          </div>{" "}
          <button
            type="button"
            onClick={() => setShowAddMember(!showAddMember)}
            className="h-9 px-4 rounded-xl bg-[#263746] hover:bg-[#263746] text-[#263746] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            {" "}
            <Plus className="w-4 h-4" />{" "}
            <span>{showAddMember ? "Tutup Form" : "+ Daftar Member"}</span>{" "}
          </button>{" "}
        </div>{" "}
        {/* Form Tambah Member (muncul saat tombol + Daftar Member diklik) */}{" "}
        {showAddMember && (
          <form
            onSubmit={async (e) => {
              const ok = await onAddPengguna(e);
              if (ok) setShowAddMember(false);
            }}
            className={`p-4 border-b border-black/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 ${subCardBg}`}
          >
            {" "}
            <input
              required
              value={memberForm.nama}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, nama: e.target.value })
              }
              placeholder="Nama Lengkap"
              className={`h-9 px-3 rounded-xl border text-xs ${inputBg}`}
            />{" "}
            <input
              required
              value={memberForm.username}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, username: e.target.value })
              }
              placeholder="Username"
              className={`h-9 px-3 rounded-xl border text-xs ${inputBg}`}
            />{" "}
            <input
              required
              value={memberForm.pin}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, pin: e.target.value })
              }
              placeholder="PIN (4-6 angka)"
              className={`h-9 px-3 rounded-xl border text-xs font-mono ${inputBg}`}
            />{" "}
            <input
              required
              value={memberForm.plat}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, plat: e.target.value })
              }
              placeholder="Plat Nomor (unik, cth: D 1234 AB)"
              className={`h-9 px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`}
            />{" "}
            <input
              value={memberForm.noHp || ""}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, noHp: e.target.value })
              }
              placeholder="No. HP (cth: 0812...)"
              className={`h-9 px-3 rounded-xl border text-xs ${inputBg}`}
            />{" "}
            <input
              value={memberForm.uidMoney || ""}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, uidMoney: e.target.value })
              }
              placeholder="UID E-Money (opsional)"
              className={`h-9 px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`}
            />{" "}
            <select
              value={memberForm.status}
              onChange={(e) =>
                onMemberFormChange({ ...memberForm, status: e.target.value })
              }
              className={`h-9 px-3 rounded-xl border text-xs ${inputBg}`}
            >
              {" "}
              <option value="Biasa">Biasa (Diskon 10%)</option>{" "}
              <option value="Member Bulanan">
                Member Bulanan (Diskon 50%)
              </option>{" "}
              <option value="Member Tahunan">
                Member Tahunan (Diskon 50%)
              </option>{" "}
            </select>{" "}
            <button
              type="submit"
              disabled={loading}
              className="h-9 px-4 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold"
            >
              {" "}
              Simpan Member Baru{" "}
            </button>{" "}
          </form>
        )}{" "}
        {/* Tabel Daftar Member */}{" "}
        <div className="overflow-x-auto">
          {" "}
          <table className="w-full text-left text-xs">
            {" "}
            <thead
              className={`border-b border-black/10 text-[11px] uppercase tracking-wider ${subCardBg} ${mutedText}`}
            >
              {" "}
              <tr>
                {" "}
                <th className="py-3 px-4 font-semibold">NAMA</th>{" "}
                <th className="py-3 px-4 font-semibold">PLAT & HP</th>{" "}
                <th className="py-3 px-4 font-semibold">UID E-MONEY</th>{" "}
                <th className="py-3 px-4 font-semibold">STATUS</th>{" "}
                <th className="py-3 px-4 font-semibold">DISKON</th>{" "}
                <th className="py-3 px-4 text-right font-semibold">
                  UPGRADE
                </th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="divide-y divide-black/10">
              {" "}
              {!overview?.pengguna?.length ? (
                <tr>
                  {" "}
                  <td colSpan={6} className={`py-8 text-center ${mutedText}`}>
                    {" "}
                    Belum ada akun pengunjung / member terdaftar.{" "}
                  </td>{" "}
                </tr>
              ) : (
                overview.pengguna.map((u) => {
                  const isBulanan = u.status_akun === "Member Bulanan";
                  const isTahunan = u.status_akun === "Member Tahunan";
                  return (
                    <tr key={u.id_pengguna} className="hover:bg-[#2F8F68]/5">
                      {" "}
                      <td className="py-3.5 px-4">
                        {" "}
                        <div className="font-bold text-sm">
                          {u.nama_lengkap}
                        </div>{" "}
                        <div className={`text-[11px] font-mono ${mutedText}`}>
                          @{u.username_pengguna}
                        </div>{" "}
                      </td>{" "}
                      <td className="py-3.5 px-4 font-mono">
                        {" "}
                        {u.plat_nomor_kendaraan || "-"} · {u.no_hp || "-"}{" "}
                      </td>{" "}
                      <td className="py-3.5 px-4 font-mono font-semibold">
                        {u.uid_money || "-"}
                      </td>{" "}
                      <td className="py-3.5 px-4">
                        {" "}
                        <div className="font-semibold">
                          {u.status_akun}
                        </div>{" "}
                        {u.berlaku_sampai && (
                          <div className={`text-[10px] font-mono ${mutedText}`}>
                            {" "}
                            s.d. {u.berlaku_sampai}{" "}
                          </div>
                        )}{" "}
                      </td>{" "}
                      <td className="py-3.5 px-4 font-mono font-bold text-[#2F8F68]">
                        {" "}
                        {u.diskon_persen}%{" "}
                      </td>{" "}
                      <td className="py-3.5 px-4">
                        {" "}
                        <div className="flex items-center justify-end gap-1.5">
                          {" "}
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                              onUpgradePengguna?.(u, "Member Bulanan")
                            }
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${isBulanan ? "bg-[#263746] text-[#263746] ring-2 ring-[#2F8F68]" : "bg-[#263746] hover:bg-[#263746] text-[#263746]"}`}
                          >
                            {" "}
                            Bulanan{" "}
                          </button>{" "}
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() =>
                              onUpgradePengguna?.(u, "Member Tahunan")
                            }
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${isTahunan ? "bg-[#2F8F68] text-[#263746] ring-2 ring-[#2F8F68]" : "bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746]"}`}
                          >
                            {" "}
                            Tahunan{" "}
                          </button>{" "}
                          <button
                            type="button"
                            onClick={() => openEditMemberModal(u)}
                            title="Edit Data Member"
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 ${subCardBg}`}
                          >
                            {" "}
                            <Edit3 className="w-3 h-3" /> <span>Edit</span>{" "}
                          </button>{" "}
                        </div>{" "}
                      </td>{" "}
                    </tr>
                  );
                })
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
        {/* Dua Kartu Paket Ringkas di Bagian Bawah */}{" "}
        <div className="p-4 border-t border-black/10 grid grid-cols-1 md:grid-cols-2 gap-3">
          {" "}
          <div
            className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${subCardBg}`}
          >
            {" "}
            <div>
              {" "}
              <div className="font-display text-sm font-bold">
                {" "}
                {paketBulanan?.nama_paket || "Member Bulanan"}{" "}
              </div>{" "}
              <div className={`text-xs mt-0.5 ${mutedText}`}>
                {" "}
                {paketBulanan?.durasi_hari || 30} Hari · Diskon{" "}
                {paketBulanan?.diskon_persen || 50}%{" "}
              </div>{" "}
            </div>{" "}
            <div className="font-mono text-lg font-bold text-[#2F8F68]">
              {" "}
              {formatRupiah(paketBulanan?.harga_paket ?? 150000)}{" "}
            </div>{" "}
          </div>{" "}
          <div
            className={`rounded-xl border p-4 flex items-center justify-between gap-3 ${subCardBg}`}
          >
            {" "}
            <div>
              {" "}
              <div className="font-display text-sm font-bold">
                {" "}
                {paketTahunan?.nama_paket || "Member Tahunan"}{" "}
              </div>{" "}
              <div className={`text-xs mt-0.5 ${mutedText}`}>
                {" "}
                {paketTahunan?.durasi_hari || 365} Hari · Diskon{" "}
                {paketTahunan?.diskon_persen || 50}%{" "}
              </div>{" "}
            </div>{" "}
            <div className="font-mono text-lg font-bold text-[#2F8F68]">
              {" "}
              {formatRupiah(paketTahunan?.harga_paket ?? 1500000)}{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* BARIS BAWAH: STAFF/DOSEN & RIWAYAT PEMBELIAN PAKET */}{" "}
      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4 items-start">
        {" "}
        <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
          {" "}
          <h2 className="font-display text-sm font-bold tracking-tight">
            Daftar Akun Staff / Dosen
          </h2>{" "}
          <form onSubmit={onAddStaff} className="grid grid-cols-2 gap-1.5">
            {" "}
            <input
              required
              value={staffForm.username}
              onChange={(e) =>
                onStaffFormChange({ ...staffForm, username: e.target.value })
              }
              placeholder="Username Staff"
              className={`h-8 px-2.5 rounded-lg border text-xs ${inputBg}`}
            />{" "}
            <input
              required
              value={staffForm.pin}
              onChange={(e) =>
                onStaffFormChange({ ...staffForm, pin: e.target.value })
              }
              placeholder="PIN"
              className={`h-8 px-2.5 rounded-lg border text-xs font-mono ${inputBg}`}
            />{" "}
            <input
              required
              value={staffForm.nama}
              onChange={(e) =>
                onStaffFormChange({ ...staffForm, nama: e.target.value })
              }
              placeholder="Nama Pemilik"
              className={`h-8 px-2.5 rounded-lg border text-xs ${inputBg}`}
            />{" "}
            <input
              required
              value={staffForm.jabatan}
              onChange={(e) =>
                onStaffFormChange({ ...staffForm, jabatan: e.target.value })
              }
              placeholder="Jabatan"
              className={`h-8 px-2.5 rounded-lg border text-xs ${inputBg}`}
            />{" "}
            <button
              type="submit"
              className="col-span-2 h-8 rounded-lg bg-[#2F8F68] text-[#263746] text-xs font-semibold"
            >
              {" "}
              Tambah Akun Staff{" "}
            </button>{" "}
          </form>{" "}
          <div className="space-y-1.5 max-h-60 overflow-y-auto">
            {" "}
            {overview?.staff.map((s) => (
              <div
                key={s.id_staff}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${subCardBg}`}
              >
                {" "}
                <div>
                  {" "}
                  <div className="font-bold">{s.nama_pemilik}</div>{" "}
                  <div className={`text-[11px] ${mutedText}`}>
                    {s.jabatan_pemilik}
                  </div>{" "}
                </div>{" "}
                <span className="font-mono font-semibold text-[#2F8F68]">
                  @{s.username_staff}
                </span>{" "}
              </div>
            ))}{" "}
          </div>{" "}
        </div>{" "}
        {/* Tabel Riwayat Transaksi Pembelian Paket Member */}{" "}
        <div className={`rounded-2xl border overflow-x-auto ${cardBg}`}>
          {" "}
          <div className="px-4 py-3 border-b border-black/10 flex items-center justify-between gap-2">
            {" "}
            <h3 className="font-display text-sm font-bold tracking-tight">
              {" "}
              Riwayat Pembelian & Upgrade Member (
              {overview?.transaksiMember?.length || 0}){" "}
            </h3>{" "}
            <span className={`text-[11px] ${mutedText}`}>
              Tercatat otomatis
            </span>{" "}
          </div>{" "}
          <table className="w-full text-left text-xs">
            {" "}
            <thead className={`border-b border-black/10 ${subCardBg}`}>
              {" "}
              <tr>
                {" "}
                <th className="py-2.5 px-3">NO</th>{" "}
                <th className="py-2.5 px-3">Pengguna</th>{" "}
                <th className="py-2.5 px-3">Paket</th>{" "}
                <th className="py-2.5 px-3">Masa Berlaku</th>{" "}
                <th className="py-2.5 px-3">Metode & Tanggal</th>{" "}
                <th className="py-2.5 px-3 text-right">Nominal</th>{" "}
              </tr>{" "}
            </thead>{" "}
            <tbody className="divide-y divide-black/10">
              {" "}
              {!overview?.transaksiMember?.length ? (
                <tr>
                  {" "}
                  <td colSpan={6} className={`py-6 text-center ${mutedText}`}>
                    {" "}
                    Belum ada transaksi pembelian paket member di lokasi
                    ini.{" "}
                  </td>{" "}
                </tr>
              ) : (
                overview.transaksiMember.map((trx, i) => (
                  <tr
                    key={trx.id_transaksi_member}
                    className="hover:bg-[#2F8F68]/5"
                  >
                    {" "}
                    <td className="py-2.5 px-3 font-mono font-bold">
                      {i + 1}
                    </td>{" "}
                    <td className="py-2.5 px-3">
                      {" "}
                      <span className="font-bold">
                        {trx.nama_pengguna}
                      </span>{" "}
                      <span className={`font-mono ${mutedText}`}>
                        (@{trx.username_pengguna})
                      </span>{" "}
                    </td>{" "}
                    <td className="py-2.5 px-3 font-semibold text-[#2F8F68]">
                      {trx.nama_paket}
                    </td>{" "}
                    <td className="py-2.5 px-3 font-mono">
                      {" "}
                      {trx.berlaku_mulai} → {trx.berlaku_hingga}{" "}
                    </td>{" "}
                    <td className={`py-2.5 px-3 ${mutedText}`}>
                      {" "}
                      {trx.metode_bayar} ·{" "}
                      <span className="font-mono">
                        {formatWaktu(trx.tanggal_transaksi)}
                      </span>{" "}
                    </td>{" "}
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[#2F8F68]">
                      {" "}
                      {formatRupiah(trx.total_bayar)}{" "}
                    </td>{" "}
                  </tr>
                ))
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </div>{" "}
      </div>{" "}
      {/* MODAL EDIT DATA MEMBER */}{" "}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0]/65 flex items-center justify-center p-4">
          {" "}
          <form
            onSubmit={handleSaveEditMember}
            className={`w-full max-w-md rounded-2xl border p-5 space-y-3.5 ${cardBg}`}
          >
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <h3 className="font-display text-base font-bold tracking-tight">
                  Edit Akun & Membership
                </h3>{" "}
                <div className={`text-[11px] font-mono ${mutedText}`}>
                  {" "}
                  @{editingMember.username_pengguna}{" "}
                </div>{" "}
              </div>{" "}
              <button type="button" onClick={() => setEditingMember(null)}>
                {" "}
                <X className="w-4 h-4" />{" "}
              </button>{" "}
            </div>{" "}
            <div className="space-y-2.5 text-xs">
              {" "}
              <label className="block space-y-1">
                {" "}
                <span className={mutedText}>Nama Lengkap</span>{" "}
                <input
                  required
                  value={editMemberForm.nama_lengkap}
                  onChange={(e) =>
                    setEditMemberForm({
                      ...editMemberForm,
                      nama_lengkap: e.target.value,
                    })
                  }
                  className={`w-full h-9 px-3 rounded-xl border ${inputBg}`}
                />{" "}
              </label>{" "}
              <div className="grid grid-cols-2 gap-2">
                {" "}
                <label className="block space-y-1">
                  {" "}
                  <span className={mutedText}>Plat Nomor</span>{" "}
                  <input
                    required
                    value={editMemberForm.plat_nomor_kendaraan}
                    onChange={(e) =>
                      setEditMemberForm({
                        ...editMemberForm,
                        plat_nomor_kendaraan: e.target.value,
                      })
                    }
                    className={`w-full h-9 px-3 rounded-xl border font-mono uppercase ${inputBg}`}
                  />{" "}
                </label>{" "}
                <label className="block space-y-1">
                  {" "}
                  <span className={mutedText}>No. HP</span>{" "}
                  <input
                    value={editMemberForm.no_hp}
                    onChange={(e) =>
                      setEditMemberForm({
                        ...editMemberForm,
                        no_hp: e.target.value,
                      })
                    }
                    className={`w-full h-9 px-3 rounded-xl border ${inputBg}`}
                  />{" "}
                </label>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-2">
                {" "}
                <label className="block space-y-1">
                  {" "}
                  <span className={mutedText}>UID E-Money</span>{" "}
                  <input
                    value={editMemberForm.uid_money}
                    onChange={(e) =>
                      setEditMemberForm({
                        ...editMemberForm,
                        uid_money: e.target.value,
                      })
                    }
                    className={`w-full h-9 px-3 rounded-xl border font-mono uppercase ${inputBg}`}
                  />{" "}
                </label>{" "}
                <label className="block space-y-1">
                  {" "}
                  <span className={mutedText}>Status Membership</span>{" "}
                  <select
                    value={editMemberForm.status_akun}
                    onChange={(e) =>
                      setEditMemberForm({
                        ...editMemberForm,
                        status_akun: e.target.value,
                      })
                    }
                    className={`w-full h-9 px-2.5 rounded-xl border ${inputBg}`}
                  >
                    {" "}
                    <option value="Biasa">Biasa (10%)</option>{" "}
                    <option value="Member Bulanan">Member Bulanan (50%)</option>{" "}
                    <option value="Member Tahunan">
                      Member Tahunan (50%)
                    </option>{" "}
                  </select>{" "}
                </label>{" "}
              </div>{" "}
              <label className="block space-y-1">
                {" "}
                <span className={mutedText}>
                  PIN Baru (kosongkan jika tidak diubah)
                </span>{" "}
                <input
                  value={editMemberForm.pin_pengguna}
                  onChange={(e) =>
                    setEditMemberForm({
                      ...editMemberForm,
                      pin_pengguna: e.target.value,
                    })
                  }
                  placeholder="Kosongkan untuk tetap memakai PIN lama"
                  className={`w-full h-9 px-3 rounded-xl border font-mono ${inputBg}`}
                />{" "}
              </label>{" "}
            </div>{" "}
            <div className="flex justify-end gap-2 pt-1">
              {" "}
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className={`h-9 px-4 rounded-xl border text-xs font-semibold ${subCardBg}`}
              >
                {" "}
                Batal{" "}
              </button>{" "}
              <button
                type="submit"
                disabled={loading}
                className="h-9 px-4 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold"
              >
                {" "}
                Simpan Perubahan{" "}
              </button>{" "}
            </div>{" "}
          </form>{" "}
        </div>
      )}{" "}
    </div>
  );
}
