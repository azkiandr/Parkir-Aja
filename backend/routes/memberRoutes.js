import express from 'express';
import { eq } from 'drizzle-orm';
import { db, formatDbTimestamp, schema } from '../db/index.js';
import { addLog } from '../db/seed.js';
import { insertAndReturn, stripPenggunaSecret, updateAndReturn } from '../lib/parkingHelpers.js';
import { requireAuth } from '../middleware/auth.js';

const { akunPengguna, paketMember, transaksiMember } = schema;

export function createMemberRouter() {
  const router = express.Router();

  // Aktivasi atau perpanjangan paket membership + catat riwayat ke tabel transaksi_member
  router.post('/beli', requireAuth(['pengguna']), async (req, res) => {
    try {
      const { id_paket, metode_bayar } = req.body ?? {};
      const user = (
        await db.select().from(akunPengguna).where(eq(akunPengguna.id_pengguna, req.auth.id_pengguna))
      )[0];
      const paket = (
        await db.select().from(paketMember).where(eq(paketMember.id_paket, Number(id_paket)))
      )[0];
      if (!user || !paket) {
        res.status(404).json({ error: 'Akun atau paket membership tidak ditemukan.' });
        return;
      }

      const startDate = new Date();
      const expDate = new Date(startDate);
      expDate.setDate(expDate.getDate() + paket.durasi_hari);
      const berlakuMulai = startDate.toISOString().slice(0, 10);
      const berlakuHingga = expDate.toISOString().slice(0, 10);

      const updatedUser = await updateAndReturn(akunPengguna, akunPengguna.id_pengguna, user.id_pengguna, {
        status_akun: paket.nama_paket,
        id_lokasi_langganan: paket.id_lokasi,
        diskon_persen: paket.diskon_persen,
        berlaku_sampai: berlakuHingga,
      });

      const trx = await insertAndReturn(transaksiMember, transaksiMember.id_transaksi_member, {
        id_pengguna: user.id_pengguna,
        id_paket: paket.id_paket,
        id_lokasi: paket.id_lokasi,
        metode_bayar: String(metode_bayar || 'QRIS').trim(),
        total_bayar: paket.harga_paket,
        tanggal_transaksi: formatDbTimestamp(startDate),
        berlaku_mulai: berlakuMulai,
        berlaku_hingga: berlakuHingga,
      });

      await addLog(
        paket.id_lokasi,
        'MEMBER',
        `${user.nama_lengkap} membeli ${paket.nama_paket} (Diskon ${paket.diskon_persen}%) via ${trx?.metode_bayar || 'QRIS'}.`
      );
      res.json({ ...stripPenggunaSecret(updatedUser), transaksiTerbaru: trx });
    } catch (error) {
      console.error('Membership purchase failed:', error);
      res.status(500).json({ error: 'Gagal mengaktifkan paket membership.' });
    }
  });

  return router;
}
