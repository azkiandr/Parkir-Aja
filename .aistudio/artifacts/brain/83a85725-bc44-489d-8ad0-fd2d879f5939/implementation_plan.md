# ParkirAja — Halaman Komersial Kemitraan & Portal Sistem Parkir

Rencana ini menyelaraskan halaman depan **ParkirAja** menjadi situs komersial dan portal masuk profesional bagi calon mitra pengelola gedung, pengunjung umum (**Mode Guest**), dan **Admin Lokasi**, dengan profil penggagas **Azkia Nadira (`zknadira@gmail.com`)** serta penyelesaian integrasi konsol **Admin Desktop** dan **HP Pengunjung**.

## Keputusan Desain & Produk yang Disepakati

> [!IMPORTANT]
> Seluruh poin berikut dikonfirmasi dari jawaban Anda pada tahap klarifikasi desain dan menjadi acuan utama pembangunan halaman depan serta alur aplikasi.

- **Arah Visual Halaman Depan**: Kombinasi gaya editorial hangat **sage–krem** (terinspirasi tata letak *NEXORA* dengan tipografi dua-nada yang tegas dan kartu sorotan bersih) dan **banner panorama arsitektural area parkir** lengkap dengan **bar akses cepat** di bagian bawah hero (terinspirasi referensi kedua).
- **Tentang Saya & Kontak Pengelola**: Menampilkan profil **Azkia Nadira** sebagai penggagas sistem **ParkirAja**, cerita visi digitalisasi parkir tanpa muter, tautan email langsung ke **`zknadira@gmail.com`**, serta formulir pesan & pengajuan kemitraan.
- **Akses Masuk Utama di Halaman Depan**: Menyediakan tiga aksi utama yang langsung terhubung ke aplikasi aktif — **Lihat Mode Guest**, **Login Admin**, dan **Ajukan Bermitra** — beserta pintasan ke simulasi Gate-In Karcis QR & Kartu E-Money/Flazz.
- **Fokus Penawaran Komersial Mitra**: Menonjolkan tiga kapabilitas inti sistem (**Deteksi Plat Otomatis ANPR**, **Pembayaran Kartu E-Money / Flazz & Digital**, dan **Navigasi Peta + Suara ke Zona Kosong**), disertai etalase lokasi aktif (*Mall Paris Van Java* dan *Kampus ITB Ganesha*) dan formulir kemitraan.

---

## 1. Gambaran Umum & Target Pengguna

- **Fungsi Utama**: Menjadi wajah komersial **ParkirAja** bagi pemilik mall, kampus, apartemen, atau pengelola gedung yang ingin bermitra, sekaligus pintu masuk interaktif ke simulasi **HP Pengunjung** (Mode Guest, Gate-In, E-Money/Flazz) dan **Terminal Admin Desktop**.
- **Target Audiens**:
  1. **Calon Mitra Pengelola Parkir**: Mempelajari alur sistem ANPR, integrasi E-Money/QRIS, dan mengajukan kemitraan ke **Azkia Nadira (`zknadira@gmail.com`)**.
  2. **Pengunjung / Pengendara (Mode Guest & Member)**: Mencoba cek slot tersedia atau masuk simulasi HP Pengunjung secara langsung.
  3. **Petugas & Admin Lokasi**: Masuk langsung ke Terminal Pos Gate-In, Kasir Gate-Out, Denah Zona, dan Laporan.

---

## 2. Pengalaman Pengguna & Desain Visual

### Alur Pengunjung Halaman Depan
1. **Top Bar 3-Zona Bersih**: Wordmark **ParkirAja** di kiri, tautan navigasi satu-baris di tengah (*Beranda · Keunggulan · Mitra Aktif · Tentang Saya · Kontak*), dan satu tombol aksi utama (*Bermitra Sekarang*) di kanan — tanpa badge berlebihan atau dropdown menumpuk.
2. **Hero Editorial & Panorama Lokasi**:
   - Judul dua-nada seimbang (*"Kelola Parkir Lebih Rapi"* + aksen sage/emas *"Tanpa Muter di Lapangan"*).
   - Panel visual panorama gedung/area parkir modern dengan lapisan scrim kontras tinggi, tombol utama (**Coba Mode Guest**, **Login Admin**, **Ajukan Bermitra**), serta kartu sorotan sistem aktif di sisi kanan.
   - **Bar Akses Cepat** horizontal tepat di tepi bawah hero untuk memilih lokasi (*Mall PVJ Bandung / Kampus ITB Ganesha*), jenis kendaraan (*Mobil / Motor / Sepeda*), atau langsung masuk simulasi (**Mode Guest**, **E-Money/Flazz**, **Admin Console**).
3. **Kapabilitas Inti untuk Calon Mitra (Asymmetric Bento Grid)**:
   - `01. Kamera Gerbang ANPR Otomatis`: Pembacaan plat nomor masuk dan verifikasi manual petugas saat sensor gagal.
   - `02. Integrasi Kartu E-Money / Flazz & QRIS`: Tap masuk, tap keluar pos, hingga pembayaran digital terpadu yang memblokir pelunasan jika belum scan pos keluar.
   - `03. Navigasi Zona & Find My Vehicle`: Panduan rute peta 2D + suara, dan penyimpanan lokasi tiang/catatan kendaraan.
4. **Etalase Lokasi Mitra & Alur Kerja**: Menampilkan lokasi percontohan yang langsung terhubung ke data database nyata (jumlah zona & tarif aktif) beserta 4 tahap ringkas alur sistem (*Gate-In → Navigasi Zona → Find My Vehicle → Scan Pos & Bayar*).
5. **Tentang Penggagas & Formulir Kemitraan / Kontak**:
   - Kartu profil **Azkia Nadira** — Penggagas & Pengembang Sistem **ParkirAja**, visi solusi parkir modern, dan kontak langsung **`zknadira@gmail.com`**.
   - Formulir **Pengajuan Kemitraan** dan **Kirim Pesan** yang tersimpan ke server dan menampilkan notifikasi konfirmasi instan plus pintasan `mailto:zknadira@gmail.com`.
6. **Footer Tenang & Terstruktur**: Wordmark, pintasan mode aplikasi (*Beranda, HP Pengunjung, Admin Desktop, Split*), dan detail kontak resmi **Azkia Nadira (`zknadira@gmail.com`)** di Bandung.

### Identitas Visual, Palet Warna & Tipografi
- **Arah Estetika**: Editorial Komersial Hangat (*Warm Ivory–Sage–Charcoal*), menggabungkan keteraturan nuansa krem-sage dari referensi pertama dan ketegasan kartu panorama dari referensi kedua.
- **Palet Warna (Disiplin 60-30-10)**:
  - *60% Latar Kanvas*: `#F7F5F0` (Warm Ivory) & `#FFFFFF` (Crisp Surface).
  - *30% Struktur & Sekunder*: `#DCEFE5` (Soft Sage), `#263746` (Deep Charcoal Slate), `#617181` (Muted Slate), border tipis `rgba(38,55,70,0.10)`.
  - *10% Aksen Aksi*: `#2F8F68` (Forest Sage Green untuk CTA utama) dan `#D9A928` (Warm Gold untuk sorotan mitra & kartu E-Money/Flazz).
- **Tipografi**:
  - *Display / Headline*: `Plus Jakarta Sans` (`clamp(2.25rem, 4vw, 3.75rem)`, `text-wrap: balance`, `tracking-tight`).
  - *Body Prose*: `DM Sans` (`15px–16px`, line-height `1.6`).
  - *Angka & Tarif*: `JetBrains Mono` dengan `tabular-nums` agar semua nominal & metrik sejajar rapi.
- **Aset Visual Khusus**: Menghasilkan foto arsitektural area parkir mall modern, ilustrasi gerbang ANPR/E-Money pintar, serta potret profesional untuk bagian Tentang Saya (**Azkia Nadira**) menggunakan generator gambar internal agar tidak bergantung pada URL eksternal.

---

## 3. Keputusan Produk & Trade-Off

1. **Modal Akses Cepat Admin & Pengunjung dari Tombol Hero**:
   - *Pilihan*: Tombol di Hero (**Mode Guest**, **Login Admin**, **Bermitra**) langsung memicu mode workspace terkait atau membuka panel akses ringkas, sementara form login penuh tidak memenuhi area pandang pertama.
   - *Alasan*: Menjaga kesan halaman depan tetap seperti situs komersial B2B profesional layaknya dua referensi desain, tidak penuh kotak input teknis saat pertama kali dibuka.
   - *Alternatif*: Meletakkan form login besar di hero (ditolak karena membuat tampilan depan terasa seperti halaman admin internal, bukan etalase kemitraan).
2. **Dual-Channel Kontak (Database + Email `zknadira@gmail.com`)**:
   - *Pilihan*: Setiap pengajuan kemitraan dan pesan kontak disimpan ke log sistem via API backend sekaligus menyediakan tautan langsung ke **`zknadira@gmail.com`**.
   - *Alasan*: Calon mitra melihat respons real-time dan data tercatat di admin, sementara pemilik (**Azkia Nadira**) tetap bisa dihubungi langsung melalui email pribadinya.

---

## 4. Arsitektur Aplikasi & Aliran Data

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Top Navigation Header                           │
│   [ParkirAja]     [Beranda · Keunggulan · Mitra · Tentang · Kontak]     │
│                   [Aksi Utama: Bermitra / Switch Mode]                  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────┐
          ▼                         ▼                         ▼
┌───────────────────┐     ┌───────────────────┐     ┌───────────────────┐
│  Landing Komersial│     │  HP Pengunjung    │     │   Admin Desktop   │
│  ─────────────────│     │  ─────────────────│     │  ───────────────  │
│  • Hero + Bar     │────▶│  • Greeting Mode  │     │  • Dashboard &    │
│    Akses Cepat    │     │  • Navigasi (Wait │     │    Antrean Aktif  │
│  • Keunggulan     │     │    Mulai Rute)    │     │  • Gate-In ANPR   │
│    (ANPR/E-Money/ │     │  • Find My Vehicle│     │  • Pos Kasir Out  │
│    Navigasi Zona) │     │  • Karcis & Bayar │     │  • Denah & Zona   │
│  • Profil Azkia   │     │    (E-Money + QRIS│     │  • Staff, Member &│
│    Nadira & Form  │     │    wajib Scan Pos)│     │    Riwayat Paket  │
│    Kemitraan      │     └─────────┬─────────┘     └─────────┬─────────┘
└─────────┬─────────┘               │                         │
          │                         ▼                         ▼
          └──────────────▶  Express REST API + Drizzle ORM (PostgreSQL / MySQL)
```

### Penyelesaian Integrasi yang Masih Berjalan
- **Modul Konsol Admin & Akar Aplikasi**: Melengkapi komponen terpisah untuk konsol admin (*Staff & Transaksi Member, Pengaturan Tarif, Riwayat & Ekspor CSV, serta Modal Pos Kasir dengan opsi Kartu E-Money/Flazz*) dan menghubungkannya dengan `App.jsx`.
- **Halaman Depan & Footer**: Memperbarui tampilan landing dan footer agar mencerminkan identitas **Azkia Nadira (`zknadira@gmail.com`)**, visual panorama baru, dan alur tombol **Mode Guest / Login Admin / Bermitra**, lalu memverifikasi build, lint, dan uji fungsi API secara menyeluruh.
