import express from 'express';
import { and, desc, eq, or } from 'drizzle-orm';
import { db, formatDbTimestamp, schema } from '../db/index.js';
import { addLog } from '../db/seed.js';
import {
  adjustZonaSlot,
  canAccessTicket,
  findActiveTicketByPlat,
  hitungTagihan,
  insertAndReturn,
  normalizePlat,
  stripPenggunaSecret,
  updateAndReturn,
} from '../lib/parkingHelpers.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const { akunPengguna, akunStaff, lokasiParkir, tiketParkir, zonaParkir } = schema;

async function getTiketIdentityLabel(tiket) {
  if (tiket.id_pengguna) {
    const u = (await db.select().from(akunPengguna).where(eq(akunPengguna.id_pengguna, tiket.id_pengguna)))[0];
    if (u) return `ID: ${u.username_pengguna} (${u.nama_lengkap})`;
  }
  if (tiket.id_staff) {
    const st = (await db.select().from(akunStaff).where(eq(akunStaff.id_staff, tiket.id_staff)))[0];
    if (st) return `ID: ${st.username_staff} (${st.nama_pemilik})`;
  }
  if (tiket.id_sementara) return `ID: ${tiket.id_sementara}`;
  if (tiket.uid_money) return `Kartu: ${tiket.uid_money}`;
  return 'Tamu';
}

export function createTiketRouter() {
  const router = express.Router();

  // Ambil daftar tiket milik sesi aktif (pengguna / staff / tiket tamu)
  router.get('/ku', requireAuth(['pengguna', 'staff', 'tiket']), async (req, res) => {
    try {
      const auth = req.auth;
      let list = [];
      if (auth.role === 'pengguna') {
        list = await db
          .select()
          .from(tiketParkir)
          .where(eq(tiketParkir.id_pengguna, auth.id_pengguna))
          .orderBy(desc(tiketParkir.id_tiket));
      } else if (auth.role === 'tiket') {
        list = await db
          .select()
          .from(tiketParkir)
          .where(eq(tiketParkir.id_tiket, auth.id_tiket))
          .orderBy(desc(tiketParkir.id_tiket));
      } else if (auth.role === 'staff') {
        list = await db
          .select()
          .from(tiketParkir)
          .where(
            or(
              eq(tiketParkir.id_staff, auth.id_staff),
              and(eq(tiketParkir.peran_pengunjung, 'Staff'), eq(tiketParkir.id_lokasi, auth.id_lokasi))
            )
          )
          .orderBy(desc(tiketParkir.id_tiket));
      }

      const enriched = await Promise.all(list.map(async (t) => ({ ...t, estimasi: await hitungTagihan(t) })));
      res.json(enriched);
    } catch (error) {
      console.error('Failed to load user tickets:', error);
      res.status(500).json({ error: 'Gagal memuat tiket Anda.' });
    }
  });

  // Simulasi Gate-In (Mendukung Karcis Tamu, Akun Pengguna/Member, Staff, & Kartu E-Money/Flazz)
  router.post('/gate-in', async (req, res) => {
    try {
      const { id_lokasi, jenis_kendaraan, plat_nomor, uid_money, peran_pengunjung, sensor_gagal, masuk_via } = req.body ?? {};
      if (!id_lokasi || !jenis_kendaraan) {
        res.status(400).json({ error: 'Lokasi dan jenis kendaraan wajib dipilih.' });
        return;
      }
      if (!['Mobil', 'Motor', 'Sepeda'].includes(jenis_kendaraan)) {
        res.status(400).json({ error: 'Jenis kendaraan tidak valid.' });
        return;
      }
      const sensorFailed = Boolean(sensor_gagal);
      const cleanPlat = normalizePlat(plat_nomor);
      if (jenis_kendaraan !== 'Sepeda' && !cleanPlat && !sensorFailed) {
        res.status(400).json({ error: 'Plat nomor wajib diisi untuk Mobil dan Motor (kecuali simulasi sensor gagal).' });
        return;
      }
      if (jenis_kendaraan !== 'Sepeda' && cleanPlat && !sensorFailed) {
        const dupActive = await findActiveTicketByPlat(cleanPlat, Number(id_lokasi));
        if (dupActive) {
          res.status(409).json({
            error: `Kendaraan dengan plat ${cleanPlat} masih berstatus aktif (${dupActive.kode_tiket} · ${dupActive.status_parkir}) di lokasi ini.`,
          });
          return;
        }
      }

      const lokRows = await db.select().from(lokasiParkir).where(eq(lokasiParkir.id_lokasi, Number(id_lokasi)));
      const lokasi = lokRows[0];
      if (!lokasi) {
        res.status(404).json({ error: 'Lokasi parkir tidak ditemukan.' });
        return;
      }

      const cleanUidMoney = uid_money ? String(uid_money).trim().toUpperCase() : null;
      const auth = req.auth;
      const isStaff = auth?.role === 'staff' || (auth?.role === 'admin' && peran_pengunjung === 'Staff');
      const idStaff = auth?.role === 'staff' ? (auth.id_staff ?? null) : null;

      // Cari akun pengguna dari sesi atau otomatis dari UID E-Money jika cocok
      let user = null;
      if (auth?.role === 'pengguna' && auth.id_pengguna) {
        user = (await db.select().from(akunPengguna).where(eq(akunPengguna.id_pengguna, auth.id_pengguna)))[0] || null;
      } else if (!isStaff && cleanUidMoney) {
        user = (await db.select().from(akunPengguna).where(eq(akunPengguna.uid_money, cleanUidMoney)))[0] || null;
      }

      const idPengguna = user ? user.id_pengguna : null;
      let kategoriPengunjung = 'Umum';
      if (isStaff) {
        kategoriPengunjung = 'Staff';
      } else if (user && user.status_akun !== 'Biasa') {
        kategoriPengunjung = 'Member';
      }

      // Buat kode tiket unik 4 digit
      const randomCode = Math.floor(1000 + Math.random() * 8999);
      const kodeTiket = `#PA-${randomCode}`;
      const isGuest = !idPengguna && !isStaff;
      const warningText =
        sensorFailed || (jenis_kendaraan !== 'Sepeda' && !cleanPlat)
          ? 'Sensor ANPR gagal membaca plat nomor — verifikasi manual petugas Pos Gate-In'
          : null;
      const pinSementara = isGuest && !warningText ? String(Math.floor(1000 + Math.random() * 8999)) : null;

      let baru = await insertAndReturn(tiketParkir, tiketParkir.id_tiket, {
        kode_tiket: kodeTiket,
        id_pengguna: idPengguna,
        id_staff: idStaff,
        uid_money: cleanUidMoney || (user?.uid_money ?? null),
        id_lokasi: Number(id_lokasi),
        id_zona: null,
        catatan_posisi_by_user: null,
        jenis_kendaraan,
        plat_nomor: jenis_kendaraan === 'Sepeda' ? null : (cleanPlat || null),
        peran_pengunjung: isStaff ? 'Staff' : 'Umum',
        kategori_pengunjung: kategoriPengunjung,
        jumlah_tap: 0,
        id_sementara: isGuest && !warningText ? `tamu${randomCode}` : null,
        pin_sementara: pinSementara,
        sudah_scan_pos: 0,
        peringatan_gatein: warningText,
        waktu_masuk_gatein: formatDbTimestamp(new Date()),
        waktu_keluar_gateout: null,
        status_parkir: warningText ? 'Menunggu Verifikasi Pos' : 'Antre Masuk',
        tipe_keluar: 'Normal',
        metode_bayar: '-',
        total_bayar: 0,
        uang_diterima: 0,
        uang_kembalian: 0,
        catatan_darurat: null,
      });

      if (isGuest && !warningText) {
        const prefix = masuk_via === 'emoney' || cleanUidMoney ? 'emoney' : 'tamu';
        baru = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, baru.id_tiket, {
          id_sementara: `${prefix}${baru.id_tiket}`,
        });
      }

      const labelMasuk = cleanUidMoney ? `Kartu E-Money ${cleanUidMoney}` : 'Gate Utama';
      const idLabel = await getTiketIdentityLabel(baru);
      await addLog(
        baru.id_lokasi,
        warningText ? 'GATE-IN WARN' : 'GATE-IN',
        `Tiket ${baru.kode_tiket} [${idLabel}] (${baru.jenis_kendaraan} ${baru.plat_nomor || 'TANPA PLAT'} · ${kategoriPengunjung}) masuk via ${labelMasuk}.${warningText ? ' [Menunggu Verifikasi Petugas ANPR]' : ''}`
      );

      // Kembalikan sesi agar browser tamu/e-money langsung aktif melihat karcisnya
      const guestSession = isGuest
        ? { role: 'tiket', token: signToken({ role: 'tiket', id_tiket: baru.id_tiket, id_lokasi: baru.id_lokasi }), id_tiket: baru.id_tiket }
        : undefined;
      const penggunaSession =
        !auth?.role && user
          ? { role: 'pengguna', token: signToken({ role: 'pengguna', id_pengguna: user.id_pengguna }), pengguna: stripPenggunaSecret(user) }
          : undefined;

      res.status(201).json({
        tiket: { ...baru, estimasi: await hitungTagihan(baru, lokasi, user) },
        guestSession,
        penggunaSession,
      });
    } catch (error) {
      console.error('Gate-in failed:', error);
      res.status(500).json({ error: 'Gagal memproses Gate-In.' });
    }
  });

  // Simpan / perbarui ID Sementara & PIN Sementara tiket tamu
  router.post('/:id/buat-id-sementara', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { id_sementara, pin_sementara } = req.body ?? {};
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      if (tiket.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(tiket.peringatan_gatein)) {
        res.status(400).json({
          error: 'Tiket masih Menunggu Verifikasi Pos Gate-In. ID Sementara belum dapat dibuat sebelum petugas memverifikasi kendaraan Anda.',
          butuhVerifikasiPos: true,
        });
        return;
      }
      const cleanId = String(id_sementara || '').trim();
      const cleanPin = String(pin_sementara || '').trim();
      if (!cleanId || cleanPin.length < 4) {
        res.status(400).json({ error: 'ID Sementara dan PIN minimal 4 angka wajib diisi.' });
        return;
      }
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        id_sementara: cleanId,
        pin_sementara: cleanPin,
      });
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Buat ID sementara failed:', error);
      res.status(500).json({ error: 'Gagal menyimpan ID Sementara.' });
    }
  });

  // Tap In di Zona Parkir
  router.post('/:id/tap-in', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { id_zona, catatan_posisi_by_user } = req.body ?? {};
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      if (tiket.status_parkir === 'Lunas' || tiket.status_parkir === 'Darurat') {
        res.status(400).json({ error: 'Tiket sudah selesai.' });
        return;
      }
      if (tiket.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(tiket.peringatan_gatein)) {
        res.status(400).json({
          error: 'Tiket masih Menunggu Verifikasi Pos Gate-In (sensor ANPR gagal membaca plat). Petugas Admin harus klik Verifikasi terlebih dahulu.',
          butuhVerifikasiPos: true,
        });
        return;
      }
      const zona = (
        await db
          .select()
          .from(zonaParkir)
          .where(and(eq(zonaParkir.id_zona, Number(id_zona)), eq(zonaParkir.id_lokasi, tiket.id_lokasi)))
      )[0];
      if (!zona) {
        res.status(404).json({ error: 'Zona tidak valid untuk lokasi ini.' });
        return;
      }
      if (zona.khusus_staff === 1 && tiket.peran_pengunjung !== 'Staff') {
        res.status(403).json({ error: 'Zona ini khusus Staff/Dosen terafiliasi.' });
        return;
      }

      const terisi =
        tiket.jenis_kendaraan === 'Mobil'
          ? zona.terisi_mobil
          : tiket.jenis_kendaraan === 'Motor'
            ? zona.terisi_motor
            : zona.terisi_sepeda;
      const kapasitas =
        tiket.jenis_kendaraan === 'Mobil'
          ? zona.kapasitas_mobil
          : tiket.jenis_kendaraan === 'Motor'
            ? zona.kapasitas_motor
            : zona.kapasitas_sepeda;
      if (terisi >= kapasitas) {
        res.status(400).json({ error: `Slot ${tiket.jenis_kendaraan} di ${zona.nama_zona} sudah penuh.` });
        return;
      }

      if (tiket.id_zona && tiket.status_parkir === 'Terparkir') {
        await adjustZonaSlot(tiket.id_zona, tiket.jenis_kendaraan, -1);
      }

      const saved = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        id_zona: zona.id_zona,
        jumlah_tap: 1,
        status_parkir: 'Terparkir',
        catatan_posisi_by_user: catatan_posisi_by_user
          ? String(catatan_posisi_by_user).trim()
          : tiket.catatan_posisi_by_user,
      });

      await adjustZonaSlot(zona.id_zona, tiket.jenis_kendaraan, 1);
      const idLabel = await getTiketIdentityLabel(saved);
      await addLog(
        tiket.id_lokasi,
        'TAP-IN',
        `Tiket ${tiket.kode_tiket} [${idLabel}] melakukan Tap In di ${zona.nama_zona} (${zona.area_dekat}).`
      );
      res.json({ ...saved, estimasi: await hitungTagihan(saved) });
    } catch (error) {
      console.error('Tap-in failed:', error);
      res.status(500).json({ error: 'Gagal melakukan Tap-In.' });
    }
  });

  // Simpan catatan posisi parkir pribadi pengguna
  router.patch('/:id/catatan', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { catatan_posisi_by_user } = req.body ?? {};
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        catatan_posisi_by_user: String(catatan_posisi_by_user || '').trim() || null,
      });
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Update catatan failed:', error);
      res.status(500).json({ error: 'Gagal menyimpan catatan posisi.' });
    }
  });

  // Tap Out keluar Zona Parkir
  router.post('/:id/tap-out', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      if (tiket.status_parkir !== 'Terparkir') {
        res.status(400).json({ error: 'Kendaraan belum Tap In di zona parkir.' });
        return;
      }
      await adjustZonaSlot(tiket.id_zona, tiket.jenis_kendaraan, -1);
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        jumlah_tap: 2,
        status_parkir: 'Antre Keluar',
      });
      const zona = tiket.id_zona
        ? (await db.select().from(zonaParkir).where(eq(zonaParkir.id_zona, tiket.id_zona)))[0]
        : null;
      const idLabel = await getTiketIdentityLabel(updated);
      await addLog(
        tiket.id_lokasi,
        'TAP-OUT',
        `Tiket ${tiket.kode_tiket} [${idLabel}] melakukan Tap Out dari ${zona?.nama_zona || 'Zona'}.`
      );
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Tap-out failed:', error);
      res.status(500).json({ error: 'Gagal melakukan Tap-Out.' });
    }
  });

  // Scan QR / Tap Kartu di Pos Gate-Out
  router.post('/:id/scan-pos', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { via_emoney, uid_money } = req.body ?? {};
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      if (tiket.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(tiket.peringatan_gatein)) {
        res.status(400).json({
          error: 'Tiket masih Menunggu Verifikasi Pos Gate-In (sensor ANPR gagal membaca plat). Petugas Admin harus klik Verifikasi terlebih dahulu.',
          butuhVerifikasiPos: true,
        });
        return;
      }
      const nextUid = uid_money ? String(uid_money).trim().toUpperCase() : tiket.uid_money;
      const isByAdmin = req.auth.role === 'admin';
      // 1 = Terverifikasi Petugas Pos, 2 = Pengunjung sudah scan/tap dan menunggu persetujuan Petugas Pos Admin
      const nextScanState = isByAdmin ? 1 : 2;
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        sudah_scan_pos: nextScanState,
        uid_money: nextUid,
      });
      const idLabel = await getTiketIdentityLabel(updated);
      await addLog(
        tiket.id_lokasi,
        isByAdmin ? 'POS-VERIF' : 'POS-SCAN-REQ',
        isByAdmin
          ? `Petugas memverifikasi Pos Gate-Out untuk tiket ${tiket.kode_tiket} [${idLabel}].`
          : `Tiket ${tiket.kode_tiket} [${idLabel}] melakukan ${via_emoney ? `Tap Kartu ${nextUid || 'E-Money'}` : 'Scan QR'} di Pos Gate-Out — Menunggu Konfirmasi Petugas Pos!`
      );
      res.json({
        ...updated,
        menungguKonfirmasiPos: nextScanState === 2,
        estimasi: await hitungTagihan(updated),
      });
    } catch (error) {
      console.error('Scan pos failed:', error);
      res.status(500).json({ error: 'Gagal memproses Scan Pos Gate-Out.' });
    }
  });

  // Pembayaran & Gate-Out (mendukung Normal, Tanpa Tap In Zona, Tanpa Tap Out Zona, E-Money/Flazz, dan Darurat)
  router.post('/:id/bayar', requireAuth(['pengguna', 'staff', 'tiket', 'admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { metode_bayar, uang_diterima, darurat, catatan_darurat, uid_money } = req.body ?? {};
      const tiket = (await db.select().from(tiketParkir).where(eq(tiketParkir.id_tiket, idTiket)))[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      if (!canAccessTicket(req.auth, tiket)) {
        res.status(403).json({ error: 'Tidak memiliki akses ke tiket ini.' });
        return;
      }
      if (tiket.status_parkir === 'Lunas' || tiket.status_parkir === 'Darurat') {
        res.status(400).json({ error: 'Tiket sudah diselesaikan.' });
        return;
      }

      // Pengunjung wajib sudah lolos verifikasi ANPR & Scan Pos Keluar sebelum bayar (kecuali Admin Darurat)
      if (!darurat && req.auth.role !== 'admin' && (tiket.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(tiket.peringatan_gatein))) {
        res.status(400).json({
          error: 'Plat nomor belum diverifikasi petugas Pos Gate-In (Sensor ANPR gagal). Petugas Admin harus klik Verifikasi terlebih dahulu.',
          butuhVerifikasiPos: true,
        });
        return;
      }
      if (!darurat && req.auth.role !== 'admin' && tiket.sudah_scan_pos !== 1) {
        const isPendingConfirm = tiket.sudah_scan_pos === 2;
        res.status(400).json({
          error: isPendingConfirm
            ? 'Scan Pos Keluar sudah dikirim. Menunggu persetujuan / konfirmasi Petugas Admin di Pos Gate-Out.'
            : 'Anda belum melakukan Scan Pos Keluar. Silakan scan QR atau tap kartu di Pos Gate-Out terlebih dahulu.',
          butuhScanPos: !isPendingConfirm,
          menungguKonfirmasiPos: isPendingConfirm,
        });
        return;
      }

      let tipeKeluar = 'Normal';
      if (darurat) {
        tipeKeluar = 'Darurat';
      } else if (tiket.jumlah_tap === 0) {
        tipeKeluar = 'Tanpa Tap In Zona';
      } else if (tiket.jumlah_tap === 1) {
        tipeKeluar = 'Tanpa Tap Out Zona';
      }

      if (tiket.status_parkir === 'Terparkir' && tiket.id_zona) {
        await adjustZonaSlot(tiket.id_zona, tiket.jenis_kendaraan, -1);
      }

      const { totalBayar } = await hitungTagihan(tiket);
      const finalTotal = darurat ? 0 : totalBayar;
      const metode = darurat ? 'Darurat' : String(metode_bayar || 'QRIS');
      const diterima = darurat ? 0 : Math.max(finalTotal, Number(uang_diterima ?? finalTotal));
      const isTempGuest = tiket.peran_pengunjung === 'Umum' && !tiket.id_pengguna;
      const prevIdentityLabel = await getTiketIdentityLabel(tiket);

      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        waktu_keluar_gateout: formatDbTimestamp(new Date()),
        status_parkir: darurat ? 'Darurat' : 'Lunas',
        tipe_keluar: tipeKeluar,
        sudah_scan_pos: 1,
        peringatan_gatein: null,
        uid_money: uid_money ? String(uid_money).trim().toUpperCase() : tiket.uid_money,
        metode_bayar: metode,
        total_bayar: finalTotal,
        uang_diterima: diterima,
        uang_kembalian: Math.max(0, diterima - finalTotal),
        catatan_darurat: darurat ? String(catatan_darurat || 'Keluar darurat oleh petugas').trim() : null,
        id_sementara: isTempGuest ? null : tiket.id_sementara,
        pin_sementara: isTempGuest ? null : tiket.pin_sementara,
      });

      await addLog(
        tiket.id_lokasi,
        darurat ? 'DARURAT' : 'BAYAR',
        `Tiket ${tiket.kode_tiket} [${prevIdentityLabel}] keluar (${tipeKeluar}) via ${metode} · Rp ${finalTotal.toLocaleString('id-ID')}.${isTempGuest ? ' ID sementara dihapus.' : ''}`
      );
      res.json({ ...updated, idSementaraDihapus: isTempGuest });
    } catch (error) {
      console.error('Payment failed:', error);
      res.status(500).json({ error: 'Gagal memproses pembayaran tiket.' });
    }
  });

  return router;
}
