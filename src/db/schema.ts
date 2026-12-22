import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Tabel users wajib untuk sinkronisasi autentikasi internal
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('pengguna'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 1. Lokasi Parkir & Akun Admin Lokasi
export const lokasiParkir = pgTable('lokasi_parkir', {
  id_lokasi: serial('id_lokasi').primaryKey(),
  kategori_lokasi: text('kategori_lokasi').notNull(),
  nama_lokasi: text('nama_lokasi').notNull(),
  alamat_lokasi: text('alamat_lokasi').notNull(),
  tarif_mobil: integer('tarif_mobil').notNull().default(0),
  tarif_motor: integer('tarif_motor').notNull().default(0),
  tarif_sepeda: integer('tarif_sepeda').notNull().default(0),
  username_admin: text('username_admin').notNull().unique(),
  pin_admin: text('pin_admin').notNull(),
  tarif_mobil_staff: integer('tarif_mobil_staff').notNull().default(0),
  tarif_motor_staff: integer('tarif_motor_staff').notNull().default(0),
  tarif_sepeda_staff: integer('tarif_sepeda_staff').notNull().default(0),
});

// 2. Zona Parkir per Lokasi
export const zonaParkir = pgTable('zona_parkir', {
  id_zona: serial('id_zona').primaryKey(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  nama_kawasan_lantai: text('nama_kawasan_lantai').notNull(),
  nama_zona: text('nama_zona').notNull(),
  area_dekat: text('area_dekat').notNull(),
  arah_find_my: text('arah_find_my').notNull(),
  khusus_staff: integer('khusus_staff').notNull().default(0),
  kapasitas_mobil: integer('kapasitas_mobil').notNull().default(0),
  terisi_mobil: integer('terisi_mobil').notNull().default(0),
  kapasitas_motor: integer('kapasitas_motor').notNull().default(0),
  terisi_motor: integer('terisi_motor').notNull().default(0),
  kapasitas_sepeda: integer('kapasitas_sepeda').notNull().default(0),
  terisi_sepeda: integer('terisi_sepeda').notNull().default(0),
});

// 3. Akun ID Tetap (Staff / Dosen)
export const akunStaff = pgTable('akun_staff', {
  id_staff: serial('id_staff').primaryKey(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  username_staff: text('username_staff').notNull().unique(),
  pin_staff: text('pin_staff').notNull(),
  nama_pemilik: text('nama_pemilik').notNull(),
  jabatan_pemilik: text('jabatan_pemilik').notNull(),
});

// 4. Akun Pengunjung & Member
export const akunPengguna = pgTable('akun_pengguna', {
  id_pengguna: serial('id_pengguna').primaryKey(),
  firebase_uid: text('firebase_uid').unique(),
  username_pengguna: text('username_pengguna').notNull().unique(),
  pin_pengguna: text('pin_pengguna').notNull(),
  nama_lengkap: text('nama_lengkap').notNull(),
  no_hp: text('no_hp').notNull(),
  plat_nomor_kendaraan: text('plat_nomor_kendaraan').notNull().unique(),
  uid_money: text('uid_money').notNull(),
  status_akun: text('status_akun').notNull().default('Biasa'),
  id_lokasi_langganan: integer('id_lokasi_langganan').references(() => lokasiParkir.id_lokasi),
  diskon_persen: integer('diskon_persen').notNull().default(10),
  berlaku_sampai: text('berlaku_sampai'),
});

// 5. Paket Membership
export const paketMember = pgTable('paket_member', {
  id_paket: serial('id_paket').primaryKey(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  nama_paket: text('nama_paket').notNull(),
  durasi_hari: integer('durasi_hari').notNull(),
  harga_paket: integer('harga_paket').notNull(),
  diskon_persen: integer('diskon_persen').notNull().default(50),
});

// 6. Transaksi Pembelian Member
export const transaksiMember = pgTable('transaksi_member', {
  id_transaksi_member: serial('id_transaksi_member').primaryKey(),
  id_pengguna: integer('id_pengguna')
    .references(() => akunPengguna.id_pengguna)
    .notNull(),
  id_paket: integer('id_paket')
    .references(() => paketMember.id_paket)
    .notNull(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  metode_bayar: text('metode_bayar').notNull(),
  total_bayar: integer('total_bayar').notNull(),
  tanggal_transaksi: timestamp('tanggal_transaksi', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  berlaku_mulai: text('berlaku_mulai').notNull(),
  berlaku_hingga: text('berlaku_hingga').notNull(),
});

// 7. Tiket Parkir & Arsip Transaksi
export const tiketParkir = pgTable('tiket_parkir', {
  id_tiket: serial('id_tiket').primaryKey(),
  kode_tiket: text('kode_tiket').notNull().unique(),
  id_pengguna: integer('id_pengguna').references(() => akunPengguna.id_pengguna),
  id_staff: integer('id_staff').references(() => akunStaff.id_staff),
  uid_money: text('uid_money'),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  id_zona: integer('id_zona').references(() => zonaParkir.id_zona),
  catatan_posisi_by_user: text('catatan_posisi_by_user'),
  jenis_kendaraan: text('jenis_kendaraan').notNull(),
  plat_nomor: text('plat_nomor'),
  peran_pengunjung: text('peran_pengunjung').notNull().default('Umum'),
  kategori_pengunjung: text('kategori_pengunjung').notNull().default('Umum'),
  jumlah_tap: integer('jumlah_tap').notNull().default(0),
  id_sementara: text('id_sementara'),
  pin_sementara: text('pin_sementara'),
  sudah_scan_pos: integer('sudah_scan_pos').notNull().default(0),
  peringatan_gatein: text('peringatan_gatein'),
  waktu_masuk_gatein: timestamp('waktu_masuk_gatein', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  waktu_keluar_gateout: timestamp('waktu_keluar_gateout', { withTimezone: true, mode: 'string' }),
  status_parkir: text('status_parkir').notNull().default('Antre Masuk'),
  tipe_keluar: text('tipe_keluar').notNull().default('Normal'),
  metode_bayar: text('metode_bayar').notNull().default('-'),
  total_bayar: integer('total_bayar').notNull().default(0),
  uang_diterima: integer('uang_diterima').notNull().default(0),
  uang_kembalian: integer('uang_kembalian').notNull().default(0),
  catatan_darurat: text('catatan_darurat'),
});

// 8. Laporan Pengunjung & Balasan Petugas
export const laporanPengunjung = pgTable('laporan_pengunjung', {
  id_laporan: serial('id_laporan').primaryKey(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  id_zona: integer('id_zona').references(() => zonaParkir.id_zona),
  kode_tiket: text('kode_tiket').references(() => tiketParkir.kode_tiket),
  jenis_kendaraan: text('jenis_kendaraan').notNull(),
  plat_nomor: text('plat_nomor'),
  jenis_kendala: text('jenis_kendala').notNull(),
  isi_laporan: text('isi_laporan').notNull(),
  balasan_petugas: text('balasan_petugas'),
  status_laporan: text('status_laporan').notNull().default('Menunggu'),
  waktu_lapor: timestamp('waktu_lapor', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

// 9. Log Aktivitas Sistem
export const logAktivitas = pgTable('log_aktivitas', {
  id_log: serial('id_log').primaryKey(),
  id_lokasi: integer('id_lokasi')
    .references(() => lokasiParkir.id_lokasi)
    .notNull(),
  kategori_log: text('kategori_log').notNull(),
  pesan_log: text('pesan_log').notNull(),
  waktu_log: timestamp('waktu_log', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const lokasiRelations = relations(lokasiParkir, ({ many }) => ({
  zona: many(zonaParkir),
  staff: many(akunStaff),
  paket: many(paketMember),
  transaksiMember: many(transaksiMember),
  tiket: many(tiketParkir),
  laporan: many(laporanPengunjung),
  log: many(logAktivitas),
}));
