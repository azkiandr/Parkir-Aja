DROP DATABASE IF EXISTS PROJECT;

/***************************************************/
/* PROJECT DATABASE DESIGN THINKING - PARKIRAJA */
/***************************************************/
CREATE DATABASE PROJECT;
USE PROJECT;


/***************************************************/
/* 1. TABEL LOKASI & AKUN PETUGAS ADMIN PER LOKASI */
/***************************************************/
CREATE TABLE lokasi_parkir (
	/*LOKASI TERKAIT*/
	id_lokasi 			INT AUTO_INCREMENT PRIMARY KEY,
    kategori_lokasi 	VARCHAR(30) NOT NULL,
    nama_lokasi 		VARCHAR(100) NOT NULL,
    alamat_lokasi		VARCHAR(150) NOT NULL,
    
    /*TARIF KENDARAAN*/
    tarif_mobil 	INT NOT NULL DEFAULT 0 ,
	tarif_motor 	INT NOT NULL DEFAULT 0 ,
	tarif_sepeda 	INT NOT NULL DEFAULT 0 ,
    
    /*AKUN ADMIN*/
    username_admin 	VARCHAR(30) NOT NULL UNIQUE,
    pin_admin 		VARCHAR(20) NOT NULL,
    
    /*TARIF KENDARAAN > KHUSUS STAFF & DOSEN*/
    tarif_mobil_staff 	INT NOT NULL DEFAULT 0,
    tarif_motor_staff 	INT NOT NULL DEFAULT 0,
    tarif_sepeda_staff 	INT NOT NULL DEFAULT 0
);


/***********************************/
/* 2. TABEL ZONA PARKIR PER LOKASI */
/***********************************/
CREATE TABLE zona_parkir (
	/*ZONA TERKAIT*/
	id_zona 				INT AUTO_INCREMENT PRIMARY KEY,
    id_lokasi 				INT NOT NULL,
    nama_kawasan_lantai		VARCHAR(60) NOT NULL,
    nama_zona 				VARCHAR(50) NOT NULL,
    area_dekat 				VARCHAR(100) NOT NULL,
    arah_find_my 			VARCHAR(255) NOT NULL,
    khusus_staff 			TINYINT NOT NULL DEFAULT 0, -- 0 = Umum, 1 = Khusus Staff/Dosen
    
    /*KAPASITAS KENDARAAN*/
    kapasitas_mobil 		INT NOT NULL DEFAULT 0,
    terisi_mobil 			INT NOT NULL DEFAULT 0,
    kapasitas_motor 		INT NOT NULL DEFAULT 0,
    terisi_motor 			INT NOT NULL DEFAULT 0,
    kapasitas_sepeda 		INT NOT NULL DEFAULT 0,
    terisi_sepeda 			INT NOT NULL DEFAULT 0,
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) REFERENCES lokasi_parkir (id_lokasi)
);


/****************************************/
/* 3. TABEL AKUN ID TETAP (STAFF/DOSEN) */
/****************************************/
CREATE TABLE akun_staff (
    id_staff 			INT AUTO_INCREMENT PRIMARY KEY,
    id_lokasi			INT NOT NULL,
    username_staff 		VARCHAR(30) NOT NULL UNIQUE,
    pin_staff 			VARCHAR(20) NOT NULL,
    nama_pemilik 		VARCHAR(100) NOT NULL,
    jabatan_pemilik 	VARCHAR(50) NOT NULL,
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) REFERENCES lokasi_parkir (id_lokasi)
);

/************************/
/* 4. TABEL AKUN ID TETAP (PENGUNJUNG & MEMBER) */
/***********************/
CREATE TABLE akun_pengguna (
	/*AKUN PENGGUNA LOGIN*/
	id_pengguna			INT AUTO_INCREMENT PRIMARY KEY,
    firebase_uid		VARCHAR(128) NULL UNIQUE,
    username_pengguna	VARCHAR(30) NOT NULL UNIQUE,
    pin_pengguna		VARCHAR(20) NOT NULL,
    
    /*DATA DIRI > AKUN PENGGUNA LOGIN*/
    nama_lengkap			VARCHAR(100) NOT NULL,
	no_hp					VARCHAR(20) NOT NULL,
    plat_nomor_kendaraan	VARCHAR(20) NOT NULL UNIQUE,
    uid_money				VARCHAR(50) NOT NULL,
    status_akun				VARCHAR(30) NOT NULL DEFAULT 'Biasa',	-- Status Member = 'Biasa', "Member Bulanan', 'Member Tahunan'
    
    /*HARGA KHUSUS > AKUN PENGGUNA LOGIN*/
    id_lokasi_langganan 	INT NULL,                             	-- NULL jika 'Biasa', atau ID lokasi jika Member
    diskon_persen       	INT NOT NULL DEFAULT 10,              	-- 10% (akun biasa) atau 50% (member di lokasi langganan)
    berlaku_sampai      	DATE NULL,

    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi_langganan) REFERENCES lokasi_parkir (id_lokasi)
);


/************************/
/* 5. TABEL PAKET MEMBER */
/***********************/
CREATE TABLE paket_member (
    id_paket 			INT AUTO_INCREMENT PRIMARY KEY,
    id_lokasi 			INT NOT NULL,
    nama_paket 			VARCHAR(50) NOT NULL, 	-- 'Member Bulanan' atau 'Member Tahunan'
    durasi_hari 		INT NOT NULL,        	-- 30 (untuk bulanan) atau 365 (untuk tahunan)
    harga_paket 		INT NOT NULL,
    diskon_persen 		INT NOT NULL DEFAULT 50,
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) REFERENCES lokasi_parkir (id_lokasi)
);


/**********************************************/
/* 6. TABEL TRANSAKSI PEMBELIAN MEMBER (BARU) */
/**********************************************/
CREATE TABLE transaksi_member (
    /*TRANSAKSI*/
    id_transaksi_member 	INT AUTO_INCREMENT PRIMARY KEY,
    id_pengguna 			INT NOT NULL,
    id_paket 				INT NOT NULL,
    id_lokasi 				INT NOT NULL,
    
    /*PEMBAYARAN MEMBER*/
    metode_bayar 			VARCHAR(30) NOT NULL,
    total_bayar 			INT NOT NULL,
    tanggal_transaksi 		DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    /*MASA BERLAKU*/
    berlaku_mulai 			DATE NOT NULL,
    berlaku_hingga 			DATE NOT NULL,
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_pengguna) 	REFERENCES akun_pengguna	(id_pengguna),
    FOREIGN KEY (id_paket) 		REFERENCES paket_member		(id_paket),
    FOREIGN KEY (id_lokasi) 	REFERENCES lokasi_parkir	(id_lokasi)
    
);


/***************************************************/
/* 7. TABEL TIKET PARKIR & ARISP TRANSAKSI */
/*************************************************/
CREATE TABLE tiket_parkir (
    id_tiket 				INT AUTO_INCREMENT PRIMARY KEY,
    kode_tiket				VARCHAR(20) NOT NULL UNIQUE,
	id_pengguna				INT NULL,
    id_staff				INT NULL,								-- Staff dan Dosen
    uid_money				VARCHAR(50) NULL,
    id_lokasi 				INT NOT NULL,
    id_zona 				INT NULL,               				-- Kosong (NULL) saat baru Gate In / Tanpa Tap
    
    /*PENGUNJUNG*/
    catatan_posisi_by_user	VARCHAR(150) NULL,
    jenis_kendaraan 		VARCHAR(20) NOT NULL,   				-- 'Mobil', 'Motor', 'Sepeda'
    plat_nomor 				VARCHAR(20) NULL,						-- NULL Untuk Sepeda
    peran_pengunjung 		VARCHAR(20) NOT NULL DEFAULT 'Umum', 	-- 'Umum' atau 'Staff'
    kategori_pengunjung		VARCHAR(20) NOT NULL DEFAULT 'Umum',	-- 'Umum', 'Member', atau 'Staff' (TAMBAHAN)
    
    /*SISTEM PARKIR*/
    jumlah_tap 				INT NOT NULL DEFAULT 0,      			-- 0 = Gate In, 1 = Tap In, 2 = Tap Out
    id_sementara 			VARCHAR(30) NULL,         				-- Di-reset NULL saat keluar (untuk Umum)
    pin_sementara			VARCHAR(20) NULL,         				-- Di-reset NULL saat keluar (untuk Umum)
    sudah_scan_pos 			TINYINT(1) NOT NULL DEFAULT 0, 			-- 0 = Belum Scan, 1 = Sudah Scan Pos
    peringatan_gatein		VARCHAR(100) NULL,						-- Pesan peringatan saat masuk (TAMBAHAN)
    waktu_masuk_gatein 		DATETIME NOT NULL,
    waktu_keluar_gateout 	DATETIME NULL,
    status_parkir 			VARCHAR(30) NOT NULL,     				-- 'Menunggu Verifikasi Pos', 'Antre Masuk', 'Terparkir', 'Antre Keluar', 'Lunas', 'Darurat'
    tipe_keluar 			VARCHAR(40) NOT NULL DEFAULT 'Normal',	-- 'Normal', 'Tanpa Tap In Zona', 'Tanpa Tap Out Zona', 'Darurat'
   
	/*PEMBAYARAN*/
	metode_bayar 			VARCHAR(30) NOT NULL DEFAULT '-',
    total_bayar 			INT NOT NULL DEFAULT 0,
    uang_diterima 			INT NOT NULL DEFAULT 0,
    uang_kembalian 			INT NOT NULL DEFAULT 0,
    catatan_darurat			VARCHAR(150) NULL,
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) 	REFERENCES lokasi_parkir	(id_lokasi),
    FOREIGN KEY (id_zona) 		REFERENCES zona_parkir		(id_zona),
    FOREIGN KEY (id_pengguna) 	REFERENCES akun_pengguna	(id_pengguna),
    FOREIGN KEY (id_staff) 		REFERENCES akun_staff		(id_staff)

);


/*************************************************/
/* 8. TABEL LAPORAN PENGUNJUNG & BALASAN PETUGAS */
/*************************************************/
CREATE TABLE laporan_pengunjung (
    /*PELAPOR*/
    id_laporan 			INT AUTO_INCREMENT PRIMARY KEY,
    id_lokasi 			INT NOT NULL,
    id_zona 			INT NULL,
    kode_tiket 			VARCHAR(20) NULL,
    jenis_kendaraan 	VARCHAR(20) NOT NULL,
    plat_nomor 			VARCHAR(20) NULL,                            	-- Dibuat NULL (mengakomodasi sepeda/tanpa plat)
    
    /*LAPORAN*/
    jenis_kendala 		VARCHAR(80) NOT NULL,
    isi_laporan 		VARCHAR(255) NOT NULL,                      	-- Wajib diisi (tidak boleh kosong)
    balasan_petugas 	VARCHAR(255) NULL,                      		-- Boleh kosong saat awal laporan masuk
    status_laporan 		VARCHAR(20) NOT NULL DEFAULT 'Menunggu', 		-- 'Menunggu', 'Dibalas', 'Selesai'
    waktu_lapor 		DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,    -- Wajib tercatat waktunya secara otomatis
    
    /*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) 	REFERENCES lokasi_parkir	(id_lokasi),
	FOREIGN KEY (id_zona) 		REFERENCES zona_parkir		(id_zona),
    FOREIGN KEY (kode_tiket) 	REFERENCES tiket_parkir		(kode_tiket)
);


/***************************************************/
/* 9. TABEL SYSTEM EVENT LOG (UNTUK TAB LOG ADMIN) */
/***************************************************/
CREATE TABLE log_aktivitas (
    id_log 				INT AUTO_INCREMENT PRIMARY KEY,
    id_lokasi 			INT NOT NULL,
    kategori_log 		VARCHAR(30) NOT NULL,
    pesan_log 			VARCHAR(255) NOT NULL,
    waktu_log 			DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
	/*FOREIGN KEY*/
    FOREIGN KEY (id_lokasi) REFERENCES lokasi_parkir(id_lokasi)
);


/*****************************************************/
/* 10. TABEL USERS (SINKRONISASI LOGIN WEB / AUTH)   */
/*****************************************************/
CREATE TABLE users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    uid             VARCHAR(128) NOT NULL UNIQUE,
    email           VARCHAR(150) NOT NULL,
    display_name    VARCHAR(100) NULL,
    role            VARCHAR(30) NOT NULL DEFAULT 'pengguna',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);




/****************************************************************************************************************************/
/************************************************** BATAS TABLE DAN TRIGGER **************************************************/
/****************************************************************************************************************************/




/*************************************************************/
/* 10. TRIGGER OTOMATIS SINKRONISASI KAPASITAS ZONA (+1 / -1)*/
/*************************************************************/

DELIMITER //

/*TRIGGER INSERT TIKET (Jika ada tiket langsung masuk berstatus 'Terparkir')*/
CREATE TRIGGER trigger_slot_tiket_insert AFTER INSERT ON tiket_parkir
FOR EACH ROW
BEGIN
    IF NEW.id_zona IS NOT NULL AND NEW.status_parkir = 'Terparkir' THEN
        IF NEW.jenis_kendaraan = 'Mobil' THEN
            UPDATE zona_parkir SET terisi_mobil = terisi_mobil + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF NEW.jenis_kendaraan = 'Motor' THEN
            UPDATE zona_parkir SET terisi_motor = terisi_motor + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF NEW.jenis_kendaraan = 'Sepeda' THEN
            UPDATE zona_parkir SET terisi_sepeda = terisi_sepeda + 1 WHERE id_zona = NEW.id_zona;
        END IF;
    END IF;
END //


/*TRIGGER UPDATE TIKET (TAP IN ZONA/TAP OUT ZONA)*/
CREATE TRIGGER trigger_slot_tiket_update AFTER UPDATE ON tiket_parkir
FOR EACH ROW
BEGIN
    -- Kasus A: Baru masuk zona (Sebelumnya id_zona NULL, sekarang terisi & status Terparkir)
    IF OLD.id_zona IS NULL AND NEW.id_zona IS NOT NULL AND NEW.status_parkir = 'Terparkir' THEN
        IF NEW.jenis_kendaraan = 'Mobil' THEN
            UPDATE zona_parkir SET terisi_mobil = terisi_mobil + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF NEW.jenis_kendaraan = 'Motor' THEN
            UPDATE zona_parkir SET terisi_motor = terisi_motor + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF NEW.jenis_kendaraan = 'Sepeda' THEN
            UPDATE zona_parkir SET terisi_sepeda = terisi_sepeda + 1 WHERE id_zona = NEW.id_zona;
        END IF;
    END IF;
    
    -- Kasus A2: Pindah zona saat masih berstatus Terparkir (-1 zona lama, +1 zona baru)
    IF OLD.id_zona IS NOT NULL AND NEW.id_zona IS NOT NULL AND OLD.id_zona <> NEW.id_zona
       AND OLD.status_parkir = 'Terparkir' AND NEW.status_parkir = 'Terparkir' THEN
        IF OLD.jenis_kendaraan = 'Mobil' THEN
            UPDATE zona_parkir SET terisi_mobil = GREATEST(0, terisi_mobil - 1) WHERE id_zona = OLD.id_zona;
            UPDATE zona_parkir SET terisi_mobil = terisi_mobil + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Motor' THEN
            UPDATE zona_parkir SET terisi_motor = GREATEST(0, terisi_motor - 1) WHERE id_zona = OLD.id_zona;
            UPDATE zona_parkir SET terisi_motor = terisi_motor + 1 WHERE id_zona = NEW.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Sepeda' THEN
            UPDATE zona_parkir SET terisi_sepeda = GREATEST(0, terisi_sepeda - 1) WHERE id_zona = OLD.id_zona;
            UPDATE zona_parkir SET terisi_sepeda = terisi_sepeda + 1 WHERE id_zona = NEW.id_zona;
        END IF;
    END IF;

    -- Kasus B: Keluar dari zona / selesai parkir (Sebelumnya 'Terparkir', sekarang 'Lunas'/'Antre Keluar'/'Darurat')
    IF OLD.status_parkir = 'Terparkir' AND NEW.status_parkir <> 'Terparkir' AND OLD.id_zona IS NOT NULL THEN
        IF OLD.jenis_kendaraan = 'Mobil' THEN
            UPDATE zona_parkir SET terisi_mobil = GREATEST(0, terisi_mobil - 1) WHERE id_zona = OLD.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Motor' THEN
            UPDATE zona_parkir SET terisi_motor = GREATEST(0, terisi_motor - 1) WHERE id_zona = OLD.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Sepeda' THEN
            UPDATE zona_parkir SET terisi_sepeda = GREATEST(0, terisi_sepeda - 1) WHERE id_zona = OLD.id_zona;
        END IF;
    END IF;
END //

/*TRIGGER DELETE TIKET (BUAT DELETE TOTAL)*/
CREATE TRIGGER trigger_slot_tiket_delete AFTER DELETE ON tiket_parkir
FOR EACH ROW
BEGIN
    IF OLD.status_parkir = 'Terparkir' AND OLD.id_zona IS NOT NULL THEN
        IF OLD.jenis_kendaraan = 'Mobil' THEN
            UPDATE zona_parkir SET terisi_mobil = GREATEST(0, terisi_mobil - 1) WHERE id_zona = OLD.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Motor' THEN
            UPDATE zona_parkir SET terisi_motor = GREATEST(0, terisi_motor - 1) WHERE id_zona = OLD.id_zona;
        ELSEIF OLD.jenis_kendaraan = 'Sepeda' THEN
            UPDATE zona_parkir SET terisi_sepeda = GREATEST(0, terisi_sepeda - 1) WHERE id_zona = OLD.id_zona;
        END IF;
    END IF;
END //


DELIMITER ;

/****************************************************************************************************************************/
/************************************************** BATAS TRIGGER DAN INSERT *********************/
/****************************************************************************************************************************/


/*************************/
/* DATA PARKIRAN LENGKAP */
/*************************/
INSERT INTO lokasi_parkir (
	/*LOKASI PARKIRAN*/
    kategori_lokasi,
	nama_lokasi, 
    alamat_lokasi, 
    tarif_mobil,
    tarif_motor, 
    tarif_sepeda, 
    username_admin, 
    pin_admin,
    
     /*TARIF KHUSUS STAFF & DOSEN */
    tarif_mobil_staff,
    tarif_motor_staff,
    tarif_sepeda_staff
)
VALUES    
/***** Lokasi Parkir Terafiliasi *****/    
('Mall'		, 'Mall Paris Van Java (PVJ)'	, 'Jl. Sukajadi No.131-139, Bandung', 5000, 3000, 1000, 'pvj', '1111', 3000, 2000, 0),
('Kampus'	, 'Kampus ITB Ganesha'			, 'Jl. Ganesa No.10, Bandung'		, 3000, 2000, 1000, 'itb', '2222', 0, 0, 0);


/*********************************************/
/* DATA LOKASI ZONA PARKIRAN PVJ TERAFILIASI */
/*********************************************/
/*** (id_lokasi = 1) = Zona PVJ ***/
INSERT INTO zona_parkir (
	/*ZONA PARKIRAN PVJ*/
    id_lokasi,
    nama_kawasan_lantai,
    nama_zona,
    area_dekat,
    arah_find_my,
    khusus_staff,
    
    /*KAPASITAS ZONA KENDARAAN PVJ*/
    kapasitas_mobil,
    terisi_mobil,
    kapasitas_motor,
    terisi_motor,
    kapasitas_sepeda,
    terisi_sepeda
) 
VALUES
/*Lantai 1 PVJ = Resort Level*/
/* id_zona = 1 */	(1, 'Lantai 1 (RL)', 'Zona 1A', 'Zara'			, 'Keluar area Zara menuju pintu akses parkir Lantai 1 (Resort Level) ke Zona 1A.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 2 */	(1, 'Lantai 1 (RL)', 'Zona 1B', 'H&M'			, 'Dari depan H&M keluar ke jalur taman Resort Level menuju Zona 1B.'				, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 3 */	(1, 'Lantai 1 (RL)', 'Zona 1C', 'Nike'			, 'Dari toko Nike menuju koridor tengah Resort Level ke Zona 1C.'					, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 4 */	(1, 'Lantai 1 (RL)', 'Zona 1D', 'Uniqlo'		, 'Keluar pintu samping Uniqlo mengarah ke blok Zona 1D Lantai 1.'					, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 5 */	(1, 'Lantai 1 (RL)', 'Zona 1E', 'Gyu-Kaku'		, 'Dari Gyu-Kaku jalan ke sisi kanan koridor Lantai 1 menuju Zona 1E.'				, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 6 */	(1, 'Lantai 1 (RL)', 'Zona 1F', 'Pepper Lunch'	, 'Dari Pepper Lunch lurus ke pintu akses Lantai 1 menuju Zona 1F.'					, 0, 20, 0, 20, 0, 20, 0),
/*Lantai 2 PVJ = Sky Level*/
/* id_zona = 7 */	(1, 'Lantai 2 (SL)', 'Zona 2A', 'CGV Cinemas'					, 'Keluar lobi CGV Cinemas menuju lift parkir Lantai 2 (Sky Level) ke Zona 2A.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 8 */	(1, 'Lantai 2 (SL)', 'Zona 2B', 'Funtopia'						, 'Dari area Funtopia jalan ke sisi timur Sky Level menuju Zona 2B.'			, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 9 */	(1, 'Lantai 2 (SL)', 'Zona 2C', 'PVJ Carnival'					, 'Dari PVJ Carnival ikuti papan arah parkir Lantai 2 menuju Zona 2C.'			, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 10 */	(1, 'Lantai 2 (SL)', 'Zona 2D', 'Celebrity Fitness'				, 'Keluar dari Celebrity Fitness ambil pintu parkir Sky Level Barat ke Zona 2D.', 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 11 */	(1, 'Lantai 2 (SL)', 'Zona 2E', 'Gardenice Ice Skating Indoor'	, 'Dari Gardenice Ice Skating ikuti koridor Sky Level ke Zona 2E.'				, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 12 */	(1, 'Lantai 2 (SL)', 'Zona 2F', 'Lactasari'						, 'Dari taman Lactasari menuju jalur parkir Lantai 2 Zona 2F.'					, 0, 20, 0, 20, 0, 20, 0),
/*Basement 1 PVJ = Glamour Level*/
/* id_zona = 13 */	(1, 'Basement 1 (GL)', 'Zona B1-A', 'Gramedia'		, 'Dari Gramedia (Glamour Level) ikuti eskalator ke Basement 1 Zona B1-A.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 14 */	(1, 'Basement 1 (GL)', 'Zona B1-B', 'Miniso Land'	, 'Dari Miniso Land menuju pintu parkir Glamour Level ke Zona B1-B.'		, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 15 */	(1, 'Basement 1 (GL)', 'Zona B1-C', 'Guardian'		, 'Dari Guardian ambil jalur kiri lobi menuju Basement 1 Zona B1-C.'		, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 16 */	(1, 'Basement 1 (GL)', 'Zona B1-D', 'Skechers'		, 'Dari toko Skechers turun ke pintu akses parkir Basement 1 Zona B1-D.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 17 */	(1, 'Basement 1 (GL)', 'Zona B1-E', 'Levi''s'		, 'Dari toko Levi''s menuju lift Glamour Level ke Basement 1 Zona B1-E.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 18 */	(1, 'Basement 1 (GL)', 'Zona B1-F', 'Kidz Station'	, 'Dari Kidz Station ke lorong parkir Basement 1 Zona B1-F.'				, 0, 20, 0, 20, 0, 20, 0),
/*Basement 2 PVJ = Carrefour Level*/
/* id_zona = 19 */	(1, 'Basement 2 (CL)', 'Zona B2-A', 'ATM Centre'	, 'Dari ATM Centre Concourse Level keluar pintu parkir Basement 2 Zona B2-A.'	, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 20 */	(1, 'Basement 2 (CL)', 'Zona B2-B', 'Optic Melawai'	, 'Dari Optic Melawai lurus menuju area parkir Basement 2 Zona B2-B.'			, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 21 */	(1, 'Basement 2 (CL)', 'Zona B2-C', 'Kidzoona'		, 'Dari Kidzoona ikuti lorong Concourse ke Basement 2 Zona B2-C.'				, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 22 */	(1, 'Basement 2 (CL)', 'Zona B2-D', 'Timezone'		, 'Keluar area Timezone ke sisi barat parkiran Basement 2 Zona B2-D.'			, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 23 */	(1, 'Basement 2 (CL)', 'Zona B2-E', 'AEON'			, 'Dari kasir AEON dorong troli ke pintu parkir Basement 2 Zona B2-E.'			, 0, 20, 0, 20, 0, 20, 0),
/* id_zona = 24 */	(1, 'Basement 2 (CL)', 'Zona B2-F', 'Solaria'		, 'Dari Solaria menuju pintu parkir timur Basement 2 Zona B2-F.'				, 0, 20, 0, 20, 0, 20, 0);


/*********************************************/
/* DATA LOKASI ZONA PARKIRAN ITB TERAFILIASI */
/*********************************************/
/*** (id_lokasi = 2) = Zona ITB ***/
INSERT INTO zona_parkir (
	/*ZONA PARKIRAN ITB*/
    id_lokasi, 
    nama_kawasan_lantai, 
    nama_zona, 
    area_dekat, 
    arah_find_my, 
    khusus_staff, 
    
    /*KAPASITAS ZONA KENDARAAN ITB*/
    kapasitas_mobil, 
    terisi_mobil, 
    kapasitas_motor, 
    terisi_motor, 
    kapasitas_sepeda, 
    terisi_sepeda
) 
VALUES
/* Kawasan Area Kampus ITB */
/* id_zona = 25 */	(2, 'Kawasan Sabuga & FSRD ITB'						, 'Parkiran Umum 1'			, 'Sabuga, Gedung CADL(FSRD)'					, 'Dari area Sabuga ikuti jalur keluar sisi utara ke Parkiran Umum 1.'			, 0, 50, 0, 100, 0, 30, 0),
/* id_zona = 26 */	(2, 'Kawasan Gerbang Utama & FTSL / SAPPK ITB'		, 'Parkiran Umum 2'			, 'Masjid Salman, Gedung Teknik Sipil (FTSL)'	, 'Dari pelataran Masjid Salman menuju area parkir Umum 2.'						, 0, 50, 0, 100, 0, 30, 0),
/* id_zona = 27 */	(2, 'Kawasan Perpustakaan Pusat & SBM ITB'			, 'Parkiran Umum 3'			, 'Perpustakaan Pusat, Gedung Labtek XIX (SBM)'	, 'Keluar Perpustakaan Pusat belok ke koridor parkir Umum 3.'					, 0, 50, 0, 100, 0, 30, 0),
/* id_zona = 28 */	(2, 'Kawasan Labtek Kembar (STEI, FTI & FMIPA) ITB'	, 'Parkiran Umum 4'			, 'Gedung Labtek V, VI, VII, VIII'				, 'Dari gedung Labtek jalan ke pelataran Umum 4.'								, 0, 50, 0, 100, 0, 30, 0),
/* id_zona = 29 */	(2, 'Kawasan Gedung Riset ITB'						, 'Parkiran Staff & Dosen 1', 'Gedung Fakultas & Riset Khusus'				, 'Khusus Staff/Dosen: keluar Gedung Riset Khusus langsung ke Parkiran Staff 1.', 1, 50, 0, 100, 0, 30, 0),
/* id_zona = 30 */	(2, 'Kawasan Rektorat & Campus Center ITB'			, 'Parkiran Staff & Dosen 2', 'Gedung Rektorat, Dekanat, Aula'				, 'Khusus Staff/Dosen: dari Rektorat ke sisi barat Parkiran Staff 2.'			, 1, 50, 0, 100, 0, 30, 0);


/*******************************/
/* DEMO = AKUN STAFF/DOSEN ITB */
/*******************************/
INSERT INTO akun_staff (
	id_lokasi, 
    username_staff, 
    pin_staff, 
    nama_pemilik, 
    jabatan_pemilik
) 
VALUES
/* Demo = Akun ID Staff & Dosen*/
(1, 'staffpvj01', '1234', 'Azkia Nadira', 'Manager PVJ'),
(2, 'dosen01', '1234', 'Dr. Budi Santoso', 'Dosen ITB');


/*************************************/
/* DEMO = AKUN PENGGUNA & MEMBERSHIP */
/*************************************/
INSERT INTO akun_pengguna (
    /*DATAAKUN PENGGUNA*/
    username_pengguna, 
    pin_pengguna, 
    nama_lengkap, 
    no_hp, 
    plat_nomor_kendaraan, 
    uid_money, 
    status_akun, 
    
    /*LANGGANAN & DISKON*/
    id_lokasi_langganan, 
    diskon_persen, 
    berlaku_sampai
) 
VALUES
('user_biasa', '1234', 'Rina Melati'	, '081234567890', 'D 1111 RRR', 'EMONEY-001', 'Biasa'			, NULL	, 10, NULL),
('member_pvj', '1234', 'Andi Pratama'	, '081298765432', 'D 2222 AAA', 'EMONEY-002', 'Member Bulanan'	, 1		, 50, '2026-12-31'),
('member_itb', '1234', 'Siti Rahma'		, '081355556666', 'D 3333 SSS', 'EMONEY-003', 'Member Tahunan'	, 2		, 50, '2027-11-23');


/******************************/
/* DEMO = DAFTAR PAKET MEMBER */
/******************************/
INSERT INTO paket_member (
    id_lokasi, 
    nama_paket, 
    durasi_hari, 
    harga_paket, 
    diskon_persen
) 
VALUES
(1, 'Member Bulanan', 30	, 150000	, 50),
(1, 'Member Tahunan', 365	, 1500000	, 50),
(2, 'Member Bulanan', 30	, 100000	, 50),
(2, 'Member Tahunan', 365	, 1000000	, 50);



/************************************/
/* DEMO = TRANSAKSI PEMBELIAN MEMBER */
/************************************/
INSERT INTO transaksi_member (
    id_pengguna, id_paket, id_lokasi, metode_bayar, total_bayar, berlaku_mulai, berlaku_hingga
) VALUES
(2, 1, 1, 'QRIS', 150000, '2026-12-01', '2026-12-31'),
(3, 4, 2, 'Transfer Bank', 1000000, '2026-11-23', '2027-11-23');



/**********************/
/* DEMO = TIKET AKTIF */
/**********************/
/*SIMULASI TIKET AKTIF (ANTRE MASUK< TERPARKIR< ANTRE KELUAR)*/
/*SIMULASI BARU TAP IN ZONA >TERPARKIR*/
INSERT INTO tiket_parkir (
	/*TIKET PARKIR*/
    kode_tiket, 
    id_lokasi, 
    id_zona, 
    catatan_posisi_by_user,
    jenis_kendaraan, 
    plat_nomor, 
    peran_pengunjung, 
    kategori_pengunjung,
    
    /*SISTEM PARKIRAN AKTIF*/
    jumlah_tap, 
    id_sementara, 
    pin_sementara, 
    sudah_scan_pos, 
    waktu_masuk_gatein, 
    status_parkir,
    waktu_keluar_gateout
) 
VALUES
/* 1. Baru Gate In > Antre Masuk (demo1 / 1234) > trigger insert diam, slot tetap 0 */
('#PA-2026', 1, NULL, NULL, 'Mobil', 'B 2234 BYD', 'Umum', 'Umum', 0, 'demo1', '1234', 0, CURRENT_TIMESTAMP								, 'Antre Masuk'	, NULL),
/* 2. Sudah Tap In Zona 1A > Terparkir (demo2 / 1234) > trigger insert otomatis +1 terisi_mobil Zona 1A */
('#PA-2027', 1, 1	, 'Dekat pintu masuk Zara Resort Level',  'Mobil', 'D 4421 XYZ', 'Umum', 'Umum', 1, 'demo2', '1234', 0, CURRENT_TIMESTAMP								, 'Terparkir'	, NULL),
/* 3. Sudah Tap Out Zona 1A > Antre Keluar (demo3 / 1234) > trigger insert diam, slot tidak nambah */
('#PA-2028', 1, 1	, 'Menuju Pos Keluar dari Zona 1A',  'Mobil', 'D 7711 QRS', 'Umum', 'Umum', 2, 'demo3', '1234', 0, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 MINUTE), 'Antre Keluar', NULL);


/************************/
/* DEMO = TIKET SELESAI */
/************************/
INSERT INTO tiket_parkir (
	/*TIKET PARKIR*/
    kode_tiket,
    id_lokasi, 
    id_zona, 
    
    /*PENGUNJUNG*/
    id_pengguna,
    id_staff,
    uid_money,
    jenis_kendaraan, 
    plat_nomor, 
    peran_pengunjung,
    kategori_pengunjung,
    
    /*SISTEM PARKIRAN SELESAI*/
    jumlah_tap, 
    id_sementara, 
    pin_sementara, 
    sudah_scan_pos, 
    waktu_masuk_gatein, 
    waktu_keluar_gateout, 
    status_parkir, 
    tipe_keluar, 
    
    /*PEMBAYARAN*/
    metode_bayar, 
    total_bayar, 
    uang_diterima, 
    uang_kembalian
) 
VALUES
/* DEMO = Tiket PVJ Selesai (Status Kendaraan Sudah Keluar Gate dan Sudah Lunas Pembayaran)*/
('#PA-8812', 1, 1	, NULL, NULL, NULL, 'Mobil', 'D 9912 AA', 'Umum', 'Umum', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 HOUR), CURRENT_TIMESTAMP, 'Lunas', 'Normal', 'QRIS'			, 10000	, 10000	, 0),
('#PA-8813', 1, 19	, NULL, NULL, NULL, 'Mobil', 'D 7721 BC', 'Umum', 'Umum', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 3 HOUR), CURRENT_TIMESTAMP, 'Lunas', 'Normal', 'Kartu Kredit'	, 15000	, 15000	, 0),
('#PA-8814', 1, 3	, NULL, NULL, NULL, 'Motor', 'D 3310 BB', 'Umum', 'Umum', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 HOUR), CURRENT_TIMESTAMP, 'Lunas', 'Normal', 'DANA'			, 6000	, 6000	, 0),

/* DEMO = Tiket ITB Selesai (Status Kendaraan Sudah Keluar Gate dan Sudah Lunas Pembayaran)*/
('#PA-8815', 2, 27	, NULL, NULL, NULL, 'Mobil', 'D 4511 XY', 'Umum', 'Umum', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 HOUR), CURRENT_TIMESTAMP, 'Lunas', 'Normal', 'QRIS'			, 6000, 6000, 0),

/*DEMO SEBAGAI RIWAYAT TIKET PARKIR PVJ (KEMARIN)*/
('#PA-8801', 1, 1, NULL, NULL, NULL        , 'Mobil' , 'D 9912 AA' , 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 26 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 24 HOUR), 'Lunas', 'Normal', 'QRIS'        , 10000, 10000, 0),
('#PA-8802', 1, 3, 2   , NULL, 'EMONEY-002', 'Mobil' , 'D 2222 AAA', 'Umum' , 'Member', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 25 HOUR), 'Lunas', 'Normal', 'OVO'         , 7500 , 7500 , 0),
('#PA-8803', 1, 2, NULL, NULL, NULL        , 'Motor' , 'D 3310 BB' , 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 29 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 27 HOUR), 'Lunas', 'Normal', 'DANA'        , 6000 , 6000 , 0),
('#PA-8804', 1, 5, NULL, NULL, NULL        , 'Sepeda', NULL        , 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR), 'Lunas', 'Normal', 'GoPay'       , 2000 , 2000 , 0),
('#PA-8805', 1, 6, NULL, 1   , NULL        , 'Mobil' , 'D 7721 BC' , 'Staff', 'Staff' , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 31 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR), 'Lunas', 'Normal', 'Tunai Pos'   , 9000 , 10000, 1000),

/*DEMO SEBAGAI RIWAYAT TIKET PARKIR ITB (KEMARIN)*/
('#PA-9901', 2, 25, NULL, NULL, NULL        , 'Mobil' , 'D 4511 XY' , 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 26 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 24 HOUR), 'Lunas', 'Normal', 'QRIS'        , 6000 , 6000 , 0),
('#PA-9902', 2, 27, 3   , NULL, 'EMONEY-003', 'Motor' , 'D 3333 SSS', 'Umum' , 'Member', 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 26 HOUR), 'Lunas', 'Normal', 'GoPay'       , 2000 , 2000 , 0),
('#PA-9903', 2, 26, NULL, NULL, NULL        , 'Sepeda', NULL        , 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR), 'Lunas', 'Normal', 'DANA'        , 2000 , 2000 , 0),
('#PA-9904', 2, 29, NULL, 2   , NULL        , 'Mobil' , 'D 1945 ITB', 'Staff', 'Staff' , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 32 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 29 HOUR), 'Lunas', 'Normal', 'QRIS'        , 0    , 0    , 0),
('#PA-9905', 2, 28, NULL, NULL, NULL        , 'Motor' , 'D 8102 ITB', 'Umum' , 'Umum'  , 2, NULL, NULL, 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 35 HOUR), DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 33 HOUR), 'Lunas', 'Normal', 'OVO'         , 4000 , 4000 , 0);



/*******************************/
/* DEMO = LAPORAN PENGUNJUNG */
/******************************/
INSERT INTO laporan_pengunjung (
	id_lokasi, 
    id_zona,
    kode_tiket, 
    jenis_kendaraan, 
    plat_nomor, 
    jenis_kendala, 
    isi_laporan, 
    status_laporan, 
    waktu_lapor
) 
VALUES
/* DEMO = Laporan Pengunjung*/
(1, NULL, '#PA-2027', 'Mobil', 'D 4421 XYZ', 'Kendala Mesin Pemindai', 'Tiang Zona 1A agak redup.', 'Menunggu', CURRENT_TIMESTAMP),
(2, 25, '#PA-8815', 'Mobil', 'D 4511 XY', 'Slot Penuh Padahal Kosong', 'Area Sabuga ada 1 mobil keluar.', 'Menunggu', CURRENT_TIMESTAMP);


/*******************************/
/* DEMO = LAPORAN EVENT LOG */
/******************************/
INSERT INTO log_aktivitas (
	id_lokasi, 
    kategori_log, 
    pesan_log, 
    waktu_log
) 
VALUES
/*LOG AKTIVITAS PVJ HARI INI (TIKET AKTIF)*/
(1, 'GATE-IN'	, 'Tiket #PA-2026 (Mobil B 2234 BYD · Umum) masuk melalui Gate Utama.'						, CURRENT_TIMESTAMP),
(1, 'GATE-IN'	, 'Tiket #PA-2027 (Mobil D 4421 XYZ · Umum) masuk melalui Gate Utama.'						, CURRENT_TIMESTAMP),
(1, 'TAP-IN'	, 'Tiket #PA-2027 (Mobil D 4421 XYZ) melakukan Tap In di Zona 1A (Zara).'					, CURRENT_TIMESTAMP),
(1, 'GATE-IN'	, 'Tiket #PA-2028 (Mobil D 7711 QRS · Umum) masuk melalui Gate Utama.'						, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 30 MINUTE)),
(1, 'TAP-IN'	, 'Tiket #PA-2028 (Mobil D 7711 QRS) melakukan Tap In di Zona 1A (Zara).'					, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 25 MINUTE)),
(1, 'TAP-OUT'	, 'Tiket #PA-2028 (Mobil D 7711 QRS) melakukan Tap Out keluar Zona 1A menuju Pos Keluar.'	, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 MINUTE)),

/*LOG AKTIVITAS PVJ HARI INI (TIKET SELESAI)*/
(1, 'BAYAR', 'Tiket #PA-8812 (Mobil D 9912 AA · Umum) lunas via QRIS sebesar Rp 10.000.'			, CURRENT_TIMESTAMP),
(1, 'BAYAR', 'Tiket #PA-8813 (Mobil D 7721 BC · Umum) lunas via Kartu Kredit sebesar Rp 15.000.'	, CURRENT_TIMESTAMP),
(1, 'BAYAR', 'Tiket #PA-8814 (Motor D 3310 BB · Umum) lunas via DANA sebesar Rp 6.000.'				, CURRENT_TIMESTAMP),

/* === LOG RIWAYAT PVJ SEBELUMNYA/KEMARIN*/
(1, 'BAYAR', 'Tiket #PA-8801 (Mobil D 9912 AA · Umum) lunas via QRIS sebesar Rp 10.000.'			, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 24 HOUR)),
(1, 'BAYAR', 'Tiket #PA-8802 (Mobil D 2222 AAA · Member) lunas via OVO sebesar Rp 7.500.'			, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 25 HOUR)),
(1, 'BAYAR', 'Tiket #PA-8803 (Motor D 3310 BB · Umum) lunas via DANA sebesar Rp 6.000.'				, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 27 HOUR)),
(1, 'BAYAR', 'Tiket #PA-8804 (Sepeda · Umum) lunas via GoPay sebesar Rp 2.000.'						, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR)),
(1, 'BAYAR', 'Tiket #PA-8805 (Mobil D 7721 BC · Staff) lunas via Tunai Pos sebesar Rp 9.000.'		, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR)),

/*LOG AKTIVITAS ITB HARI INI & SEBELUMNYA/KEMARIN*/
(2, 'BAYAR', 'Tiket #PA-8815 (Mobil D 4511 XY · Umum) lunas via QRIS sebesar Rp 6.000.'					, CURRENT_TIMESTAMP),
(2, 'BAYAR', 'Tiket #PA-9901 (Mobil D 4511 XY · Umum) lunas via QRIS sebesar Rp 6.000.'					, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 24 HOUR)),
(2, 'BAYAR', 'Tiket #PA-9902 (Motor D 3333 SSS · Member) lunas via GoPay sebesar Rp 2.000.'				, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 26 HOUR)),
(2, 'BAYAR', 'Tiket #PA-9903 (Sepeda · Umum) lunas via DANA sebesar Rp 2.000.'							, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 28 HOUR)),
(2, 'BAYAR', 'Tiket #PA-9904 (Mobil D 1945 ITB · Staff) selesai via QRIS (Tarif Khusus Staff Rp 0).'	, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 29 HOUR)),
(2, 'BAYAR', 'Tiket #PA-9905 (Motor D 8102 ITB · Umum) lunas via OVO sebesar Rp 4.000.'					, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 33 HOUR));








