import { eq } from 'drizzle-orm';
import { db } from './index.js';
import { akunPengguna, users } from './schema.js';

export async function getOrCreateUser(uid, email, displayName = null) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to sync Firebase user to Cloud SQL:', error);
    throw new Error('Gagal menyinkronkan akun pengguna.', { cause: error });
  }
}

export async function getOrCreatePenggunaProfile(uid, email, displayName) {
  try {
    const existing = await db
      .select()
      .from(akunPengguna)
      .where(eq(akunPengguna.firebase_uid, uid));

    if (existing[0]) {
      return existing[0];
    }

    const baseName = (email.split('@')[0] || 'pengguna').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 18);
    const uname = `${baseName}_${uid.slice(0, 5)}`;

    const inserted = await db
      .insert(akunPengguna)
      .values({
        firebase_uid: uid,
        username_pengguna: uname,
        pin_pengguna: '0000',
        nama_lengkap: displayName || baseName,
        no_hp: '081200000000',
        plat_nomor_kendaraan: 'D 1000 PA',
        uid_money: `EMONEY-${uid.slice(0, 6).toUpperCase()}`,
        status_akun: 'Biasa',
        id_lokasi_langganan: null,
        diskon_persen: 10,
        berlaku_sampai: null,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted[0]) return inserted[0];

    const fallback = await db
      .select()
      .from(akunPengguna)
      .where(eq(akunPengguna.firebase_uid, uid));
    return fallback[0];
  } catch (error) {
    console.error('Failed to get or create akun_pengguna profile:', error);
    throw new Error('Gagal memuat profil pengguna.', { cause: error });
  }
}
