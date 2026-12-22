import crypto from 'crypto';
import { adminAuth } from '../lib/firebase-admin.js';
import { getOrCreatePenggunaProfile, getOrCreateUser } from '../db/users.js';

const SESSION_SECRET = process.env.SESSION_SECRET || (process.env.VERCEL ? null : crypto.randomBytes(32).toString('hex'));
const INITIAL_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'thisfakeakun@gmail.com').toLowerCase();

export function signToken(payload) {
  if (!SESSION_SECRET) throw new Error('SESSION_SECRET wajib diatur pada environment production.');
  const fullPayload = {
    ...payload,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyToken(token) {
  if (!SESSION_SECRET) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export function safePinMatch(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

async function resolveBearerToken(token, req) {
  const local = verifyToken(token);
  if (local) return local;

  const decoded = await adminAuth.verifyIdToken(token);
  const email = decoded.email || `${decoded.uid}@firebase.local`;
  const userRow = await getOrCreateUser(decoded.uid, email, decoded.name || null);
  const isAdminUser =
    userRow.role === 'admin' || email.toLowerCase() === INITIAL_ADMIN_EMAIL;

  const adminLokasiHeader = Number(req.headers['x-admin-lokasi']);
  if (adminLokasiHeader && isAdminUser) {
    return {
      role: 'admin',
      id_lokasi: adminLokasiHeader,
      uid: decoded.uid,
      email,
    };
  }

  const profile = await getOrCreatePenggunaProfile(decoded.uid, email, decoded.name || null);
  return {
    role: 'pengguna',
    id_pengguna: profile.id_pengguna,
    uid: decoded.uid,
    email,
    isAdminUser,
  };
}

export async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7);
    try {
      req.auth = await resolveBearerToken(token, req);
    } catch {
      // Abaikan token tidak valid pada rute publik
    }
  }
  next();
}

export function requireAuth(roles) {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Sesi login diperlukan.' });
      return;
    }
    const token = header.slice(7);
    try {
      const parsed = await resolveBearerToken(token, req);
      if (!parsed) {
        res.status(401).json({ error: 'Sesi login tidak valid atau kedaluwarsa.' });
        return;
      }
      if (roles && !roles.includes(parsed.role)) {
        res.status(403).json({ error: 'Akses ditolak untuk peran Anda.' });
        return;
      }
      req.auth = parsed;
      next();
    } catch (error) {
      console.error('Auth verification error:', error);
      res.status(401).json({ error: 'Sesi login tidak valid atau kedaluwarsa.' });
    }
  };
}
