# ParkirAja — Demo UJT / BNSP

Aplikasi demo sistem parkir: **Scan, Parkir, Pulang.**  
Headline: **Tinggal scan, gak perlu muter.**  
Tagline tambahan: **Park smarter, live better.**

> Catatan demo: ANPR/CCTV, kartu e-money, dan pembayaran disimulasikan. Scan QR memakai kamera boleh nyata. Member/staff/e-money tetap tersedia, akun tamu/guest juga boleh parkir.

## Deploy ke Vercel

Repo ini sudah memakai Vercel Functions untuk API (`api/index.js`) dan Vite untuk frontend. Backend tetap menggunakan MySQL; database harus berada di layanan MySQL eksternal yang menerima koneksi TLS dari Vercel. MySQL lokal/XAMPP tidak dapat dipakai oleh deployment.

### 1. Siapkan database production

Buat database MySQL kosong khusus deployment. Import `database/parkiraja_mysql_vercel.sql` ke database tersebut; file ini tidak menjalankan `DROP DATABASE`, `CREATE DATABASE`, atau `USE PROJECT`. Jangan import file ini ke database yang sudah berisi data karena perintah `CREATE TABLE` akan gagal jika tabel telah ada. API tidak membuat tabel; ia hanya mengisi data awal ketika tabel sudah ada dan tabel lokasi masih kosong.

### 2. Environment Variables di Vercel

Di Project Settings → Environment Variables, atur untuk Production dan Preview:

```env
DB_CLIENT=mysql
MYSQL_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE
MYSQL_SSL=true
DB_CONNECTION_LIMIT=3
SESSION_SECRET=<random minimal 32 karakter>
```

`MYSQL_URL` harus berasal dari provider database Anda; encode karakter khusus username/password sebagai URL. Jika provider menyediakan host/user/password terpisah, kosongkan `MYSQL_URL` dan isi `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` serta `MYSQL_SSL=true`.

Jika login Firebase Google dipakai, tambahkan `FIREBASE_SERVICE_ACCOUNT_JSON` sebagai satu baris JSON service account dari Firebase. Jangan commit nilai rahasia ini. Project ID frontend dibaca dari `firebase-applet-config.json`.

Vercel akan memakai `npm run build` dan output `dist` dari `vercel.json`. API tersedia di origin yang sama, jadi `VITE_API_URL` dapat dikosongkan. `VITE_PUBLIC_URL` juga dapat dikosongkan agar QR memakai domain deployment yang sedang dibuka.

### 3. Import dan deploy

Hubungkan repository ke Vercel dengan root directory di root repo ini. Sebelum deploy, import `database/parkiraja_mysql_vercel.sql` ke database baru. Pastikan tabel dan trigger sudah tersedia. Setelah deploy, cek `/api/health`, lalu login ke demo dan lakukan alur tiket di Preview.

Catatan: Remote Demo lintas perangkat memakai penyimpanan memori proses untuk command bus; fungsi serverless tidak menjamin permintaan berikutnya berjalan pada instance yang sama. Sinkronisasi lintas perangkat memerlukan penyimpanan bersama sebelum fitur itu dapat diandalkan di production.

---

## 1. Siapkan MySQL XAMPP

1. Jalankan **Apache** dan **MySQL** di XAMPP Control Panel.
2. Buka **phpMyAdmin**: http://localhost/phpmyadmin
3. Klik **Import**, lalu pilih file:

   ```text
   D:\Bismillah\ParkirAja~ya\database\parkiraja_mysql.sql
   ```

4. Klik **Go / Import**. Skrip ini akan membuat database `PROJECT` beserta tabel dan data contoh.
   - Source of truth MySQL: `database\parkiraja_mysql.sql`
   - Jangan ubah file SQL untuk keperluan rombak UI.

---

## 2. Konfigurasi `.env`

Salin contoh konfigurasi di root project:

```powershell
copy .env.example .env
```

Pastikan isi `.env` untuk demo lokal adalah:

```env
PORT=3001
NODE_ENV=development
DB_CLIENT=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=PROJECT
```

Sesuaikan `MYSQL_PASSWORD` bila XAMPP MySQL Anda memakai password.  
Jika ingin memakai Cloud SQL/PostgreSQL lagi, kembalikan `DB_CLIENT=pg` dan isi variabel `SQL_*`.

---

## 3. Jalankan aplikasi

```powershell
npm install --legacy-peer-deps
npm run dev
```

Buka:

```text
http://localhost:3001
```

Port `3001` dipakai supaya tidak bentrok dengan aplikasi lain yang mungkin masih berjalan di port `3000`.  
`npm run dev` menjalankan backend Express **dan** Vite dalam satu proses.  
Jika tampilan tidak berubah setelah edit, lakukan **hard refresh** dengan `Ctrl + F5`.

### Satu perintah untuk semua (disarankan untuk demo)

```powershell
npm run dev:all
```

Perintah ini otomatis:
1. Mengecek MySQL di port `3306`.
2. Mencoba `Start-Service MySQL80` (butuh PowerShell **Run as Administrator**).
3. Jika service tidak bisa di-start, menjalankan **instance MySQL sementara** dari folder temp (data awal di-import dari `database/parkiraja_mysql.sql` bila belum ada).
4. Menjalankan backend Express + Vite di `http://localhost:3001`.

Tekan `Ctrl + C` untuk menghentikan semuanya. Instance sementara akan ikut mati.

---

## 4. Akses demo cepat (1 klik)

Di halaman beranda, gunakan panel **Pilih Peran Demo · 1 Klik**:

| Peran | Kredensial / kunci | Kegunaan demo |
| --- | --- | --- |
| Guest | tanpa akun | Parkir tanpa login, alur scan QR kamera |
| Member | `member_pvj` / `1234` | Diskon member 50% |
| Staff | `staffpvj01` / `1234` | Tarif khusus staff/dosen |
| E-Money | `FLAZZ-8801` | Gate-In memakai kartu Flazz |
| Tamu Aktif | `demo2` / `1234` | Karcis tamu yang sudah terparkir |
| Admin Pos | `pvj` / `1111` | Terminal kasir & validasi gate-out |

Switcher yang sama juga tersedia di bilah workspace saat mode Admin / HP Pengguna / Split aktif.

Alternatif manual: tombol **Login Admin**, atau **Masuk ID Member / Staff / Tamu** di hero. Simulasi Gate-In / Kartu E-Money ada di Remote Demo, bukan di menu HP Pengguna.

### Remote Simulasi ANPR
Panel **Remote Simulasi ANPR** ada di halaman landing pada kartu **1. Kontrol Demo**, terpisah dari form Gate-In. Pilih salah satu mode lalu klik **Jalankan Gate-In (ANPR)**:

| Mode | Efek |
| --- | --- |
| Manual | Form Gate-In terbuka dengan plat contoh `D 1892 AB` (bisa diketik ulang). |
| Kamera OCR | Kamera ANPR langsung terbuka; tombol **Baca Plat (OCR)** / **Simulasi Bacaan** tersedia di layar HP. |
| Sensor Gagal | Simulasi ANPR gagal baca: tiket tanpa plat dan menunggu verifikasi petugas pos. |

OCR berjalan di browser memakai Tesseract.js dan membutuhkan internet saat pertama kali (unduh model). Bila gagal, gunakan **Simulasi Bacaan** atau input manual.

### Remote Control Demo (semua simulasi)

Remote demo sengaja **dipisah dari layar HP Pengguna** supaya UI pengguna tetap bersih. Buka lewat:

- Landing → **Demo Command Center** → tab **04 · Remote Control**, atau
- Bilah workspace (mode Admin / HP Pengguna / Split) → tombol kuning **Remote Demo**.

Di workspace, remote muncul sebagai **jendela mengambang yang bisa di-drag** (geser bagian header). Background **tidak di-blur dan tidak digelap**, jadi halaman di belakangnya tetap terlihat & bisa dipakai. Panel tetap terbuka setelah tombol dipilih supaya bisa menjalankan beberapa skenario berturut-turut.

Panel ini punya **toggle ON/OFF**, switcher **Mobil / Motor / Sepeda**, dan tombol untuk seluruh alur:

| Grup | Tombol |
| --- | --- |
| 01 · Gate-In | Karcis QR (langsung), Tap E-Money, ANPR Kamera (OCR), ANPR Gagal → plat manual |
| 02 · Di dalam parkir | Tap In Zona, Tap Out Zona |
| 03 · Pos Gate-Out | Scan QR di Pos, Tap E-Money Pos, Bayar QRIS, Bayar E-Money |
| 04 · Admin / Darurat | Verifikasi Plat (ANPR gagal), Setujui Pos (konfirmasi scan), Gerbang Darurat |

Aksi admin otomatis menyiapkan sesi `pvj / 1111` bila belum login. HP Pengguna hanya menampilkan **hasil** alur (tiket, posisi, pembayaran, kartu ID) — tidak ada tombol simulasi tambahan di sana.

### Kartu ID Pengguna

Tombol **Akun Saya** di bilah atas HP Pengguna menampilkan identitas dalam bentuk **kartu ID digital** (nama, ID akun, status, plat, e-money, QR, dan tanggal berlaku). Bagian **FOTO** otomatis memakai ikon kendaraan yang sesuai:

| Kendaraan | Foto di kartu |
| --- | --- |
| Mobil | Ikon mobil |
| Motor | Ikon motor |
| Sepeda | Ikon sepeda |

Jenis foto diambil dari kendaraan pada **tiket aktif**. Tombol kecil **Mobil / Motor / Sepeda** di bawah kartu bisa dipakai untuk mengganti foto saat demo (pilihan tersimpan di browser). Berlaku untuk akun terdaftar, staff/dosen, ID sementara, maupun mode Guest.

### QR Bisa Dipindai HP Biasa

QR karcis dan QR kartu ID sekarang berisi **URL web**, bukan cuma teks kode. Jadi kamera bawaan HP (tanpa aplikasi ParkirAja) bisa memindai lalu membuka browser langsung:

| QR | Link yang dibuka | Efek di web |
| --- | --- | --- |
| QR karcis / struk | `/?qr=%23PA-xxxx` | Login otomatis sebagai tiket aktif, langsung ke tab Karcis |
| QR kartu ID | `/?id=<id-akun>` | Kartu ID digital langsung tampil |

QR lama yang berisi kode teks (`#PA-xxxx`) masih diterima oleh scanner dalam aplikasi. Supaya HP lain bisa membuka link-nya, jalankan dengan IP/domain yang bisa diakses HP:

```powershell
$env:VITE_PUBLIC_URL="http://192.168.1.5:3001"
npm run dev:all
```

Tanpa itu, QR memakai `window.location.origin` (misal `http://localhost:3001`) — hanya bisa dibuka di perangkat yang sama.

---

## 5. Alur presentasi yang disarankan

1. **Guest / E-Money** → Gate-In → ambil QR → Tap In zona → simpan catatan/foto posisi.
2. Pindah ke **Admin Pos** → lihat antrean Gate-In / verifikasi pos.
3. Kembali ke **HP Pengguna** → Tap Out → bayar → modal sukses + struk.
4. Tunjukkan **Split Terpisah** (layar lebar) untuk memperlihatkan Admin dan HP Pengunjung bersamaan.

Semua perubahan data masih memakai API yang sama. Tombol reset data demo tersedia di API admin (`POST /api/admin/reset-demo`) bila diperlukan.

---

## Catatan pengembangan

- Stack: React + Vite + Tailwind + lucide-react, backend Express + Drizzle ORM.
- Animasi UI memakai CSS + React state (`pa-fade-up`, `pa-toast-in`, `pa-live-dot`, dll). Tidak ada dependency animasi baru.
- File UI utama:
  - `frontend/src/App.jsx` — mode workspace + demo role switcher.
  - `frontend/src/components/MobileUserMode.jsx` — alur HP pengguna & modal Gate-In/pembayaran/sukses.
  - `frontend/src/components/DemoRoleSwitcher.jsx` — pengalih peran demo.
  - `frontend/src/components/admin/` — terminal Admin Desktop.
  - `frontend/src/components/landing/LandingPage.jsx` — beranda komersial + akses demo.
  - `frontend/src/index.css` — utilitas & animasi `pa-*`.
- Dibuat untuk keperluan demo AI Studio: https://ai.studio/apps/469a6b63-d41e-4645-b4d2-253ee56c9c78
