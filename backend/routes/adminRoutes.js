import express from 'express';
import { and, desc, eq } from 'drizzle-orm';
import { db, formatDbTimestamp, schema } from '../db/index.js';
import { addLog, resetDbData } from '../db/seed.js';
import {
  findActiveTicketByPlat,
  findPenggunaByPlat,
  hitungTagihan,
  insertAndReturn,
  isDuplicateDbError,
  normalizePlat,
  stripLokasiSecret,
  stripPenggunaSecret,
  stripStaffSecret,
  updateAndReturn,
} from '../lib/parkingHelpers.js';
import { requireAuth, signToken } from '../middleware/auth.js';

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

export function createAdminRouter() {
  const router = express.Router();

  // Ringkasan lengkap dashboard admin lokasi (termasuk transaksi_member)
  router.get('/overview', requireAuth(['admin']), async (req, res) => {
    try {
      const idLokasi = req.auth.id_lokasi;
      const lokasi = (await db.select().from(lokasiParkir).where(eq(lokasiParkir.id_lokasi, idLokasi)))[0];
      if (!lokasi) {
        res.status(404).json({ error: 'Lokasi admin tidak ditemukan.' });
        return;
      }

      const [zona, tiketRaw, laporan, staff, pengguna, paket, trxMemberRaw, log] = await Promise.all([
        db.select().from(zonaParkir).where(eq(zonaParkir.id_lokasi, idLokasi)).orderBy(zonaParkir.id_zona),
        db.select().from(tiketParkir).where(eq(tiketParkir.id_lokasi, idLokasi)).orderBy(desc(tiketParkir.id_tiket)),
        db.select().from(laporanPengunjung).where(eq(laporanPengunjung.id_lokasi, idLokasi)).orderBy(desc(laporanPengunjung.id_laporan)),
        db.select().from(akunStaff).where(eq(akunStaff.id_lokasi, idLokasi)).orderBy(akunStaff.id_staff),
        db.select().from(akunPengguna).orderBy(akunPengguna.id_pengguna),
        db.select().from(paketMember).where(eq(paketMember.id_lokasi, idLokasi)).orderBy(paketMember.id_paket),
        db
          .select()
          .from(transaksiMember)
          .where(eq(transaksiMember.id_lokasi, idLokasi))
          .orderBy(desc(transaksiMember.id_transaksi_member)),
        db.select().from(logAktivitas).where(eq(logAktivitas.id_lokasi, idLokasi)).orderBy(desc(logAktivitas.id_log)).limit(80),
      ]);

      const userMap = new Map(pengguna.map((u) => [u.id_pengguna, u]));
      const staffMap = new Map(staff.map((s) => [s.id_staff, s]));
      const paketMap = new Map(paket.map((p) => [p.id_paket, p]));
      const zonaMap = new Map(zona.map((z) => [z.id_zona, z]));

      const tiket = await Promise.all(
        tiketRaw.map(async (t) => {
          const u = t.id_pengguna ? userMap.get(t.id_pengguna) : null;
          const st = t.id_staff ? staffMap.get(t.id_staff) : null;
          const z = t.id_zona ? zonaMap.get(t.id_zona) : null;
          const identitasPengguna =
            u?.username_pengguna ||
            st?.username_staff ||
            t.id_sementara ||
            t.uid_money ||
            'Tamu';
          const namaPengguna =
            u?.nama_lengkap ||
            st?.nama_pemilik ||
            (t.id_sementara ? `Tamu (${t.id_sementara})` : t.uid_money ? `Kartu ${t.uid_money}` : 'Pengunjung Tamu');
          return {
            ...t,
            identitas_pengguna: identitasPengguna,
            nama_pengguna: namaPengguna,
            nama_zona: z?.nama_zona || null,
            nama_kawasan_lantai: z?.nama_kawasan_lantai || null,
            status_akun_pengguna: u?.status_akun || st?.jabatan_pemilik || null,
            estimasi: await hitungTagihan(t, lokasi, u),
          };
        })
      );

      const ticketByCode = new Map(tiket.map((t) => [t.kode_tiket, t]));
      const enrichedLog = log.map((l) => {
        const match = String(l.pesan_log || '').match(/#PA-\d+/);
        const linked = match ? ticketByCode.get(match[0]) : null;
        return {
          ...l,
          kode_tiket: match ? match[0] : null,
          tipe_keluar: linked?.tipe_keluar || null,
          identitas_pengguna: linked?.identitas_pengguna || null,
          nama_pengguna: linked?.nama_pengguna || null,
          id_sementara: linked?.id_sementara || null,
        };
      });

      const transaksiMemberList = trxMemberRaw.map((trx) => ({
        ...trx,
        nama_pengguna: userMap.get(trx.id_pengguna)?.nama_lengkap || '-',
        username_pengguna: userMap.get(trx.id_pengguna)?.username_pengguna || '-',
        nama_paket: paketMap.get(trx.id_paket)?.nama_paket || '-',
      }));

      res.json({
        lokasi: stripLokasiSecret(lokasi),
        zona,
        tiket,
        laporan,
        staff: staff.map(stripStaffSecret),
        pengguna: pengguna.map(stripPenggunaSecret),
        paket,
        transaksiMember: transaksiMemberList,
        log: enrichedLog,
      });
    } catch (error) {
      console.error('Admin overview failed:', error);
      res.status(500).json({ error: 'Gagal memuat ringkasan dashboard admin.' });
    }
  });

  // Verifikasi ANPR Gate-In
  router.post('/tiket/:id/verifikasi-gatein', requireAuth(['admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const { plat_nomor } = req.body ?? {};
      const tiket = (
        await db
          .select()
          .from(tiketParkir)
          .where(and(eq(tiketParkir.id_tiket, idTiket), eq(tiketParkir.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      const cleanPlat = plat_nomor ? normalizePlat(plat_nomor) : normalizePlat(tiket.plat_nomor);
      if (tiket.jenis_kendaraan !== 'Sepeda' && !cleanPlat) {
        res.status(400).json({ error: 'Masukkan plat nomor hasil pengecekan petugas untuk memverifikasi.' });
        return;
      }
      if (tiket.jenis_kendaraan !== 'Sepeda' && cleanPlat) {
        const dupActive = await findActiveTicketByPlat(cleanPlat, tiket.id_lokasi, idTiket);
        if (dupActive) {
          res.status(409).json({
            error: `Plat nomor ${cleanPlat} sudah tercatat pada tiket aktif ${dupActive.kode_tiket} (${dupActive.status_parkir}).`,
          });
          return;
        }
      }
      const isGuest = !tiket.id_pengguna && !tiket.id_staff;
      const prefix = tiket.uid_money ? 'emoney' : 'tamu';
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        plat_nomor: cleanPlat,
        peringatan_gatein: null,
        status_parkir:
          tiket.status_parkir === 'Menunggu Verifikasi Pos' ? 'Antre Masuk' : tiket.status_parkir,
        id_sementara: isGuest && !tiket.id_sementara ? `${prefix}${idTiket}` : tiket.id_sementara,
        pin_sementara:
          isGuest && !tiket.pin_sementara
            ? String(Math.floor(1000 + Math.random() * 8999))
            : tiket.pin_sementara,
      });
      const idLabel = tiket.id_sementara || tiket.uid_money || (tiket.id_pengguna ? `User#${tiket.id_pengguna}` : tiket.id_staff ? `Staff#${tiket.id_staff}` : 'Tamu');
      await addLog(
        tiket.id_lokasi,
        'GATE-IN',
        `Petugas Pos Gate-In memverifikasi plat ${cleanPlat || 'Sepeda'} untuk tiket ${tiket.kode_tiket} [ID: ${idLabel}]. Palang dibuka.`
      );
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Verifikasi gate-in failed:', error);
      res.status(500).json({ error: 'Gagal memverifikasi tiket Gate-In.' });
    }
  });

  // Verifikasi Pos Keluar oleh Admin
  router.post('/tiket/:id/verifikasi-pos', requireAuth(['admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const tiket = (
        await db
          .select()
          .from(tiketParkir)
          .where(and(eq(tiketParkir.id_tiket, idTiket), eq(tiketParkir.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        sudah_scan_pos: 1,
      });
      const idLabel = tiket.id_sementara || tiket.uid_money || (tiket.id_pengguna ? `User#${tiket.id_pengguna}` : tiket.id_staff ? `Staff#${tiket.id_staff}` : 'Tamu');
      await addLog(
        tiket.id_lokasi,
        'POS-VERIF',
        `Petugas Pos mengonfirmasi Pos Gate-Out untuk tiket ${tiket.kode_tiket} [ID: ${idLabel}].`
      );
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Verifikasi pos failed:', error);
      res.status(500).json({ error: 'Gagal memverifikasi Pos QR/E-Money.' });
    }
  });

  // Edit tiket oleh admin
  router.patch('/tiket/:id', requireAuth(['admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const tiket = (
        await db
          .select()
          .from(tiketParkir)
          .where(and(eq(tiketParkir.id_tiket, idTiket), eq(tiketParkir.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      const payload = {};
      if (req.body?.plat_nomor !== undefined) {
        const nextPlat = req.body.plat_nomor ? normalizePlat(req.body.plat_nomor) : null;
        if (nextPlat && !['Lunas', 'Darurat'].includes(tiket.status_parkir)) {
          const dupActive = await findActiveTicketByPlat(nextPlat, tiket.id_lokasi, idTiket);
          if (dupActive) {
            res.status(409).json({
              error: `Plat nomor ${nextPlat} sedang digunakan tiket aktif ${dupActive.kode_tiket} (${dupActive.status_parkir}).`,
            });
            return;
          }
        }
        payload.plat_nomor = nextPlat;
      }
      if (req.body?.jenis_kendaraan && ['Mobil', 'Motor', 'Sepeda'].includes(req.body.jenis_kendaraan)) {
        payload.jenis_kendaraan = req.body.jenis_kendaraan;
      }
      if (req.body?.kategori_pengunjung && ['Umum', 'Member', 'Staff'].includes(req.body.kategori_pengunjung)) {
        payload.kategori_pengunjung = req.body.kategori_pengunjung;
        payload.peran_pengunjung = req.body.kategori_pengunjung === 'Staff' ? 'Staff' : 'Umum';
      }
      if (req.body?.metode_bayar !== undefined) {
        payload.metode_bayar = String(req.body.metode_bayar).trim() || '-';
      }
      if (req.body?.total_bayar !== undefined) {
        payload.total_bayar = Math.max(0, Number(req.body.total_bayar));
      }
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, payload);
      await addLog(tiket.id_lokasi, 'ADMIN', `Riwayat tiket ${tiket.kode_tiket} diperbarui oleh admin.`);
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Update tiket failed:', error);
      res.status(500).json({ error: 'Gagal memperbarui data tiket.' });
    }
  });

  // Simulasi durasi tambah jam
  router.post('/tiket/:id/simulasi-jam', requireAuth(['admin']), async (req, res) => {
    try {
      const idTiket = Number(req.params.id);
      const jam = Math.max(1, Math.min(24, Number(req.body?.jam ?? 1)));
      const tiket = (
        await db
          .select()
          .from(tiketParkir)
          .where(and(eq(tiketParkir.id_tiket, idTiket), eq(tiketParkir.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!tiket) {
        res.status(404).json({ error: 'Tiket tidak ditemukan.' });
        return;
      }
      const prev = new Date(tiket.waktu_masuk_gatein).getTime();
      const updated = await updateAndReturn(tiketParkir, tiketParkir.id_tiket, idTiket, {
        waktu_masuk_gatein: formatDbTimestamp(new Date(prev - jam * 3600 * 1000)),
      });
      res.json({ ...updated, estimasi: await hitungTagihan(updated) });
    } catch (error) {
      console.error('Simulasi jam failed:', error);
      res.status(500).json({ error: 'Gagal mensimulasikan durasi parkir.' });
    }
  });

  // Koreksi / edit kapasitas & terisi zona
  router.patch('/zona/:id', requireAuth(['admin']), async (req, res) => {
    try {
      const idZona = Number(req.params.id);
      const zona = (
        await db
          .select()
          .from(zonaParkir)
          .where(and(eq(zonaParkir.id_zona, idZona), eq(zonaParkir.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!zona) {
        res.status(404).json({ error: 'Zona tidak ditemukan.' });
        return;
      }
      const nextValues = {
        kapasitas_mobil: req.body?.kapasitas_mobil !== undefined ? Math.max(0, Number(req.body.kapasitas_mobil)) : zona.kapasitas_mobil,
        terisi_mobil: req.body?.terisi_mobil !== undefined ? Math.max(0, Number(req.body.terisi_mobil)) : zona.terisi_mobil,
        kapasitas_motor: req.body?.kapasitas_motor !== undefined ? Math.max(0, Number(req.body.kapasitas_motor)) : zona.kapasitas_motor,
        terisi_motor: req.body?.terisi_motor !== undefined ? Math.max(0, Number(req.body.terisi_motor)) : zona.terisi_motor,
        kapasitas_sepeda: req.body?.kapasitas_sepeda !== undefined ? Math.max(0, Number(req.body.kapasitas_sepeda)) : zona.kapasitas_sepeda,
        terisi_sepeda: req.body?.terisi_sepeda !== undefined ? Math.max(0, Number(req.body.terisi_sepeda)) : zona.terisi_sepeda,
      };
      nextValues.terisi_mobil = Math.min(nextValues.terisi_mobil, nextValues.kapasitas_mobil);
      nextValues.terisi_motor = Math.min(nextValues.terisi_motor, nextValues.kapasitas_motor);
      nextValues.terisi_sepeda = Math.min(nextValues.terisi_sepeda, nextValues.kapasitas_sepeda);

      let infoChanged = false;
      if (req.body?.area_dekat !== undefined) {
        const cleanArea = String(req.body.area_dekat).trim();
        if (!cleanArea) {
          res.status(400).json({ error: 'Patokan area dekat tidak boleh kosong.' });
          return;
        }
        nextValues.area_dekat = cleanArea;
        infoChanged = true;
      }
      if (req.body?.arah_find_my !== undefined) {
        const cleanArah = String(req.body.arah_find_my).trim();
        if (!cleanArah) {
          res.status(400).json({ error: 'Panduan arah Find My tidak boleh kosong.' });
          return;
        }
        nextValues.arah_find_my = cleanArah;
        infoChanged = true;
      }
      if (req.body?.nama_kawasan_lantai !== undefined) {
        const cleanLantai = String(req.body.nama_kawasan_lantai).trim();
        if (!cleanLantai) {
          res.status(400).json({ error: 'Nama lantai / kawasan tidak boleh kosong.' });
          return;
        }
        nextValues.nama_kawasan_lantai = cleanLantai;
        infoChanged = true;
      }
      if (req.body?.nama_zona !== undefined) {
        const cleanNama = String(req.body.nama_zona).trim();
        if (cleanNama) {
          nextValues.nama_zona = cleanNama;
          infoChanged = true;
        }
      }
      if (req.body?.khusus_staff !== undefined) {
        nextValues.khusus_staff = Number(req.body.khusus_staff) ? 1 : 0;
        infoChanged = true;
      }

      const updated = await updateAndReturn(zonaParkir, zonaParkir.id_zona, idZona, nextValues);
      const note = req.body?.koreksi_alasan ? ` (${String(req.body.koreksi_alasan)})` : '';
      await addLog(
        zona.id_lokasi,
        'ADMIN',
        infoChanged
          ? `Patokan & info ${updated.nama_zona} (dekat ${updated.area_dekat}) diperbarui petugas.`
          : `Kapasitas/slot ${updated.nama_zona} diperbarui petugas${note}.`
      );
      res.json(updated);
    } catch (error) {
      console.error('Update zona failed:', error);
      res.status(500).json({ error: 'Gagal memperbarui data zona.' });
    }
  });

  // Tambah zona parkir baru
  router.post('/zona', requireAuth(['admin']), async (req, res) => {
    try {
      const {
        nama_kawasan_lantai,
        nama_zona,
        area_dekat,
        arah_find_my,
        khusus_staff,
        kapasitas_mobil,
        kapasitas_motor,
        kapasitas_sepeda,
      } = req.body ?? {};
      if (!nama_kawasan_lantai || !nama_zona || !area_dekat || !arah_find_my) {
        res.status(400).json({ error: 'Nama lantai, nama zona, area dekat, dan arah wajib diisi.' });
        return;
      }
      const baru = await insertAndReturn(zonaParkir, zonaParkir.id_zona, {
        id_lokasi: req.auth.id_lokasi,
        nama_kawasan_lantai: String(nama_kawasan_lantai).trim(),
        nama_zona: String(nama_zona).trim(),
        area_dekat: String(area_dekat).trim(),
        arah_find_my: String(arah_find_my).trim(),
        khusus_staff: Number(khusus_staff) ? 1 : 0,
        kapasitas_mobil: Math.max(0, Number(kapasitas_mobil ?? 20)),
        terisi_mobil: 0,
        kapasitas_motor: Math.max(0, Number(kapasitas_motor ?? 20)),
        terisi_motor: 0,
        kapasitas_sepeda: Math.max(0, Number(kapasitas_sepeda ?? 20)),
        terisi_sepeda: 0,
      });
      await addLog(baru.id_lokasi, 'ADMIN', `Zona baru ${baru.nama_zona} (${baru.area_dekat}) ditambahkan.`);
      res.status(201).json(baru);
    } catch (error) {
      console.error('Add zona failed:', error);
      res.status(500).json({ error: 'Gagal menambahkan zona baru.' });
    }
  });

  // Balas / ubah status laporan pengunjung
  router.patch('/laporan/:id', requireAuth(['admin']), async (req, res) => {
    try {
      const idLaporan = Number(req.params.id);
      const { balasan_petugas, status_laporan } = req.body ?? {};
      const laporan = (
        await db
          .select()
          .from(laporanPengunjung)
          .where(and(eq(laporanPengunjung.id_laporan, idLaporan), eq(laporanPengunjung.id_lokasi, req.auth.id_lokasi)))
      )[0];
      if (!laporan) {
        res.status(404).json({ error: 'Laporan tidak ditemukan.' });
        return;
      }
      const nextBalasan = balasan_petugas !== undefined ? String(balasan_petugas).trim() : laporan.balasan_petugas;
      let nextStatus = laporan.status_laporan;
      if (status_laporan && ['Menunggu', 'Dibalas', 'Selesai'].includes(status_laporan)) {
        nextStatus = status_laporan;
      } else if (nextBalasan) {
        nextStatus = 'Dibalas';
      }
      const updated = await updateAndReturn(laporanPengunjung, laporanPengunjung.id_laporan, idLaporan, {
        balasan_petugas: nextBalasan,
        status_laporan: nextStatus,
      });
      await addLog(laporan.id_lokasi, 'LAPORAN', `Petugas membalas layanan #${laporan.id_laporan} (${nextStatus}).`);
      res.json(updated);
    } catch (error) {
      console.error('Reply laporan failed:', error);
      res.status(500).json({ error: 'Gagal membalas laporan.' });
    }
  });

  // Ubah tarif & info lokasi
  router.patch('/tarif', requireAuth(['admin']), async (req, res) => {
    try {
      const lokasi = (
        await db.select().from(lokasiParkir).where(eq(lokasiParkir.id_lokasi, req.auth.id_lokasi))
      )[0];
      if (!lokasi) {
        res.status(404).json({ error: 'Lokasi tidak ditemukan.' });
        return;
      }
      const updatePayload = {};
      if (req.body?.nama_lokasi) updatePayload.nama_lokasi = String(req.body.nama_lokasi).trim();
      if (req.body?.alamat_lokasi) updatePayload.alamat_lokasi = String(req.body.alamat_lokasi).trim();
      const fields = [
        'tarif_mobil',
        'tarif_motor',
        'tarif_sepeda',
        'tarif_mobil_staff',
        'tarif_motor_staff',
        'tarif_sepeda_staff',
      ];
      for (const f of fields) {
        if (req.body?.[f] !== undefined) {
          updatePayload[f] = Math.max(0, Number(req.body[f]));
        }
      }
      const updated = await updateAndReturn(lokasiParkir, lokasiParkir.id_lokasi, lokasi.id_lokasi, updatePayload);
      await addLog(lokasi.id_lokasi, 'ADMIN', `Pengaturan lokasi & tarif ${updated.nama_lokasi} diperbarui oleh admin.`);
      res.json(stripLokasiSecret(updated));
    } catch (error) {
      console.error('Update tarif failed:', error);
      res.status(500).json({ error: 'Gagal memperbarui tarif lokasi.' });
    }
  });

  // Tambah akun staff
  router.post('/staff', requireAuth(['admin']), async (req, res) => {
    try {
      const { username_staff, pin_staff, nama_pemilik, jabatan_pemilik } = req.body ?? {};
      if (!username_staff || !pin_staff || !nama_pemilik || !jabatan_pemilik) {
        res.status(400).json({ error: 'Semua kolom akun staff wajib diisi.' });
        return;
      }
      const uname = String(username_staff).trim();
      const existing = await db
        .select({ id_staff: akunStaff.id_staff })
        .from(akunStaff)
        .where(eq(akunStaff.username_staff, uname));
      if (existing.length > 0) {
        res.status(409).json({ error: 'Username staff sudah digunakan.' });
        return;
      }
      const baru = await insertAndReturn(akunStaff, akunStaff.id_staff, {
        id_lokasi: req.auth.id_lokasi,
        username_staff: uname,
        pin_staff: String(pin_staff).trim(),
        nama_pemilik: String(nama_pemilik).trim(),
        jabatan_pemilik: String(jabatan_pemilik).trim(),
      });
      await addLog(baru.id_lokasi, 'ADMIN', `Akun staff baru ${baru.nama_pemilik} (${baru.jabatan_pemilik}) dibuat.`);
      res.status(201).json(stripStaffSecret(baru));
    } catch (error) {
      console.error('Add staff failed:', error);
      res.status(500).json({ error: 'Gagal menambahkan akun staff.' });
    }
  });

  // Tambah akun pengguna / member oleh admin
  router.post('/pengguna', requireAuth(['admin']), async (req, res) => {
    try {
      const {
        username_pengguna,
        pin_pengguna,
        nama_lengkap,
        no_hp,
        plat_nomor_kendaraan,
        uid_money,
        status_akun,
      } = req.body ?? {};
      if (!username_pengguna || !pin_pengguna || !nama_lengkap || !plat_nomor_kendaraan) {
        res.status(400).json({ error: 'Username, PIN, nama lengkap, dan plat nomor wajib diisi.' });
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
        res.status(409).json({ error: 'Username pengguna sudah terdaftar.' });
        return;
      }
      const dupPlat = await findPenggunaByPlat(cleanPlat);
      if (dupPlat) {
        res.status(409).json({ error: `Plat nomor ${cleanPlat} sudah terdaftar pada akun lain.` });
        return;
      }
      const isMember = status_akun && status_akun !== 'Biasa';
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + (status_akun === 'Member Tahunan' ? 365 : 30));

      const baru = await insertAndReturn(akunPengguna, akunPengguna.id_pengguna, {
        username_pengguna: uname,
        pin_pengguna: String(pin_pengguna).trim(),
        nama_lengkap: String(nama_lengkap).trim(),
        no_hp: String(no_hp || '081200000000').trim(),
        plat_nomor_kendaraan: cleanPlat,
        uid_money: uid_money ? String(uid_money).trim().toUpperCase() : `EMONEY-${Date.now().toString().slice(-4)}`,
        status_akun: isMember ? String(status_akun) : 'Biasa',
        id_lokasi_langganan: isMember ? req.auth.id_lokasi : null,
        diskon_persen: isMember ? 50 : 10,
        berlaku_sampai: isMember ? expDate.toISOString().slice(0, 10) : null,
      });
      await addLog(req.auth.id_lokasi, 'ADMIN', `Akun pengguna ${baru.nama_lengkap} (${baru.status_akun}) didaftarkan admin.`);
      res.status(201).json(stripPenggunaSecret(baru));
    } catch (error) {
      if (isDuplicateDbError(error)) {
        res.status(409).json({ error: 'Username atau plat nomor kendaraan sudah terdaftar pada akun lain.' });
        return;
      }
      console.error('Add pengguna failed:', error);
      res.status(500).json({ error: 'Gagal mendaftarkan pengguna baru.' });
    }
  });

  // Edit data atau upgrade status membership akun pengguna oleh admin
  router.patch('/pengguna/:id', requireAuth(['admin']), async (req, res) => {
    try {
      const idPengguna = Number(req.params.id);
      if (!Number.isFinite(idPengguna) || idPengguna <= 0) {
        res.status(400).json({ error: 'ID pengguna tidak valid.' });
        return;
      }
      const existing = (
        await db.select().from(akunPengguna).where(eq(akunPengguna.id_pengguna, idPengguna))
      )[0];
      if (!existing) {
        res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
        return;
      }

      const payload = {};
      if (req.body?.nama_lengkap !== undefined) {
        const cleanNama = String(req.body.nama_lengkap).trim();
        if (!cleanNama) {
          res.status(400).json({ error: 'Nama lengkap tidak boleh kosong.' });
          return;
        }
        payload.nama_lengkap = cleanNama;
      }
      if (req.body?.no_hp !== undefined) {
        payload.no_hp = String(req.body.no_hp).trim() || existing.no_hp;
      }
      if (req.body?.plat_nomor_kendaraan !== undefined) {
        const cleanPlat = normalizePlat(req.body.plat_nomor_kendaraan);
        if (!cleanPlat) {
          res.status(400).json({ error: 'Plat nomor tidak boleh kosong.' });
          return;
        }
        const dupPlat = await findPenggunaByPlat(cleanPlat, idPengguna);
        if (dupPlat) {
          res.status(409).json({ error: `Plat nomor ${cleanPlat} sudah terdaftar pada akun lain.` });
          return;
        }
        payload.plat_nomor_kendaraan = cleanPlat;
      }
      if (req.body?.uid_money !== undefined) {
        payload.uid_money = String(req.body.uid_money).trim().toUpperCase() || existing.uid_money;
      }
      if (req.body?.pin_pengguna !== undefined && String(req.body.pin_pengguna).trim()) {
        payload.pin_pengguna = String(req.body.pin_pengguna).trim();
      }

      let upgradedStatus = null;
      if (req.body?.status_akun !== undefined) {
        const nextStatus = String(req.body.status_akun).trim();
        if (!['Biasa', 'Member Bulanan', 'Member Tahunan'].includes(nextStatus)) {
          res.status(400).json({ error: 'Status akun tidak valid.' });
          return;
        }
        payload.status_akun = nextStatus;
        if (nextStatus === 'Biasa') {
          payload.diskon_persen = 10;
          payload.id_lokasi_langganan = null;
          payload.berlaku_sampai = null;
        } else {
          const days = nextStatus === 'Member Tahunan' ? 365 : 30;
          const expDate = new Date();
          expDate.setDate(expDate.getDate() + days);
          payload.diskon_persen = 50;
          payload.id_lokasi_langganan = req.auth.id_lokasi;
          payload.berlaku_sampai = expDate.toISOString().slice(0, 10);
          upgradedStatus = nextStatus;
        }
      }

      if (Object.keys(payload).length === 0) {
        res.status(400).json({ error: 'Tidak ada perubahan data untuk disimpan.' });
        return;
      }

      const updated = await updateAndReturn(akunPengguna, akunPengguna.id_pengguna, idPengguna, payload);

      // Catat riwayat transaksi_member bila admin melakukan upgrade ke Member Bulanan / Tahunan
      if (upgradedStatus && req.body?.record_transaksi !== false) {
        const paketList = await db
          .select()
          .from(paketMember)
          .where(eq(paketMember.id_lokasi, req.auth.id_lokasi));
        const matchedPaket =
          paketList.find((p) =>
            upgradedStatus === 'Member Tahunan'
              ? /tahun/i.test(p.nama_paket)
              : /bulan/i.test(p.nama_paket)
          ) || paketList[0];
        if (matchedPaket) {
          const todayStr = new Date().toISOString().slice(0, 10);
          await insertAndReturn(transaksiMember, transaksiMember.id_transaksi_member, {
            id_pengguna: updated.id_pengguna,
            id_paket: matchedPaket.id_paket,
            id_lokasi: req.auth.id_lokasi,
            metode_bayar: 'Pos Admin',
            total_bayar: matchedPaket.harga_paket,
            berlaku_mulai: todayStr,
            berlaku_hingga: updated.berlaku_sampai || todayStr,
            tanggal_transaksi: formatDbTimestamp(),
          });
        }
      }

      await addLog(
        req.auth.id_lokasi,
        'ADMIN',
        upgradedStatus
          ? `Akun ${updated.nama_lengkap} (@${updated.username_pengguna}) di-upgrade menjadi ${upgradedStatus} (Diskon ${updated.diskon_persen}%).`
          : `Data akun ${updated.nama_lengkap} (@${updated.username_pengguna}) diperbarui admin.`
      );
      res.json(stripPenggunaSecret(updated));
    } catch (error) {
      if (isDuplicateDbError(error)) {
        res.status(409).json({ error: 'Plat nomor kendaraan sudah terdaftar pada akun lain.' });
        return;
      }
      console.error('Update pengguna failed:', error);
      res.status(500).json({ error: 'Gagal memperbarui akun pengguna / membership.' });
    }
  });

  // Hapus log aktivitas lokasi
  router.delete('/log', requireAuth(['admin']), async (req, res) => {
    try {
      await db.delete(logAktivitas).where(eq(logAktivitas.id_lokasi, req.auth.id_lokasi));
      res.json({ ok: true });
    } catch (error) {
      console.error('Clear log failed:', error);
      res.status(500).json({ error: 'Gagal menghapus log aktivitas.' });
    }
  });

  // Reset data demo bersih
  router.post('/reset-demo', requireAuth(['admin']), async (req, res) => {
    try {
      const prevLokasi = (
        await db.select().from(lokasiParkir).where(eq(lokasiParkir.id_lokasi, req.auth.id_lokasi))
      )[0];
      const adminUsername = prevLokasi?.username_admin || 'pvj';
      await resetDbData();
      const refreshedLokasi =
        (await db.select().from(lokasiParkir).where(eq(lokasiParkir.username_admin, adminUsername)))[0] ||
        (await db.select().from(lokasiParkir).orderBy(lokasiParkir.id_lokasi))[0];
      const token = signToken({ role: 'admin', id_lokasi: refreshedLokasi.id_lokasi });
      res.json({ ok: true, token, adminLokasi: stripLokasiSecret(refreshedLokasi) });
    } catch (error) {
      console.error('Reset demo failed:', error);
      res.status(500).json({ error: 'Gagal mereset data demo.' });
    }
  });

  return router;
}
