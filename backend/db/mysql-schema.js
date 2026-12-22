import { datetime, int, mysqlTable, tinyint, varchar } from 'drizzle-orm/mysql-core';

// Skema MySQL (XAMPP / MySQL Workbench) yang selaras persis dengan database PROJECT
export const users = mysqlTable('users', {
  id: int('id').autoincrement().primaryKey(),
  uid: varchar('uid', { length: 128 }).notNull().unique(),
  email: varchar('email', { length: 150 }).notNull(),
  displayName: varchar('display_name', { length: 100 }),
  role: varchar('role', { length: 30 }).notNull().default('pengguna'),
  createdAt: datetime('created_at', { mode: 'string' }),
});

export const lokasiParkir = mysqlTable('lokasi_parkir', {
  id_lokasi: int('id_lokasi').autoincrement().primaryKey(),
  kategori_lokasi: varchar('kategori_lokasi', { length: 30 }).notNull(),
  nama_lokasi: varchar('nama_lokasi', { length: 100 }).notNull(),
  alamat_lokasi: varchar('alamat_lokasi', { length: 150 }).notNull(),
  tarif_mobil: int('tarif_mobil').notNull().default(0),
  tarif_motor: int('tarif_motor').notNull().default(0),
  tarif_sepeda: int('tarif_sepeda').notNull().default(0),
  username_admin: varchar('username_admin', { length: 30 }).notNull().unique(),
  pin_admin: varchar('pin_admin', { length: 20 }).notNull(),
  tarif_mobil_staff: int('tarif_mobil_staff').notNull().default(0),
  tarif_motor_staff: int('tarif_motor_staff').notNull().default(0),
  tarif_sepeda_staff: int('tarif_sepeda_staff').notNull().default(0),
});

export const zonaParkir = mysqlTable('zona_parkir', {
  id_zona: int('id_zona').autoincrement().primaryKey(),
  id_lokasi: int('id_lokasi').notNull(),
  nama_kawasan_lantai: varchar('nama_kawasan_lantai', { length: 60 }).notNull(),
  nama_zona: varchar('nama_zona', { length: 50 }).notNull(),
  area_dekat: varchar('area_dekat', { length: 100 }).notNull(),
  arah_find_my: varchar('arah_find_my', { length: 255 }).notNull(),
  khusus_staff: tinyint('khusus_staff').notNull().default(0),
  kapasitas_mobil: int('kapasitas_mobil').notNull().default(0),
  terisi_mobil: int('terisi_mobil').notNull().default(0),
  kapasitas_motor: int('kapasitas_motor').notNull().default(0),
  terisi_motor: int('terisi_motor').notNull().default(0),
  kapasitas_sepeda: int('kapasitas_sepeda').notNull().default(0),
  terisi_sepeda: int('terisi_sepeda').notNull().default(0),
});

export const akunStaff = mysqlTable('akun_staff', {
  id_staff: int('id_staff').autoincrement().primaryKey(),
  id_lokasi: int('id_lokasi').notNull(),
  username_staff: varchar('username_staff', { length: 30 }).notNull().unique(),
  pin_staff: varchar('pin_staff', { length: 20 }).notNull(),
  nama_pemilik: varchar('nama_pemilik', { length: 100 }).notNull(),
  jabatan_pemilik: varchar('jabatan_pemilik', { length: 50 }).notNull(),
});

export const akunPengguna = mysqlTable('akun_pengguna', {
  id_pengguna: int('id_pengguna').autoincrement().primaryKey(),
  firebase_uid: varchar('firebase_uid', { length: 128 }).unique(),
  username_pengguna: varchar('username_pengguna', { length: 30 }).notNull().unique(),
  pin_pengguna: varchar('pin_pengguna', { length: 20 }).notNull(),
  nama_lengkap: varchar('nama_lengkap', { length: 100 }).notNull(),
  no_hp: varchar('no_hp', { length: 20 }).notNull(),
  plat_nomor_kendaraan: varchar('plat_nomor_kendaraan', { length: 20 }).notNull().unique(),
  uid_money: varchar('uid_money', { length: 50 }).notNull(),
  status_akun: varchar('status_akun', { length: 30 }).notNull().default('Biasa'),
  id_lokasi_langganan: int('id_lokasi_langganan'),
  diskon_persen: int('diskon_persen').notNull().default(10),
  berlaku_sampai: varchar('berlaku_sampai', { length: 20 }),
});

export const paketMember = mysqlTable('paket_member', {
  id_paket: int('id_paket').autoincrement().primaryKey(),
  id_lokasi: int('id_lokasi').notNull(),
  nama_paket: varchar('nama_paket', { length: 50 }).notNull(),
  durasi_hari: int('durasi_hari').notNull(),
  harga_paket: int('harga_paket').notNull(),
  diskon_persen: int('diskon_persen').notNull().default(50),
});

export const transaksiMember = mysqlTable('transaksi_member', {
  id_transaksi_member: int('id_transaksi_member').autoincrement().primaryKey(),
  id_pengguna: int('id_pengguna').notNull(),
  id_paket: int('id_paket').notNull(),
  id_lokasi: int('id_lokasi').notNull(),
  metode_bayar: varchar('metode_bayar', { length: 30 }).notNull(),
  total_bayar: int('total_bayar').notNull(),
  tanggal_transaksi: datetime('tanggal_transaksi', { mode: 'string' }).notNull(),
  berlaku_mulai: varchar('berlaku_mulai', { length: 20 }).notNull(),
  berlaku_hingga: varchar('berlaku_hingga', { length: 20 }).notNull(),
});

export const tiketParkir = mysqlTable('tiket_parkir', {
  id_tiket: int('id_tiket').autoincrement().primaryKey(),
  kode_tiket: varchar('kode_tiket', { length: 20 }).notNull().unique(),
  id_pengguna: int('id_pengguna'),
  id_staff: int('id_staff'),
  uid_money: varchar('uid_money', { length: 50 }),
  id_lokasi: int('id_lokasi').notNull(),
  id_zona: int('id_zona'),
  catatan_posisi_by_user: varchar('catatan_posisi_by_user', { length: 150 }),
  jenis_kendaraan: varchar('jenis_kendaraan', { length: 20 }).notNull(),
  plat_nomor: varchar('plat_nomor', { length: 20 }),
  peran_pengunjung: varchar('peran_pengunjung', { length: 20 }).notNull().default('Umum'),
  kategori_pengunjung: varchar('kategori_pengunjung', { length: 20 }).notNull().default('Umum'),
  jumlah_tap: int('jumlah_tap').notNull().default(0),
  id_sementara: varchar('id_sementara', { length: 30 }),
  pin_sementara: varchar('pin_sementara', { length: 20 }),
  sudah_scan_pos: tinyint('sudah_scan_pos').notNull().default(0),
  peringatan_gatein: varchar('peringatan_gatein', { length: 100 }),
  waktu_masuk_gatein: datetime('waktu_masuk_gatein', { mode: 'string' }).notNull(),
  waktu_keluar_gateout: datetime('waktu_keluar_gateout', { mode: 'string' }),
  status_parkir: varchar('status_parkir', { length: 30 }).notNull().default('Antre Masuk'),
  tipe_keluar: varchar('tipe_keluar', { length: 40 }).notNull().default('Normal'),
  metode_bayar: varchar('metode_bayar', { length: 30 }).notNull().default('-'),
  total_bayar: int('total_bayar').notNull().default(0),
  uang_diterima: int('uang_diterima').notNull().default(0),
  uang_kembalian: int('uang_kembalian').notNull().default(0),
  catatan_darurat: varchar('catatan_darurat', { length: 150 }),
});

export const laporanPengunjung = mysqlTable('laporan_pengunjung', {
  id_laporan: int('id_laporan').autoincrement().primaryKey(),
  id_lokasi: int('id_lokasi').notNull(),
  id_zona: int('id_zona'),
  kode_tiket: varchar('kode_tiket', { length: 20 }),
  jenis_kendaraan: varchar('jenis_kendaraan', { length: 20 }).notNull(),
  plat_nomor: varchar('plat_nomor', { length: 20 }),
  jenis_kendala: varchar('jenis_kendala', { length: 80 }).notNull(),
  isi_laporan: varchar('isi_laporan', { length: 255 }).notNull(),
  balasan_petugas: varchar('balasan_petugas', { length: 255 }),
  status_laporan: varchar('status_laporan', { length: 20 }).notNull().default('Menunggu'),
  waktu_lapor: datetime('waktu_lapor', { mode: 'string' }).notNull(),
});

export const logAktivitas = mysqlTable('log_aktivitas', {
  id_log: int('id_log').autoincrement().primaryKey(),
  id_lokasi: int('id_lokasi').notNull(),
  kategori_log: varchar('kategori_log', { length: 30 }).notNull(),
  pesan_log: varchar('pesan_log', { length: 255 }).notNull(),
  waktu_log: datetime('waktu_log', { mode: 'string' }).notNull(),
});
