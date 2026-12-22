import express from 'express';
import { desc, eq } from 'drizzle-orm';
import { db, formatDbTimestamp, schema } from '../db/index.js';
import { addLog } from '../db/seed.js';
import { insertAndReturn, stripLokasiSecret } from '../lib/parkingHelpers.js';

const { laporanPengunjung, lokasiParkir, paketMember, tiketParkir, zonaParkir } = schema;

export function createPublicRouter() {
  const router = express.Router();

  // Daftar semua lokasi parkir (tanpa pin_admin)
  router.get('/lokasi', async (_req, res) => {
    try {
      const list = await db.select().from(lokasiParkir).orderBy(lokasiParkir.id_lokasi);
      res.json(list.map(stripLokasiSecret));
    } catch (error) {
      console.error('Failed to fetch lokasi:', error);
      res.status(500).json({ error: 'Gagal memuat daftar lokasi.' });
    }
  });

  // Daftar zona parkir per lokasi atau semua
  router.get('/zona', async (req, res) => {
    try {
      const idLokasi = Number(req.query.id_lokasi);
      const list = idLokasi
        ? await db.select().from(zonaParkir).where(eq(zonaParkir.id_lokasi, idLokasi)).orderBy(zonaParkir.id_zona)
        : await db.select().from(zonaParkir).orderBy(zonaParkir.id_zona);
      res.json(list);
    } catch (error) {
      console.error('Failed to fetch zona:', error);
      res.status(500).json({ error: 'Gagal memuat data zona.' });
    }
  });

  // Daftar paket member per lokasi atau semua
  router.get('/paket', async (req, res) => {
    try {
      const idLokasi = Number(req.query.id_lokasi);
      const list = idLokasi
        ? await db.select().from(paketMember).where(eq(paketMember.id_lokasi, idLokasi)).orderBy(paketMember.id_paket)
        : await db.select().from(paketMember).orderBy(paketMember.id_paket);
      res.json(list);
    } catch (error) {
      console.error('Failed to fetch paket:', error);
      res.status(500).json({ error: 'Gagal memuat paket membership.' });
    }
  });

  // Daftar laporan pengunjung
  router.get('/laporan', async (req, res) => {
    try {
      const idLokasi = Number(req.query.id_lokasi);
      const list = idLokasi
        ? await db
            .select()
            .from(laporanPengunjung)
            .where(eq(laporanPengunjung.id_lokasi, idLokasi))
            .orderBy(desc(laporanPengunjung.id_laporan))
        : await db.select().from(laporanPengunjung).orderBy(desc(laporanPengunjung.id_laporan));
      res.json(list);
    } catch (error) {
      console.error('Failed to fetch laporan:', error);
      res.status(500).json({ error: 'Gagal memuat laporan pengunjung.' });
    }
  });

  // Kirim laporan kendala pengunjung (mendukung mode Guest tanpa karcis/kendaraan & opsional atas_nama)
  router.post('/laporan', async (req, res) => {
    try {
      const { id_lokasi, id_zona, kode_tiket, jenis_kendaraan, plat_nomor, jenis_kendala, isi_laporan, atas_nama } = req.body ?? {};
      if (!id_lokasi || !jenis_kendala || !String(isi_laporan || '').trim()) {
        res.status(400).json({ error: 'Lokasi, jenis kendala, dan isi laporan wajib diisi.' });
        return;
      }

      // Validasi kode_tiket ke tabel tiket_parkir: jika kosong / "Tanpa Karcis" / tidak ada -> simpan NULL
      let validKodeTiket = null;
      const rawKode = String(kode_tiket || '').trim();
      if (rawKode && rawKode.toLowerCase() !== 'tanpa karcis') {
        const normalized = rawKode.startsWith('#') ? rawKode : `#${rawKode}`;
        const foundTiket = await db
          .select({ kode_tiket: tiketParkir.kode_tiket })
          .from(tiketParkir)
          .where(eq(tiketParkir.kode_tiket, normalized));
        if (foundTiket.length > 0) {
          validKodeTiket = foundTiket[0].kode_tiket;
        }
      }

      const validIdZona = Number(id_zona) > 0 ? Number(id_zona) : null;
      const cleanJenis = String(jenis_kendaraan || '').trim() || 'Umum / Tanpa Kendaraan';
      const cleanNama = String(atas_nama || '').trim();
      const cleanIsi = cleanNama
        ? `[Atas nama: ${cleanNama}] ${String(isi_laporan).trim()}`
        : String(isi_laporan).trim();

      const baru = await insertAndReturn(laporanPengunjung, laporanPengunjung.id_laporan, {
        id_lokasi: Number(id_lokasi),
        id_zona: validIdZona,
        kode_tiket: validKodeTiket,
        jenis_kendaraan: cleanJenis,
        plat_nomor: plat_nomor ? String(plat_nomor).trim().toUpperCase() : null,
        jenis_kendala: String(jenis_kendala).trim(),
        isi_laporan: cleanIsi,
        balasan_petugas: null,
        status_laporan: 'Menunggu',
        waktu_lapor: formatDbTimestamp(new Date()),
      });

      await addLog(
        Number(id_lokasi),
        'LAPORAN',
        `Laporan & Layanan (${baru.jenis_kendala})${cleanNama ? ` oleh ${cleanNama}` : ''} untuk tiket ${baru.kode_tiket || 'Tanpa Karcis'}.`
      );
      res.status(201).json(baru);
    } catch (error) {
      console.error('Failed to submit laporan:', error);
      res.status(500).json({ error: 'Gagal mengirim laporan.' });
    }
  });

  // Pengajuan kemitraan lokasi parkir dari halaman Landing
  router.post('/kemitraan', async (req, res) => {
    try {
      const { nama_pengelola, nama_lokasi, kota, estimasi_slot, email_atau_wa, catatan } = req.body ?? {};
      if (!nama_pengelola || !nama_lokasi || !email_atau_wa) {
        res.status(400).json({ error: 'Nama pengelola, nama lokasi, dan kontak email/WhatsApp wajib diisi.' });
        return;
      }
      const firstLok = (
        await db.select({ id_lokasi: lokasiParkir.id_lokasi }).from(lokasiParkir).orderBy(lokasiParkir.id_lokasi).limit(1)
      )[0];
      if (firstLok) {
        await addLog(
          firstLok.id_lokasi,
          'KEMITRAAN',
          `Pengajuan mitra baru: ${String(nama_lokasi).trim()} (${String(kota || 'Bandung').trim()}, ${Number(estimasi_slot || 0)} slot) oleh ${String(nama_pengelola).trim()} · Kontak: ${String(email_atau_wa).trim()}${catatan ? ` · "${String(catatan).trim().slice(0, 80)}"` : ''}`
        );
      }
      res.status(201).json({
        ok: true,
        pesan: `Terima kasih ${String(nama_pengelola).trim()}! Pengajuan kemitraan ${String(nama_lokasi).trim()} telah kami terima dan diteruskan ke tim kemitraan ParkirAja.`,
      });
    } catch (error) {
      console.error('Kemitraan submission failed:', error);
      res.status(500).json({ error: 'Gagal mengirim pengajuan kemitraan.' });
    }
  });

  // Pesan kontak dari halaman Landing
  router.post('/kontak', async (req, res) => {
    try {
      const { nama, email, pesan } = req.body ?? {};
      if (!nama || !email || !pesan) {
        res.status(400).json({ error: 'Nama, email, dan pesan wajib dilengkapi.' });
        return;
      }
      const firstLok = (
        await db.select({ id_lokasi: lokasiParkir.id_lokasi }).from(lokasiParkir).orderBy(lokasiParkir.id_lokasi).limit(1)
      )[0];
      if (firstLok) {
        await addLog(
          firstLok.id_lokasi,
          'KONTAK',
          `Pesan kontak dari ${String(nama).trim()} (${String(email).trim()}): "${String(pesan).trim().slice(0, 120)}"`
        );
      }
      res.status(201).json({
        ok: true,
        pesan: `Pesan Anda telah terkirim. Tim ParkirAja akan membalas ke ${String(email).trim()}.`,
      });
    } catch (error) {
      console.error('Contact submission failed:', error);
      res.status(500).json({ error: 'Gagal mengirim pesan kontak.' });
    }
  });

  return router;
}
