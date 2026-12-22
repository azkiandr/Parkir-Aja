import { CreditCard, MapPin, ShieldCheck, UserCheck } from 'lucide-react';

export function UserGreetingBanner({
  hasUserSession,
  session,
  tiketAktif,
  lokasiList = [],
  darkPhone,
}) {
  const lokasiTiket = tiketAktif
    ? lokasiList.find((l) => l.id_lokasi === tiketAktif.id_lokasi)?.nama_lokasi
    : null;

  // 1. Mode Guest (belum login & belum Gate-In)
  if (!hasUserSession) {
    return (
      <div
        className={`rounded-xl px-3.5 py-2.5 border text-xs space-y-0.5 ${
          darkPhone
            ? 'bg-amber-500/10 border-amber-500/35 text-amber-200'
            : 'bg-amber-50 border-amber-300 text-amber-900'
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Halo! Anda sedang dalam Mode Guest</span>
        </div>
        <div className="text-[11px] opacity-90">
          Mode Lihat Ketersediaan aktif · Buka Menu Awal untuk Gate-In, Kartu E-Money, atau Login Akun.
        </div>
      </div>
    );
  }

  // 2. Pengunjung Akun Terdaftar / Member
  if (session?.role === 'pengguna' && session.pengguna) {
    const u = session.pengguna;
    const isMember = u.status_akun && u.status_akun !== 'Biasa';
    return (
      <div
        className={`rounded-xl px-3.5 py-2.5 border text-xs space-y-0.5 ${
          darkPhone
            ? 'bg-[#2F8F68]/15 border-[#2F8F68]/45 text-[#F7F5F0]'
            : 'bg-[#DCEFE5] border-[#2F8F68]/40 text-[#263746]'
        }`}
      >
        <div className="font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 truncate">
            <UserCheck className="w-3.5 h-3.5 text-[#2F8F68] shrink-0" />
            <span className="truncate">Halo, {u.nama_lengkap}! Selamat datang</span>
          </span>
          <span className="px-1.5 py-0.5 rounded bg-[#2F8F68] text-white text-[10px] font-bold shrink-0">
            {isMember ? `Member -${u.diskon_persen}%` : `Akun -${u.diskon_persen}%`}
          </span>
        </div>
        <div className="text-[11px] opacity-85">
          {tiketAktif
            ? `Sudah Gate-In di ${lokasiTiket || 'Lokasi'} · Tiket ${tiketAktif.kode_tiket} (${tiketAktif.status_parkir})`
            : 'Mau parkir di mana hari ini? Pilih lokasi di bawah lalu tekan Ambil Karcis Gate-In.'}
        </div>
      </div>
    );
  }

  // 3. Staff / Dosen
  if (session?.role === 'staff' && session.staff) {
    const st = session.staff;
    return (
      <div
        className={`rounded-xl px-3.5 py-2.5 border text-xs space-y-0.5 ${
          darkPhone
            ? 'bg-[#D9A928]/15 border-[#D9A928]/45 text-[#F7F5F0]'
            : 'bg-amber-50 border-[#D9A928]/50 text-[#263746]'
        }`}
      >
        <div className="font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D9A928] shrink-0" />
          <span className="truncate">
            Halo, {st.nama_pemilik} ({st.jabatan_pemilik})!
          </span>
        </div>
        <div className="text-[11px] opacity-85">
          {tiketAktif
            ? `Aktif di ${lokasiTiket || 'Lokasi'} · Tiket ${tiketAktif.kode_tiket} (${tiketAktif.status_parkir})`
            : 'Mode Staff/Dosen aktif — akses zona khusus staff tersedia saat Gate-In.'}
        </div>
      </div>
    );
  }

  // 4. Sesi Tiket Tamu / Kartu E-Money / Flazz
  const isEmoney = Boolean(session?.viaEmoney || tiketAktif?.uid_money);
  return (
    <div
      className={`rounded-xl px-3.5 py-2.5 border text-xs space-y-0.5 ${
        darkPhone
          ? 'bg-sky-500/15 border-sky-400/40 text-[#F7F5F0]'
          : 'bg-sky-50 border-sky-300 text-[#263746]'
      }`}
    >
      <div className="font-bold flex items-center gap-1.5">
        <CreditCard className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="truncate">
          Halo, Pengunjung {isEmoney ? `Kartu ${tiketAktif?.uid_money || session?.uid_money}` : 'Tiket Tamu'}!
        </span>
      </div>
      <div className="text-[11px] opacity-85">
        {tiketAktif
          ? `Anda sudah Gate-In (${tiketAktif.kode_tiket}) di ${lokasiTiket || 'Lokasi'} · Status: ${tiketAktif.status_parkir}`
          : 'Sesi karcis aktif. Pantau zona kosong atau buka tab Karcis Saya.'}
      </div>
    </div>
  );
}
