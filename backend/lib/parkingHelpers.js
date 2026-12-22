import { and, eq, ne, notInArray } from 'drizzle-orm';
import { db, IS_MYSQL, schema } from '../db/index.js';

const { akunPengguna, lokasiParkir, tiketParkir, zonaParkir } = schema;

export function normalizePlat(plat) {
  if (!plat) return '';
  return String(plat).trim().replace(/\s+/g, ' ').toUpperCase();
}

export function platCompactKey(plat) {
  return normalizePlat(plat).replace(/\s+/g, '');
}

export function isDuplicateDbError(error) {
  const code = error?.code || error?.cause?.code;
  return code === '23505' || code === 'ER_DUP_ENTRY';
}

export async function findPenggunaByPlat(plat, excludeIdPengguna = null) {
  const key = platCompactKey(plat);
  if (!key) return null;
  const rows = await db
    .select({
      id_pengguna: akunPengguna.id_pengguna,
      username_pengguna: akunPengguna.username_pengguna,
      plat_nomor_kendaraan: akunPengguna.plat_nomor_kendaraan,
    })
    .from(akunPengguna);
  return (
    rows.find(
      (u) =>
        u.id_pengguna !== excludeIdPengguna &&
        platCompactKey(u.plat_nomor_kendaraan) === key
    ) || null
  );
}

export async function findActiveTicketByPlat(plat, idLokasi = null, excludeIdTiket = null) {
  const key = platCompactKey(plat);
  if (!key) return null;
  const conditions = [notInArray(tiketParkir.status_parkir, ['Lunas', 'Darurat'])];
  if (idLokasi !== null && idLokasi !== undefined) {
    conditions.push(eq(tiketParkir.id_lokasi, Number(idLokasi)));
  }
  if (excludeIdTiket !== null && excludeIdTiket !== undefined) {
    conditions.push(ne(tiketParkir.id_tiket, Number(excludeIdTiket)));
  }
  const rows = await db
    .select({
      id_tiket: tiketParkir.id_tiket,
      kode_tiket: tiketParkir.kode_tiket,
      plat_nomor: tiketParkir.plat_nomor,
      status_parkir: tiketParkir.status_parkir,
    })
    .from(tiketParkir)
    .where(and(...conditions));
  return rows.find((t) => t.plat_nomor && platCompactKey(t.plat_nomor) === key) || null;
}

export function stripLokasiSecret(loc) {
  if (!loc) return loc;
  const { pin_admin: _pin, ...rest } = loc;
  return rest;
}

export function stripPenggunaSecret(user) {
  if (!user) return user;
  const { pin_pengguna: _pin, ...rest } = user;
  return rest;
}

export function stripStaffSecret(staff) {
  if (!staff) return staff;
  const { pin_staff: _pin, ...rest } = staff;
  return rest;
}

// Helper insert lintas PostgreSQL & MySQL (karena MySQL tidak mendukung .returning())
export async function insertAndReturn(table, idCol, values) {
  if (!IS_MYSQL) {
    const rows = await db.insert(table).values(values).returning();
    return rows[0];
  }
  const result = await db.insert(table).values(values);
  const insertId = result?.[0]?.insertId;
  if (!insertId) return null;
  const rows = await db.select().from(table).where(eq(idCol, insertId));
  return rows[0] || null;
}

// Helper update lintas PostgreSQL & MySQL
export async function updateAndReturn(table, idCol, idVal, values) {
  if (!IS_MYSQL) {
    const rows = await db.update(table).set(values).where(eq(idCol, idVal)).returning();
    return rows[0];
  }
  await db.update(table).set(values).where(eq(idCol, idVal));
  const rows = await db.select().from(table).where(eq(idCol, idVal));
  return rows[0] || null;
}

// Sinkronisasi slot terisi di zona_parkir:
// Jika memakai MySQL, trigger SQL (trigger_slot_tiket_*) otomatis melakukan +1/-1,
// sehingga di aplikasi di-skip agar tidak double-count.
export async function adjustZonaSlot(idZona, jenis, delta) {
  if (IS_MYSQL || !idZona) return;
  const rows = await db.select().from(zonaParkir).where(eq(zonaParkir.id_zona, idZona));
  const zona = rows[0];
  if (!zona) return;

  if (jenis === 'Mobil') {
    const next = Math.max(0, Math.min(zona.kapasitas_mobil, zona.terisi_mobil + delta));
    await db.update(zonaParkir).set({ terisi_mobil: next }).where(eq(zonaParkir.id_zona, idZona));
  } else if (jenis === 'Motor') {
    const next = Math.max(0, Math.min(zona.kapasitas_motor, zona.terisi_motor + delta));
    await db.update(zonaParkir).set({ terisi_motor: next }).where(eq(zonaParkir.id_zona, idZona));
  } else {
    const next = Math.max(0, Math.min(zona.kapasitas_sepeda, zona.terisi_sepeda + delta));
    await db.update(zonaParkir).set({ terisi_sepeda: next }).where(eq(zonaParkir.id_zona, idZona));
  }
}

export async function hitungTagihan(tiket, lokasiCache, userCache) {
  const lokasi =
    lokasiCache ||
    (await db.select().from(lokasiParkir).where(eq(lokasiParkir.id_lokasi, tiket.id_lokasi)))[0];
  if (!lokasi) {
    return { durasiJam: 1, tarifPerJam: 0, diskonPersen: 0, subtotal: 0, totalBayar: 0 };
  }

  const ms = Math.max(0, Date.now() - new Date(tiket.waktu_masuk_gatein).getTime());
  const durasiJam = Math.max(1, Math.ceil(ms / 3600000));

  let tarifPerJam = 0;
  if (tiket.peran_pengunjung === 'Staff') {
    tarifPerJam =
      tiket.jenis_kendaraan === 'Mobil'
        ? lokasi.tarif_mobil_staff
        : tiket.jenis_kendaraan === 'Motor'
          ? lokasi.tarif_motor_staff
          : lokasi.tarif_sepeda_staff;
  } else {
    tarifPerJam =
      tiket.jenis_kendaraan === 'Mobil'
        ? lokasi.tarif_mobil
        : tiket.jenis_kendaraan === 'Motor'
          ? lokasi.tarif_motor
          : lokasi.tarif_sepeda;
  }

  let diskonPersen = 0;
  if (tiket.peran_pengunjung === 'Umum' && tiket.id_pengguna) {
    const user =
      userCache ||
      (await db.select().from(akunPengguna).where(eq(akunPengguna.id_pengguna, tiket.id_pengguna)))[0];
    if (user) {
      const isMemberActive =
        user.status_akun !== 'Biasa' &&
        user.id_lokasi_langganan === tiket.id_lokasi &&
        (!user.berlaku_sampai || new Date(user.berlaku_sampai) >= new Date());
      diskonPersen = isMemberActive ? user.diskon_persen : 10;
    }
  }

  const subtotal = tarifPerJam * durasiJam;
  const totalBayar = Math.max(0, Math.round(subtotal * (1 - diskonPersen / 100)));
  return { durasiJam, tarifPerJam, diskonPersen, subtotal, totalBayar };
}

export function canAccessTicket(auth, tiket) {
  if (!auth) return false;
  if (auth.role === 'admin' && auth.id_lokasi === tiket.id_lokasi) return true;
  if (auth.role === 'pengguna' && auth.id_pengguna === tiket.id_pengguna) return true;
  if (auth.role === 'tiket' && auth.id_tiket === tiket.id_tiket) return true;
  if (
    auth.role === 'staff' &&
    (auth.id_staff === tiket.id_staff || (tiket.peran_pengunjung === 'Staff' && auth.id_lokasi === tiket.id_lokasi))
  ) {
    return true;
  }
  return false;
}
