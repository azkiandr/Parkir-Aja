import { db, formatDbTimestamp, IS_MYSQL, schema } from './index.js';

const {
  akunPengguna,
  akunStaff,
  laporanPengunjung,
  logAktivitas,
  lokasiParkir,
  paketMember,
  tiketParkir,
  transaksiMember,
  zonaParkir,
} = schema;

function hoursAgoStr(hours) {
  return formatDbTimestamp(new Date(Date.now() - hours * 3600 * 1000));
}

function minutesAgoStr(minutes) {
  return formatDbTimestamp(new Date(Date.now() - minutes * 60 * 1000));
}

export async function insertInitialSeedData() {
  const nowStr = formatDbTimestamp(new Date());

  // 1. Lokasi Parkir
  await db.insert(lokasiParkir).values([
    {
      kategori_lokasi: 'Mall',
      nama_lokasi: 'Mall Paris Van Java (PVJ)',
      alamat_lokasi: 'Jl. Sukajadi No.131-139, Bandung',
      tarif_mobil: 5000,
      tarif_motor: 3000,
      tarif_sepeda: 1000,
      username_admin: 'pvj',
      pin_admin: '1111',
      tarif_mobil_staff: 3000,
      tarif_motor_staff: 2000,
      tarif_sepeda_staff: 0,
    },
    {
      kategori_lokasi: 'Kampus',
      nama_lokasi: 'Kampus ITB Ganesha',
      alamat_lokasi: 'Jl. Ganesa No.10, Bandung',
      tarif_mobil: 3000,
      tarif_motor: 2000,
      tarif_sepeda: 1000,
      username_admin: 'itb',
      pin_admin: '2222',
      tarif_mobil_staff: 0,
      tarif_motor_staff: 0,
      tarif_sepeda_staff: 0,
    },
  ]);

  const insertedLokasi = await db.select().from(lokasiParkir);
  const pvjId = insertedLokasi.find((l) => l.username_admin === 'pvj').id_lokasi;
  const itbId = insertedLokasi.find((l) => l.username_admin === 'itb').id_lokasi;

  // 2. Zona Parkir (Pada MySQL mulai 0 karena trigger INSERT tiket_parkir otomatis +1 saat #PA-2027 masuk)
  const initialPvjZ1AMobil = IS_MYSQL ? 0 : 1;

  await db.insert(zonaParkir).values([
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1A', area_dekat: 'Zara', arah_find_my: 'Keluar area Zara menuju pintu akses parkir Lantai 1 (Resort Level) ke Zona 1A.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: initialPvjZ1AMobil, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1B', area_dekat: 'H&M', arah_find_my: 'Dari depan H&M keluar ke jalur taman Resort Level menuju Zona 1B.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1C', area_dekat: 'Nike', arah_find_my: 'Dari toko Nike menuju koridor tengah Resort Level ke Zona 1C.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1D', area_dekat: 'Uniqlo', arah_find_my: 'Keluar pintu samping Uniqlo mengarah ke blok Zona 1D Lantai 1.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1E', area_dekat: 'Gyu-Kaku', arah_find_my: 'Dari Gyu-Kaku jalan ke sisi kanan koridor Lantai 1 menuju Zona 1E.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 1 (RL)', nama_zona: 'Zona 1F', area_dekat: 'Pepper Lunch', arah_find_my: 'Dari Pepper Lunch lurus ke pintu akses Lantai 1 menuju Zona 1F.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2A', area_dekat: 'CGV Cinemas', arah_find_my: 'Keluar lobi CGV Cinemas menuju lift parkir Lantai 2 (Sky Level) ke Zona 2A.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2B', area_dekat: 'Funtopia', arah_find_my: 'Dari area Funtopia jalan ke sisi timur Sky Level menuju Zona 2B.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2C', area_dekat: 'PVJ Carnival', arah_find_my: 'Dari PVJ Carnival ikuti papan arah parkir Lantai 2 menuju Zona 2C.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2D', area_dekat: 'Celebrity Fitness', arah_find_my: 'Keluar dari Celebrity Fitness ambil pintu parkir Sky Level Barat ke Zona 2D.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2E', area_dekat: 'Gardenice Ice Skating Indoor', arah_find_my: 'Dari Gardenice Ice Skating ikuti koridor Sky Level ke Zona 2E.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Lantai 2 (SL)', nama_zona: 'Zona 2F', area_dekat: 'Lactasari', arah_find_my: 'Dari taman Lactasari menuju jalur parkir Lantai 2 Zona 2F.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-A', area_dekat: 'Gramedia', arah_find_my: 'Dari Gramedia (Glamour Level) ikuti eskalator ke Basement 1 Zona B1-A.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-B', area_dekat: 'Miniso Land', arah_find_my: 'Dari Miniso Land menuju pintu parkir Glamour Level ke Zona B1-B.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-C', area_dekat: 'Guardian', arah_find_my: 'Dari Guardian ambil jalur kiri lobi menuju Basement 1 Zona B1-C.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-D', area_dekat: 'Skechers', arah_find_my: 'Dari toko Skechers turun ke pintu akses parkir Basement 1 Zona B1-D.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-E', area_dekat: "Levi's", arah_find_my: "Dari toko Levi's menuju lift Glamour Level ke Basement 1 Zona B1-E.", khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 1 (GL)', nama_zona: 'Zona B1-F', area_dekat: 'Kidz Station', arah_find_my: 'Dari Kidz Station ke lorong parkir Basement 1 Zona B1-F.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-A', area_dekat: 'ATM Centre', arah_find_my: 'Dari ATM Centre Concourse Level keluar pintu parkir Basement 2 Zona B2-A.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-B', area_dekat: 'Optic Melawai', arah_find_my: 'Dari Optic Melawai lurus menuju area parkir Basement 2 Zona B2-B.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-C', area_dekat: 'Kidzoona', arah_find_my: 'Dari Kidzoona ikuti lorong Concourse ke Basement 2 Zona B2-C.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-D', area_dekat: 'Timezone', arah_find_my: 'Keluar area Timezone ke sisi barat parkiran Basement 2 Zona B2-D.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-E', area_dekat: 'AEON', arah_find_my: 'Dari kasir AEON dorong troli ke pintu parkir Basement 2 Zona B2-E.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: pvjId, nama_kawasan_lantai: 'Basement 2 (CL)', nama_zona: 'Zona B2-F', area_dekat: 'Solaria', arah_find_my: 'Dari Solaria menuju pintu parkir timur Basement 2 Zona B2-F.', khusus_staff: 0, kapasitas_mobil: 20, terisi_mobil: 0, kapasitas_motor: 20, terisi_motor: 0, kapasitas_sepeda: 20, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Sabuga & FSRD ITB', nama_zona: 'Parkiran Umum 1', area_dekat: 'Sabuga, Gedung CADL(FSRD)', arah_find_my: 'Dari area Sabuga ikuti jalur keluar sisi utara ke Parkiran Umum 1.', khusus_staff: 0, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Gerbang Utama & FTSL / SAPPK ITB', nama_zona: 'Parkiran Umum 2', area_dekat: 'Masjid Salman, Gedung Teknik Sipil (FTSL)', arah_find_my: 'Dari pelataran Masjid Salman menuju area parkir Umum 2.', khusus_staff: 0, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Perpustakaan Pusat & SBM ITB', nama_zona: 'Parkiran Umum 3', area_dekat: 'Perpustakaan Pusat, Gedung Labtek XIX (SBM)', arah_find_my: 'Keluar Perpustakaan Pusat belok ke koridor parkir Umum 3.', khusus_staff: 0, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Labtek Kembar (STEI, FTI & FMIPA) ITB', nama_zona: 'Parkiran Umum 4', area_dekat: 'Gedung Labtek V, VI, VII, VIII', arah_find_my: 'Dari gedung Labtek jalan ke pelataran Umum 4.', khusus_staff: 0, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Gedung Riset ITB', nama_zona: 'Parkiran Staff & Dosen 1', area_dekat: 'Gedung Fakultas & Riset Khusus', arah_find_my: 'Khusus Staff/Dosen: keluar Gedung Riset Khusus langsung ke Parkiran Staff 1.', khusus_staff: 1, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
    { id_lokasi: itbId, nama_kawasan_lantai: 'Kawasan Rektorat & Campus Center ITB', nama_zona: 'Parkiran Staff & Dosen 2', area_dekat: 'Gedung Rektorat, Dekanat, Aula', arah_find_my: 'Khusus Staff/Dosen: dari Rektorat ke sisi barat Parkiran Staff 2.', khusus_staff: 1, kapasitas_mobil: 50, terisi_mobil: 0, kapasitas_motor: 100, terisi_motor: 0, kapasitas_sepeda: 30, terisi_sepeda: 0 },
  ]);

  const insertedZona = await db.select().from(zonaParkir);
  const z = (name) => insertedZona.find((item) => item.nama_zona === name).id_zona;

  // 3. Akun Staff / Dosen
  await db.insert(akunStaff).values([
    { id_lokasi: pvjId, username_staff: 'staffpvj01', pin_staff: '1234', nama_pemilik: 'Azkia Nadira', jabatan_pemilik: 'Manager PVJ' },
    { id_lokasi: itbId, username_staff: 'dosen01', pin_staff: '1234', nama_pemilik: 'Dr. Budi Santoso', jabatan_pemilik: 'Dosen ITB' },
  ]);
  const insertedStaff = await db.select().from(akunStaff);
  const staffPvjId = insertedStaff.find((s) => s.username_staff === 'staffpvj01').id_staff;
  const staffItbId = insertedStaff.find((s) => s.username_staff === 'dosen01').id_staff;

  // 4. Akun Pengguna & Membership
  await db.insert(akunPengguna).values([
    { username_pengguna: 'user_biasa', pin_pengguna: '1234', nama_lengkap: 'Rina Melati', no_hp: '081234567890', plat_nomor_kendaraan: 'D 1111 RRR', uid_money: 'EMONEY-001', status_akun: 'Biasa', id_lokasi_langganan: null, diskon_persen: 10, berlaku_sampai: null },
    { username_pengguna: 'member_pvj', pin_pengguna: '1234', nama_lengkap: 'Andi Pratama', no_hp: '081298765432', plat_nomor_kendaraan: 'D 2222 AAA', uid_money: 'EMONEY-002', status_akun: 'Member Bulanan', id_lokasi_langganan: pvjId, diskon_persen: 50, berlaku_sampai: '2026-12-31' },
    { username_pengguna: 'member_itb', pin_pengguna: '1234', nama_lengkap: 'Siti Rahma', no_hp: '081355556666', plat_nomor_kendaraan: 'D 3333 SSS', uid_money: 'EMONEY-003', status_akun: 'Member Tahunan', id_lokasi_langganan: itbId, diskon_persen: 50, berlaku_sampai: '2027-11-23' },
  ]);
  const insertedUsers = await db.select().from(akunPengguna);
  const memberPvjId = insertedUsers.find((u) => u.username_pengguna === 'member_pvj').id_pengguna;
  const memberItbId = insertedUsers.find((u) => u.username_pengguna === 'member_itb').id_pengguna;

  // 5. Paket Member
  await db.insert(paketMember).values([
    { id_lokasi: pvjId, nama_paket: 'Member Bulanan', durasi_hari: 30, harga_paket: 150000, diskon_persen: 50 },
    { id_lokasi: pvjId, nama_paket: 'Member Tahunan', durasi_hari: 365, harga_paket: 1500000, diskon_persen: 50 },
    { id_lokasi: itbId, nama_paket: 'Member Bulanan', durasi_hari: 30, harga_paket: 100000, diskon_persen: 50 },
    { id_lokasi: itbId, nama_paket: 'Member Tahunan', durasi_hari: 365, harga_paket: 1000000, diskon_persen: 50 },
  ]);
  const insertedPaket = await db.select().from(paketMember);
  const paketPvjBulanan = insertedPaket.find((p) => p.id_lokasi === pvjId && p.nama_paket === 'Member Bulanan').id_paket;
  const paketItbTahunan = insertedPaket.find((p) => p.id_lokasi === itbId && p.nama_paket === 'Member Tahunan').id_paket;

  // 6. Transaksi Pembelian Member
  await db.insert(transaksiMember).values([
    {
      id_pengguna: memberPvjId,
      id_paket: paketPvjBulanan,
      id_lokasi: pvjId,
      metode_bayar: 'QRIS',
      total_bayar: 150000,
      tanggal_transaksi: nowStr,
      berlaku_mulai: '2026-12-01',
      berlaku_hingga: '2026-12-31',
    },
    {
      id_pengguna: memberItbId,
      id_paket: paketItbTahunan,
      id_lokasi: itbId,
      metode_bayar: 'Transfer Bank',
      total_bayar: 1000000,
      tanggal_transaksi: nowStr,
      berlaku_mulai: '2026-11-23',
      berlaku_hingga: '2027-11-23',
    },
  ]);

  // 7. Tiket Parkir: 3 Tiket Aktif (demo1, demo2, demo3) + 4 Tiket Lunas Hari Ini + 10 Tiket Lunas Kemarin
  await db.insert(tiketParkir).values([
    // 1. Baru Gate In -> Antre Masuk (demo1 / 1234)
    {
      kode_tiket: '#PA-2026',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: null,
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'B 2234 BYD',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 0,
      id_sementara: 'demo1',
      pin_sementara: '1234',
      sudah_scan_pos: 0,
      peringatan_gatein: null,
      waktu_masuk_gatein: nowStr,
      waktu_keluar_gateout: null,
      status_parkir: 'Antre Masuk',
      tipe_keluar: 'Normal',
      metode_bayar: '-',
      total_bayar: 0,
      uang_diterima: 0,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    // 2. Sudah Tap In Zona 1A -> Terparkir (demo2 / 1234)
    {
      kode_tiket: '#PA-2027',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1A'),
      catatan_posisi_by_user: 'Dekat pintu masuk Zara Resort Level',
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 4421 XYZ',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 1,
      id_sementara: 'demo2',
      pin_sementara: '1234',
      sudah_scan_pos: 0,
      peringatan_gatein: null,
      waktu_masuk_gatein: nowStr,
      waktu_keluar_gateout: null,
      status_parkir: 'Terparkir',
      tipe_keluar: 'Normal',
      metode_bayar: '-',
      total_bayar: 0,
      uang_diterima: 0,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    // 3. Sudah Tap Out Zona 1A -> Antre Keluar (demo3 / 1234)
    {
      kode_tiket: '#PA-2028',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1A'),
      catatan_posisi_by_user: 'Menuju Pos Keluar dari Zona 1A',
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 7711 QRS',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: 'demo3',
      pin_sementara: '1234',
      sudah_scan_pos: 0,
      peringatan_gatein: null,
      waktu_masuk_gatein: minutesAgoStr(30),
      waktu_keluar_gateout: null,
      status_parkir: 'Antre Keluar',
      tipe_keluar: 'Normal',
      metode_bayar: '-',
      total_bayar: 0,
      uang_diterima: 0,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    // Tiket Selesai Hari Ini (PVJ & ITB)
    {
      kode_tiket: '#PA-8812',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1A'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 9912 AA',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(2),
      waktu_keluar_gateout: nowStr,
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'QRIS',
      total_bayar: 10000,
      uang_diterima: 10000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8813',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona B2-A'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 7721 BC',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(3),
      waktu_keluar_gateout: nowStr,
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'Kartu Kredit',
      total_bayar: 15000,
      uang_diterima: 15000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8814',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1C'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Motor',
      plat_nomor: 'D 3310 BB',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(2),
      waktu_keluar_gateout: nowStr,
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'DANA',
      total_bayar: 6000,
      uang_diterima: 6000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8815',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 3'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 4511 XY',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(2),
      waktu_keluar_gateout: nowStr,
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'QRIS',
      total_bayar: 6000,
      uang_diterima: 6000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    // Riwayat Tiket Parkir PVJ (Kemarin)
    {
      kode_tiket: '#PA-8801',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1A'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 9912 AA',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(26),
      waktu_keluar_gateout: hoursAgoStr(24),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'QRIS',
      total_bayar: 10000,
      uang_diterima: 10000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8802',
      id_pengguna: memberPvjId,
      id_staff: null,
      uid_money: 'EMONEY-002',
      id_lokasi: pvjId,
      id_zona: z('Zona 1C'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 2222 AAA',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Member',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(28),
      waktu_keluar_gateout: hoursAgoStr(25),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'OVO',
      total_bayar: 7500,
      uang_diterima: 7500,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8803',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1B'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Motor',
      plat_nomor: 'D 3310 BB',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(29),
      waktu_keluar_gateout: hoursAgoStr(27),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'DANA',
      total_bayar: 6000,
      uang_diterima: 6000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8804',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1E'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Sepeda',
      plat_nomor: null,
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(30),
      waktu_keluar_gateout: hoursAgoStr(28),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'GoPay',
      total_bayar: 2000,
      uang_diterima: 2000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-8805',
      id_pengguna: null,
      id_staff: staffPvjId,
      uid_money: null,
      id_lokasi: pvjId,
      id_zona: z('Zona 1F'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 7721 BC',
      peran_pengunjung: 'Staff',
      kategori_pengunjung: 'Staff',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(31),
      waktu_keluar_gateout: hoursAgoStr(28),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'Tunai Pos',
      total_bayar: 9000,
      uang_diterima: 10000,
      uang_kembalian: 1000,
      catatan_darurat: null,
    },
    // Riwayat Tiket Parkir ITB (Kemarin)
    {
      kode_tiket: '#PA-9901',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 1'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 4511 XY',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(26),
      waktu_keluar_gateout: hoursAgoStr(24),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'QRIS',
      total_bayar: 6000,
      uang_diterima: 6000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-9902',
      id_pengguna: memberItbId,
      id_staff: null,
      uid_money: 'EMONEY-003',
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 3'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Motor',
      plat_nomor: 'D 3333 SSS',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Member',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(28),
      waktu_keluar_gateout: hoursAgoStr(26),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'GoPay',
      total_bayar: 2000,
      uang_diterima: 2000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-9903',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 2'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Sepeda',
      plat_nomor: null,
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(30),
      waktu_keluar_gateout: hoursAgoStr(28),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'DANA',
      total_bayar: 2000,
      uang_diterima: 2000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-9904',
      id_pengguna: null,
      id_staff: staffItbId,
      uid_money: null,
      id_lokasi: itbId,
      id_zona: z('Parkiran Staff & Dosen 1'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 1945 ITB',
      peran_pengunjung: 'Staff',
      kategori_pengunjung: 'Staff',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(32),
      waktu_keluar_gateout: hoursAgoStr(29),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'QRIS',
      total_bayar: 0,
      uang_diterima: 0,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
    {
      kode_tiket: '#PA-9905',
      id_pengguna: null,
      id_staff: null,
      uid_money: null,
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 4'),
      catatan_posisi_by_user: null,
      jenis_kendaraan: 'Motor',
      plat_nomor: 'D 8102 ITB',
      peran_pengunjung: 'Umum',
      kategori_pengunjung: 'Umum',
      jumlah_tap: 2,
      id_sementara: null,
      pin_sementara: null,
      sudah_scan_pos: 1,
      peringatan_gatein: null,
      waktu_masuk_gatein: hoursAgoStr(35),
      waktu_keluar_gateout: hoursAgoStr(33),
      status_parkir: 'Lunas',
      tipe_keluar: 'Normal',
      metode_bayar: 'OVO',
      total_bayar: 4000,
      uang_diterima: 4000,
      uang_kembalian: 0,
      catatan_darurat: null,
    },
  ]);

  // 8. Laporan Pengunjung
  await db.insert(laporanPengunjung).values([
    {
      id_lokasi: pvjId,
      id_zona: null,
      kode_tiket: '#PA-2027',
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 4421 XYZ',
      jenis_kendala: 'Kendala Mesin Pemindai',
      isi_laporan: 'Tiang Zona 1A agak redup.',
      balasan_petugas: null,
      status_laporan: 'Menunggu',
      waktu_lapor: nowStr,
    },
    {
      id_lokasi: itbId,
      id_zona: z('Parkiran Umum 1'),
      kode_tiket: '#PA-8815',
      jenis_kendaraan: 'Mobil',
      plat_nomor: 'D 4511 XY',
      jenis_kendala: 'Slot Penuh Padahal Kosong',
      isi_laporan: 'Area Sabuga ada 1 mobil keluar.',
      balasan_petugas: null,
      status_laporan: 'Menunggu',
      waktu_lapor: nowStr,
    },
  ]);

  // 9. Log Aktivitas Sistem (20 log lengkap)
  await db.insert(logAktivitas).values([
    { id_lokasi: pvjId, kategori_log: 'GATE-IN', pesan_log: 'Tiket #PA-2026 (Mobil B 2234 BYD · Umum) masuk melalui Gate Utama.', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'GATE-IN', pesan_log: 'Tiket #PA-2027 (Mobil D 4421 XYZ · Umum) masuk melalui Gate Utama.', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'TAP-IN', pesan_log: 'Tiket #PA-2027 (Mobil D 4421 XYZ) melakukan Tap In di Zona 1A (Zara).', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'GATE-IN', pesan_log: 'Tiket #PA-2028 (Mobil D 7711 QRS · Umum) masuk melalui Gate Utama.', waktu_log: minutesAgoStr(30) },
    { id_lokasi: pvjId, kategori_log: 'TAP-IN', pesan_log: 'Tiket #PA-2028 (Mobil D 7711 QRS) melakukan Tap In di Zona 1A (Zara).', waktu_log: minutesAgoStr(25) },
    { id_lokasi: pvjId, kategori_log: 'TAP-OUT', pesan_log: 'Tiket #PA-2028 (Mobil D 7711 QRS) melakukan Tap Out keluar Zona 1A menuju Pos Keluar.', waktu_log: minutesAgoStr(5) },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8812 (Mobil D 9912 AA · Umum) lunas via QRIS sebesar Rp 10.000.', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8813 (Mobil D 7721 BC · Umum) lunas via Kartu Kredit sebesar Rp 15.000.', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8814 (Motor D 3310 BB · Umum) lunas via DANA sebesar Rp 6.000.', waktu_log: nowStr },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8801 (Mobil D 9912 AA · Umum) lunas via QRIS sebesar Rp 10.000.', waktu_log: hoursAgoStr(24) },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8802 (Mobil D 2222 AAA · Member) lunas via OVO sebesar Rp 7.500.', waktu_log: hoursAgoStr(25) },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8803 (Motor D 3310 BB · Umum) lunas via DANA sebesar Rp 6.000.', waktu_log: hoursAgoStr(27) },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8804 (Sepeda · Umum) lunas via GoPay sebesar Rp 2.000.', waktu_log: hoursAgoStr(28) },
    { id_lokasi: pvjId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8805 (Mobil D 7721 BC · Staff) lunas via Tunai Pos sebesar Rp 9.000.', waktu_log: hoursAgoStr(28) },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-8815 (Mobil D 4511 XY · Umum) lunas via QRIS sebesar Rp 6.000.', waktu_log: nowStr },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-9901 (Mobil D 4511 XY · Umum) lunas via QRIS sebesar Rp 6.000.', waktu_log: hoursAgoStr(24) },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-9902 (Motor D 3333 SSS · Member) lunas via GoPay sebesar Rp 2.000.', waktu_log: hoursAgoStr(26) },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-9903 (Sepeda · Umum) lunas via DANA sebesar Rp 2.000.', waktu_log: hoursAgoStr(28) },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-9904 (Mobil D 1945 ITB · Staff) selesai via QRIS (Tarif Khusus Staff Rp 0).', waktu_log: hoursAgoStr(29) },
    { id_lokasi: itbId, kategori_log: 'BAYAR', pesan_log: 'Tiket #PA-9905 (Motor D 8102 ITB · Umum) lunas via OVO sebesar Rp 4.000.', waktu_log: hoursAgoStr(33) },
  ]);
}

let seedPromise = null;

export async function ensureSeeded() {
  if (globalThis._parkirAjaSeeded) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const existing = await db.select({ id_lokasi: lokasiParkir.id_lokasi }).from(lokasiParkir).limit(1);
        if (existing.length === 0) {
          await insertInitialSeedData();
        }
        globalThis._parkirAjaSeeded = true;
      } catch (error) {
        console.error('Database seed failed:', error);
        throw new Error('Gagal menyiapkan data awal database.', { cause: error });
      } finally {
        seedPromise = null;
      }
    })();
  }
  return seedPromise;
}

export async function resetDbData() {
  try {
    await db.delete(logAktivitas);
    await db.delete(laporanPengunjung);
    await db.delete(tiketParkir);
    await db.delete(transaksiMember);
    await db.delete(paketMember);
    await db.delete(akunPengguna);
    await db.delete(akunStaff);
    await db.delete(zonaParkir);
    await db.delete(lokasiParkir);
    await insertInitialSeedData();
    globalThis._parkirAjaSeeded = true;
  } catch (error) {
    console.error('Database reset failed:', error);
    throw new Error('Gagal mereset database.', { cause: error });
  }
}

export async function addLog(idLokasi, kategoriLog, pesanLog) {
  try {
    await db.insert(logAktivitas).values({
      id_lokasi: idLokasi,
      kategori_log: kategoriLog,
      pesan_log: pesanLog,
      waktu_log: formatDbTimestamp(new Date()),
    });
  } catch (error) {
    console.error('Failed to add log:', error);
  }
}
