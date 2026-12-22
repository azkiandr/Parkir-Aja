import express from 'express';
import { and, desc, eq, ne } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import {
  findPenggunaByPlat,
  insertAndReturn,
  isDuplicateDbError,
  normalizePlat,
  stripLokasiSecret,
  stripPenggunaSecret,
  stripStaffSecret,
} from '../lib/parkingHelpers.js';
import { safePinMatch, signToken } from '../middleware/auth.js';

const { akunPengguna, akunStaff, lokasiParkir, tiketParkir } = schema;

export function createAuthRouter() {
  const router = express.Router();

  // Login Pengguna Terdaftar / Member (username + PIN)
  router.post('/login-pengguna', async (req, res) => {
    try {
      const { username, pin } = req.body ?? {};
      if (!username || !pin) {
        res.status(400).json({ error: 'Username dan PIN wajib diisi.' });
        return;
      }
      const rows = await db
        .select()
        .from(akunPengguna)
        .where(eq(akunPengguna.username_pengguna, String(username).trim()));
      const user = rows[0];
      if (!user || !safePinMatch(user.pin_pengguna, String(pin).trim())) {
        res.status(401).json({ error: 'Username atau PIN pengguna salah.' });
        return;
      }
      const token = signToken({ role: 'pengguna', id_pengguna: user.id_pengguna });
      res.json({ role: 'pengguna', token, pengguna: stripPenggunaSecret(user) });
    } catch (error) {
      console.error('Login pengguna failed:', error);
      res.status(500).json({ error: 'Gagal memproses login pengguna.' });
    }
  });

  // Pendaftaran Akun Pengguna Baru (Gratis diskon 10%)
  router.post('/register-pengguna', async (req, res) => {
    try {
      const { username_pengguna, pin_pengguna, nama_lengkap, no_hp, plat_nomor_kendaraan, uid_money } = req.body ?? {};
      if (!username_pengguna || !pin_pengguna || !nama_lengkap || !no_hp || !plat_nomor_kendaraan) {
        res.status(400).json({ error: 'Semua data pendaftaran wajib dilengkapi.' });
        return;
      }
      const uname = String(username_pengguna).trim();
      const cleanPlat = normalizePlat(plat_nomor_kendaraan);
      if (!cleanPlat) {
        res.status(400).json({ error: 'Plat nomor kendaraan wajib diisi.' });
        return;
      }
      const existing = await db
        .select({ id_pengguna: akunPengguna.id_pengguna })
        .from(akunPengguna)
        .where(eq(akunPengguna.username_pengguna, uname));
      if (existing.length > 0) {
        res.status(409).json({ error: 'Username sudah terdaftar.' });
        return;
      }
      const dupPlat = await findPenggunaByPlat(cleanPlat);
      if (dupPlat) {
        res.status(409).json({ error: `Plat nomor ${cleanPlat} sudah terdaftar pada akun lain.` });
        return;
      }
      const newUser = await insertAndReturn(akunPengguna, akunPengguna.id_pengguna, {
        username_pengguna: uname,
        pin_pengguna: String(pin_pengguna).trim(),
        nama_lengkap: String(nama_lengkap).trim(),
        no_hp: String(no_hp).trim(),
        plat_nomor_kendaraan: cleanPlat,
        uid_money: String(uid_money || `EMONEY-${Date.now().toString().slice(-4)}`).trim().toUpperCase(),
        status_akun: 'Biasa',
        id_lokasi_langganan: null,
        diskon_persen: 10,
        berlaku_sampai: null,
      });
      const token = signToken({ role: 'pengguna', id_pengguna: newUser.id_pengguna });
      res.status(201).json({ role: 'pengguna', token, pengguna: stripPenggunaSecret(newUser) });
    } catch (error) {
      if (isDuplicateDbError(error)) {
        res.status(409).json({ error: 'Username atau plat nomor kendaraan sudah terdaftar pada akun lain.' });
        return;
      }
      console.error('Register pengguna failed:', error);
      res.status(500).json({ error: 'Gagal mendaftarkan akun pengguna.' });
    }
  });

  // Login ID Tetap Staff / Dosen
  router.post('/login-staff', async (req, res) => {
    try {
      const { username, pin } = req.body ?? {};
      if (!username || !pin) {
        res.status(400).json({ error: 'Username dan PIN Staff wajib diisi.' });
        return;
      }
      const rows = await db
        .select()
        .from(akunStaff)
        .where(eq(akunStaff.username_staff, String(username).trim()));
      const staff = rows[0];
      if (!staff || !safePinMatch(staff.pin_staff, String(pin).trim())) {
        res.status(401).json({ error: 'Username atau PIN Staff salah.' });
        return;
      }
      const token = signToken({ role: 'staff', id_staff: staff.id_staff, id_lokasi: staff.id_lokasi });
      res.json({ role: 'staff', token, staff: stripStaffSecret(staff) });
    } catch (error) {
      console.error('Login staff failed:', error);
      res.status(500).json({ error: 'Gagal memproses login staff.' });
    }
  });

  // Login ID Sementara Tiket Tamu (contoh: demo1 / 1234, demo2 / 1234, demo3 / 1234)
  router.post('/login-tiket', async (req, res) => {
    try {
      const { id_sementara, pin_sementara } = req.body ?? {};
      if (!id_sementara || !pin_sementara) {
        res.status(400).json({ error: 'ID Sementara dan PIN Tiket wajib diisi.' });
        return;
      }
      const rows = await db
        .select()
        .from(tiketParkir)
        .where(
          and(
            ne(tiketParkir.status_parkir, 'Lunas'),
            ne(tiketParkir.status_parkir, 'Darurat'),
            eq(tiketParkir.id_sementara, String(id_sementara).trim())
          )
        );
      const tiket = rows.find((t) => t.pin_sementara && safePinMatch(t.pin_sementara, String(pin_sementara).trim()));
      if (!tiket) {
        res.status(401).json({ error: 'Tiket aktif tidak ditemukan atau PIN salah.' });
        return;
      }
      const token = signToken({ role: 'tiket', id_tiket: tiket.id_tiket, id_lokasi: tiket.id_lokasi });
      res.json({ role: 'tiket', token, id_tiket: tiket.id_tiket, kode_tiket: tiket.kode_tiket });
    } catch (error) {
      console.error('Login tiket failed:', error);
      res.status(500).json({ error: 'Gagal memproses login tiket.' });
    }
  });

  // Login via Scan / Unggah QR Karcis (#PA-XXXX)
  router.post('/login-qr', async (req, res) => {
    try {
      const rawCode = String(req.body?.kode_tiket || '').trim();
      if (!rawCode) {
        res.status(400).json({ error: 'Kode QR karcis tidak terbaca.' });
        return;
      }
      const normalized = rawCode.startsWith('#') ? rawCode : `#${rawCode}`;
      const rows = await db
        .select()
        .from(tiketParkir)
        .where(eq(tiketParkir.kode_tiket, normalized));
      const tiket = rows[0];
      if (!tiket) {
        res.status(404).json({ error: `Tiket ${normalized} tidak ditemukan.` });
        return;
      }
      if (tiket.status_parkir === 'Lunas' || tiket.status_parkir === 'Darurat') {
        res.status(409).json({
          error: `Sesi parkir untuk ${tiket.kode_tiket} sudah selesai (${tiket.status_parkir.toLowerCase()}).`,
        });
        return;
      }
      const token = signToken({ role: 'tiket', id_tiket: tiket.id_tiket, id_lokasi: tiket.id_lokasi });
      res.json({ role: 'tiket', token, id_tiket: tiket.id_tiket, kode_tiket: tiket.kode_tiket });
    } catch (error) {
      console.error('Login QR failed:', error);
      res.status(500).json({ error: 'Gagal memproses QR karcis.' });
    }
  });

  // Login / Buka Sesi via Tap Kartu E-Money / Flazz (UID Kartu)
  router.post('/login-emoney', async (req, res) => {
    try {
      const rawUid = String(req.body?.uid_money || '').trim().toUpperCase();
      if (!rawUid) {
        res.status(400).json({ error: 'Nomor / UID kartu E-Money atau Flazz wajib diisi.' });
        return;
      }

      // 1. Cek jika kartu E-Money sudah terhubung dengan akun pengguna/member
      const userRows = await db.select().from(akunPengguna).where(eq(akunPengguna.uid_money, rawUid));
      if (userRows[0]) {
        const user = userRows[0];
        const token = signToken({ role: 'pengguna', id_pengguna: user.id_pengguna });
        res.json({
          role: 'pengguna',
          token,
          pengguna: stripPenggunaSecret(user),
          viaEmoney: true,
          uid_money: rawUid,
        });
        return;
      }

      // 2. Cek jika kartu E-Money/Flazz sedang memiliki tiket parkir aktif (tamu E-Money)
      const tiketRows = await db
        .select()
        .from(tiketParkir)
        .where(
          and(
            ne(tiketParkir.status_parkir, 'Lunas'),
            ne(tiketParkir.status_parkir, 'Darurat'),
            eq(tiketParkir.uid_money, rawUid)
          )
        )
        .orderBy(desc(tiketParkir.id_tiket));

      const tiket = tiketRows[0];
      if (!tiket) {
        res.status(404).json({
          error: `Kartu ${rawUid} belum memiliki sesi parkir aktif. Silakan lakukan Simulasi Gate-In dengan kartu ini terlebih dahulu.`,
        });
        return;
      }

      const token = signToken({ role: 'tiket', id_tiket: tiket.id_tiket, id_lokasi: tiket.id_lokasi });
      res.json({
        role: 'tiket',
        token,
        id_tiket: tiket.id_tiket,
        kode_tiket: tiket.kode_tiket,
        viaEmoney: true,
        uid_money: rawUid,
      });
    } catch (error) {
      console.error('Login E-Money failed:', error);
      res.status(500).json({ error: 'Gagal membaca kartu E-Money / Flazz.' });
    }
  });

  // Login Admin / Petugas Pos Lokasi
  router.post('/login-admin', async (req, res) => {
    try {
      const { username, pin } = req.body ?? {};
      if (!username || !pin) {
        res.status(400).json({ error: 'Username dan PIN Admin wajib diisi.' });
        return;
      }
      const rows = await db
        .select()
        .from(lokasiParkir)
        .where(eq(lokasiParkir.username_admin, String(username).trim()));
      const lokasi = rows[0];
      if (!lokasi || !safePinMatch(lokasi.pin_admin, String(pin).trim())) {
        res.status(401).json({ error: 'Username atau PIN Admin lokasi salah.' });
        return;
      }
      const token = signToken({ role: 'admin', id_lokasi: lokasi.id_lokasi });
      res.json({ role: 'admin', token, adminLokasi: stripLokasiSecret(lokasi) });
    } catch (error) {
      console.error('Login admin failed:', error);
      res.status(500).json({ error: 'Gagal memproses login admin.' });
    }
  });

  return router;
}
