/**
 * Satu perintah untuk menjalankan seluruh demo ParkirAja:
 *   1. Pastikan MySQL di port 3306 aktif.
 *      - Coba Start-Service MySQL80 (butuh izin admin).
 *      - Kalau gagal, jalankan mysqld sementara dari folder temp.
 *   2. Pastikan database PROJECT punya tabel (import SQL bila perlu).
 *   3. Jalankan backend Express + Vite (backend/server.js).
 *
 * Semua child process dimatikan saat Ctrl+C / saat aplikasi berhenti.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const MYSQL_PORT = Number(process.env.MYSQL_PORT || 3306);
const APP_PORT = Number(process.env.PORT || 3001);
const MYSQL_DB = process.env.MYSQL_DATABASE || 'PROJECT';
const MYSQL_USER = process.env.MYSQL_USER || 'root';
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || '';

const children = [];
let shuttingDown = false;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const done = (value) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(800);
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
    socket.once('timeout', () => done(false));
  });
}

async function waitPort(port, label, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await portOpen(port)) return true;
    await sleep(400);
  }
  console.error(`[dev:all] ${label} tidak siap dalam ${timeoutMs / 1000} detik.`);
  return false;
}

function firstExisting(candidates) {
  return candidates.find((p) => p && existsSync(p)) || null;
}

function runCommand(command, args, { echo = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (chunk) => {
      stdout += chunk;
      if (echo) process.stdout.write(chunk);
    });
    child.stderr?.on('data', (chunk) => {
      stderr += chunk;
      if (echo) process.stderr.write(chunk);
    });
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr || stdout || `${command} exited with ${code}`));
    });
  });
}

function findMysqld() {
  return firstExisting([
    process.env.MYSQLD_PATH,
    'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqld.exe',
    'C:\\Program Files\\MySQL\\MySQL Server 8.4\\bin\\mysqld.exe',
    'C:\\xampp\\mysql\\bin\\mysqld.exe',
    'D:\\xampp\\mysql\\bin\\mysqld.exe',
  ]);
}

function findMysqlClient(mysqldPath) {
  if (mysqldPath) {
    const sibling = path.join(path.dirname(mysqldPath), 'mysql.exe');
    if (existsSync(sibling)) return sibling;
  }
  return firstExisting([
    process.env.MYSQL_CLIENT_PATH,
    'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe',
    'C:\\xampp\\mysql\\bin\\mysql.exe',
    'D:\\xampp\\mysql\\bin\\mysql.exe',
  ]);
}

function mysqlArgs(extra = []) {
  const args = ['-h', '127.0.0.1', '-P', String(MYSQL_PORT), '-u', MYSQL_USER];
  if (MYSQL_PASSWORD) args.push(`-p${MYSQL_PASSWORD}`);
  return args.concat(extra);
}

async function ensureSchema(client) {
  if (!client) {
    console.warn('[dev:all] mysql.exe tidak ditemukan — lewati pengecekan schema.');
    return;
  }
  try {
    const count = (
      await runCommand(
        client,
        mysqlArgs([
          '-N',
          '-B',
          '-e',
          `SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${MYSQL_DB}'`,
        ])
      )
    ).trim();
    if (Number(count) > 0) {
      console.log(`[dev:all] Database ${MYSQL_DB} sudah berisi tabel.`);
      return;
    }
  } catch (error) {
    console.warn(`[dev:all] Gagal cek schema: ${error.message}`);
  }

  const sqlFile = path.join(ROOT, 'database', 'parkiraja_mysql.sql');
  if (!existsSync(sqlFile)) {
    console.warn('[dev:all] File database/parkiraja_mysql.sql tidak ditemukan — lewati import.');
    return;
  }
  console.log(`[dev:all] Import schema ${path.relative(ROOT, sqlFile)} ke ${MYSQL_DB}...`);
  await new Promise((resolve, reject) => {
    const child = spawn(client, mysqlArgs(['--default-character-set=utf8mb4']), {
      windowsHide: true,
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    child.once('error', reject);
    child.once('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`Import SQL gagal (exit ${code})`))
    );
    child.stdin.end(readFileSync(sqlFile));
  });
}

async function tryStartOfficialService() {
  if (process.platform !== 'win32') return false;
  try {
    console.log('[dev:all] Mencoba Start-Service MySQL80...');
    await runCommand('powershell.exe', [
      '-NoProfile',
      '-Command',
      'Start-Service MySQL80 -ErrorAction Stop',
    ]);
    return await waitPort(MYSQL_PORT, 'MySQL80', 15000);
  } catch {
    console.log('[dev:all] Service MySQL80 tidak bisa di-start (butuh admin) — pakai instance sementara.');
    return false;
  }
}

async function startTemporaryMysql() {
  const mysqld = findMysqld();
  if (!mysqld) {
    throw new Error(
      'mysqld.exe tidak ditemukan. Install MySQL 8 / XAMPP atau set MYSQLD_PATH di .env.'
    );
  }
  const client = findMysqlClient(mysqld);
  const basedir = path.dirname(path.dirname(mysqld));
  const tempRoot = path.join(os.tmpdir(), 'opencode');
  const datadir =
    process.env.PARKIRAJA_MYSQL_DATADIR || path.join(tempRoot, 'parkiraja-mysql-data');

  mkdirSync(datadir, { recursive: true });
  if (!existsSync(path.join(datadir, 'ibdata1'))) {
    const isOwnTemp = datadir.startsWith(tempRoot);
    if (isOwnTemp && readdirSync(datadir).length > 0) {
      rmSync(datadir, { recursive: true, force: true });
    }
    mkdirSync(datadir, { recursive: true });
    console.log('[dev:all] Inisialisasi data MySQL sementara...');
    await runCommand(mysqld, [
      '--no-defaults',
      '--initialize-insecure',
      `--basedir=${basedir}`,
      `--datadir=${datadir}`,
      '--console',
    ]);
  }

  console.log(`[dev:all] Menjalankan MySQL sementara (${datadir})...`);
  const child = spawn(
    mysqld,
    [
      '--no-defaults',
      `--basedir=${basedir}`,
      `--datadir=${datadir}`,
      `--port=${MYSQL_PORT}`,
      '--console',
    ],
    { windowsHide: true, stdio: ['ignore', 'inherit', 'inherit'] }
  );
  children.push(child);
  child.once('exit', (code) => {
    if (!shuttingDown) console.error(`[dev:all] MySQL sementara berhenti (exit ${code}).`);
  });

  if (!(await waitPort(MYSQL_PORT, 'MySQL sementara', 45000))) {
    throw new Error('MySQL sementara gagal berjalan di port ' + MYSQL_PORT);
  }
  await ensureSchema(client);
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function main() {
  console.log('[dev:all] ParkirAja — menyiapkan database & aplikasi');

  if (await portOpen(MYSQL_PORT)) {
    console.log(`[dev:all] MySQL sudah aktif di port ${MYSQL_PORT}.`);
  } else {
    const started = await tryStartOfficialService();
    if (!started) await startTemporaryMysql();
  }

  if (await portOpen(APP_PORT)) {
    console.warn(
      `[dev:all] Port ${APP_PORT} sudah dipakai. Tutup instance lama atau set PORT lain.`
    );
  }

  console.log(`[dev:all] Menjalankan aplikasi di http://localhost:${APP_PORT}`);
  const app = spawn(process.execPath, ['backend/server.js'], {
    cwd: ROOT,
    env: process.env,
    stdio: 'inherit',
  });
  children.push(app);
  app.once('exit', (code) => shutdown(code ?? 0));
}

main().catch((error) => {
  console.error('[dev:all] Gagal:', error.message);
  shutdown(1);
});
