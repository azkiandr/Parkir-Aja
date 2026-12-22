import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  CreditCard,
  Download,
  ExternalLink,
  Headphones,
  Home,
  Lock,
  LogOut,
  MapPin,
  Moon,
  QrCode,
  Search,
  ShieldCheck,
  Sun,
  Ticket,
  Upload,
  UserCircle,
  X,
} from 'lucide-react';
import { apiFetch, formatRupiah, formatWaktu } from '../api.js';
import { ParkirAjaLogo } from './ParkirAjaLogo.jsx';
import { QrCameraScanner } from './user/QrCameraScanner.jsx';
import { TicketStrukModal, downloadTicketStrukPng } from './TicketStrukModal.jsx';
import {
  GateBarrierVisual,
  TicketQrSvg,
  VehicleTypeIcon,
  decodeQrFromFile,
  formatLiveDuration,
} from './VisualWidgets.jsx';
import { AkunMemberPage } from './user/AkunMemberPage.jsx';
import { FindMyVehicleTab } from './user/FindMyVehicleTab.jsx';
import { KarcisSayaTab } from './user/KarcisSayaTab.jsx';
import { LayananLaporanPage } from './user/LayananLaporanPage.jsx';
import { MenuAwalModal } from './user/MenuAwalModal.jsx';
import { NavigasiPetaTab } from './user/NavigasiPetaTab.jsx';
import { UserGreetingBanner } from './user/UserGreetingBanner.jsx';

export function MobileUserMode({
  session,
  onSessionChange,
  lokasiList,
  onDataMutated,
  refreshTrigger,
  launchRequest = null,
  onSwitchMode = null,
  compactSplit = false,
}) {
  const initialHasSession = Boolean(session && session.role !== 'admin');
  const [darkPhone, setDarkPhone] = useState(true);
  const [activeTab, setActiveTab] = useState('navigasi'); // navigasi | findmy | karcis
  const [overlayPage, setOverlayPage] = useState(null); // null | member | lapor
  const [guestBrowseMode, setGuestBrowseMode] = useState(!initialHasSession);

  const [selectedLokasiId, setSelectedLokasiId] = useState(1);
  const [zonaList, setZonaList] = useState([]);
  const [paketList, setPaketList] = useState([]);
  const [tiketList, setTiketList] = useState([]);
  const [laporanList, setLaporanList] = useState([]);

  const [kendaraanFilter, setKendaraanFilter] = useState('Mobil');
  const [lantaiAktif, setLantaiAktif] = useState('');
  const [tujuanQuery, setTujuanQuery] = useState('');
  const [arahkanZonaId, setArahkanZonaId] = useState(null);
  const [routeStarted, setRouteStarted] = useState(false);
  const [navMode, setNavMode] = useState('visual_suara');

  const navSectionRef = useRef(null);

  // Accordion Status Ketersediaan Parkiran
  const [statusAccordionOpen, setStatusAccordionOpen] = useState(false);
  const [openFloors, setOpenFloors] = useState({});

  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [, setTick] = useState(0);

  // Popups / Modals
  const [showMenuAwal, setShowMenuAwal] = useState(!initialHasSession);
  const [welcomePopup, setWelcomePopup] = useState(null);
  const [showDemoPicker, setShowDemoPicker] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showQrUploadModal, setShowQrUploadModal] = useState(false);
  const [qrManualInput, setQrManualInput] = useState('');

  const [showGateIn, setShowGateIn] = useState(false);
  const [gateInSuccessData, setGateInSuccessData] = useState(null);
  const [showCreateTempIdModal, setShowCreateTempIdModal] = useState(false);
  const [tempIdInput, setTempIdInput] = useState('');
  const [tempPinInput, setTempPinInput] = useState('');

  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [strukModalTiket, setStrukModalTiket] = useState(null);
  const [showPosRequiredModal, setShowPosRequiredModal] = useState(false);
  const [showPosPendingModal, setShowPosPendingModal] = useState(false);
  const [pendingPayInfo, setPendingPayInfo] = useState(null);
  const [showPanduan, setShowPanduan] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [showGuestNavBlockedModal, setShowGuestNavBlockedModal] = useState(false);
  const [memberPurchaseSuccess, setMemberPurchaseSuccess] = useState(null);
  const [tapInSuccessModal, setTapInSuccessModal] = useState(null);
  const [saveCatatanSuccessModal, setSaveCatatanSuccessModal] = useState(null);

  // Form Gate-In (mendukung Karcis Biasa atau Kartu E-Money / Flazz)
  const [gateKendaraan, setGateKendaraan] = useState('Mobil');
  const [gatePlat, setGatePlat] = useState('');
  const [gateSensorGagal, setGateSensorGagal] = useState(false);
  const [gateViaEmoney, setGateViaEmoney] = useState(false);
  const [gateUidMoney, setGateUidMoney] = useState('FLAZZ-8801');

  // Form Login & Daftar Akun
  const [loginUser, setLoginUser] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regNama, setRegNama] = useState('');
  const [regHp, setRegHp] = useState('');
  const [regPlat, setRegPlat] = useState('');

  // State Tap-In / Find My / Bayar
  const [tapInZonaId, setTapInZonaId] = useState(0);
  const [editCatatan, setEditCatatan] = useState('');
  const [catatanSaved, setCatatanSaved] = useState(false);
  const [fotoPatokan, setFotoPatokan] = useState(null);
  const [metodeBayar, setMetodeBayar] = useState('QRIS');

  // Form Laporan Pelanggan (kosong/opsional saat Mode Guest)
  const [laporNama, setLaporNama] = useState('');
  const [laporKode, setLaporKode] = useState('');
  const [laporZonaId, setLaporZonaId] = useState('');
  const [laporKendaraan, setLaporKendaraan] = useState('');
  const [laporPlat, setLaporPlat] = useState('');
  const [laporKendala, setLaporKendala] = useState('Kendala Mesin Pemindai');
  const [laporIsi, setLaporIsi] = useState('');

  const prevTicketStateRef = useRef({});
  const lastCatatanTicketIdRef = useRef(null);
  const catatanDirtyRef = useRef(false);
  const pendingWelcomeRef = useRef(
    initialHasSession ? { token: session?.token, isReturning: true } : null
  );
  const lokasiAktif = lokasiList.find((l) => l.id_lokasi === selectedLokasiId) || lokasiList[0];

  useEffect(() => {
    if (lokasiList.length > 0 && !lokasiList.some((l) => l.id_lokasi === selectedLokasiId)) {
      setSelectedLokasiId(lokasiList[0].id_lokasi);
    }
  }, [lokasiList, selectedLokasiId]);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Tangani aksi peluncuran langsung dari halaman Landing Web
  useEffect(() => {
    if (!launchRequest) return;
    const { action, payload, targetTab } = launchRequest;
    setOverlayPage(null);

    if (payload?.id_lokasi) {
      setSelectedLokasiId(Number(payload.id_lokasi));
    }
    if (payload?.jenis_kendaraan) {
      setKendaraanFilter(payload.jenis_kendaraan);
    }

    if (action === 'guest') {
      enterGuestBrowseMode();
    } else if (action === 'gatein') {
      setGateViaEmoney(false);
      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || '');
      setGateKendaraan(payload?.jenis_kendaraan || kendaraanFilter);
      setShowMenuAwal(false);
      setShowGateIn(true);
    } else if (action === 'gatein_emoney') {
      setGateViaEmoney(true);
      setGateUidMoney(payload?.uid_money || 'FLAZZ-8801');
      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || '');
      setGateKendaraan(payload?.jenis_kendaraan || kendaraanFilter);
      setShowMenuAwal(false);
      setShowGateIn(true);
    } else if (action === 'qr') {
      setShowMenuAwal(false);
      setShowQrUploadModal(true);
    } else if (action === 'register') {
      setShowMenuAwal(false);
      setShowRegisterModal(true);
    } else if (action === 'session_opened') {
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      if (targetTab) setActiveTab(targetTab);
      pendingWelcomeRef.current = { token: session?.token || 'opened', isReturning: false };
    }
  }, [launchRequest]);

  function notify(type, text) {
    setPesan({ type, text });
    setTimeout(() => setPesan(null), 4500);
  }

  async function loadPublicData(idLokasi) {
    if (!idLokasi) return;
    try {
      const [z, p, l] = await Promise.all([
        apiFetch(`/api/zona?id_lokasi=${idLokasi}`),
        apiFetch('/api/paket'),
        apiFetch(`/api/laporan?id_lokasi=${idLokasi}`),
      ]);
      setZonaList(z);
      setPaketList(p);
      setLaporanList(l);
      const floors = Array.from(new Set(z.map((item) => item.nama_kawasan_lantai)));
      if (floors.length > 0 && !floors.includes(lantaiAktif)) {
        setLantaiAktif(floors[0]);
      }
      if (z.length > 0 && !z.some((item) => item.id_zona === tapInZonaId)) {
        const firstAllowed = z.find((item) => item.khusus_staff === 0) || z[0];
        setTapInZonaId(firstAllowed.id_zona);
      }
    } catch (err) {
      notify('err', err.message);
    }
  }

  function buildAndShowWelcome(activeSession, list, zonesOverride = null, isReturning = false) {
    if (!activeSession || activeSession.role === 'admin') return;
    const zonesSource = zonesOverride || zonaList;
    const aktif = (list || []).find((t) => t.status_parkir !== 'Lunas' && t.status_parkir !== 'Darurat');
    const isPendingGateIn = Boolean(
      aktif && (aktif.status_parkir === 'Menunggu Verifikasi Pos' || aktif.peringatan_gatein)
    );
    const displayName =
      activeSession.pengguna?.nama_lengkap ||
      activeSession.staff?.nama_pemilik ||
      activeSession.pengguna?.username_pengguna ||
      activeSession.staff?.username_staff ||
      aktif?.id_sementara ||
      (aktif?.uid_money ? `Pemegang ${aktif.uid_money}` : 'Pengunjung ParkirAja');
    const idLabel =
      activeSession.pengguna?.username_pengguna ||
      activeSession.staff?.username_staff ||
      (isPendingGateIn ? 'Pending Verifikasi Pos' : aktif?.id_sementara) ||
      aktif?.uid_money ||
      activeSession.uid_money ||
      (isPendingGateIn ? 'Menunggu Pos' : aktif?.kode_tiket) ||
      '-';
    const statusAkun = activeSession.pengguna
      ? `${activeSession.pengguna.status_akun} (Diskon ${activeSession.pengguna.diskon_persen}%)`
      : activeSession.staff
        ? activeSession.staff.jabatan_pemilik || 'Staff / Dosen'
        : activeSession.viaEmoney || aktif?.uid_money
          ? 'Kartu E-Money / Flazz'
          : 'Pengunjung Karcis Aktif';

    const locId =
      aktif?.id_lokasi ||
      activeSession.staff?.id_lokasi ||
      activeSession.pengguna?.id_lokasi_langganan ||
      lokasiAktif?.id_lokasi ||
      selectedLokasiId;
    const locObj = lokasiList.find((l) => l.id_lokasi === locId) || lokasiAktif;
    const zoneObj = aktif?.id_zona ? zonesSource.find((z) => z.id_zona === aktif.id_zona) : null;

    const kendaraanPlat = aktif
      ? `${aktif.jenis_kendaraan} · ${aktif.plat_nomor || (aktif.jenis_kendaraan === 'Sepeda' ? 'Sepeda' : 'Menunggu Verif Pos')}`
      : activeSession.pengguna?.plat_nomor_kendaraan
        ? `Plat Terdaftar: ${activeSession.pengguna.plat_nomor_kendaraan}`
        : 'Belum ada kendaraan masuk gate';

    const posisiText = aktif
      ? isPendingGateIn
        ? 'Menunggu Verifikasi Petugas Pos Gate-In'
        : zoneObj
          ? `Terparkir di ${zoneObj.nama_zona} (${zoneObj.nama_kawasan_lantai} · Dekat ${zoneObj.area_dekat})`
          : `${aktif.status_parkir} · Belum Tap-In Zona (${aktif.kode_tiket})`
      : 'Belum ada karcis parkir aktif — silakan Gate-In saat memasuki gerbang.';

    setWelcomePopup({
      nama: displayName,
      idLabel,
      statusAkun,
      lokasiNama: locObj?.nama_lokasi || 'ParkirAja',
      kendaraanPlat,
      posisiText,
      kodeTiket: isPendingGateIn ? null : aktif?.kode_tiket || null,
      isReturning,
      hasActiveTicket: Boolean(aktif),
    });
  }

  async function loadMyTickets(activeSession) {
    if (!activeSession || activeSession.role === 'admin') {
      setTiketList([]);
      return;
    }
    try {
      const list = await apiFetch('/api/tiket/ku', {}, activeSession.token);
      setTiketList(list);
      const aktif = list.find((t) => t.status_parkir !== 'Lunas' && t.status_parkir !== 'Darurat');
      let zonesForWelcome = zonaList;
      if (aktif?.id_lokasi && aktif.id_lokasi !== selectedLokasiId) {
        try {
          zonesForWelcome = await apiFetch(`/api/zona?id_lokasi=${aktif.id_lokasi}`);
        } catch {
          // ignore
        }
      }
      if (aktif) {
        const prev = prevTicketStateRef.current[aktif.id_tiket];
        if (prev) {
          if (
            (prev.status_parkir === 'Menunggu Verifikasi Pos' || prev.peringatan_gatein) &&
            aktif.status_parkir !== 'Menunggu Verifikasi Pos' &&
            !aktif.peringatan_gatein
          ) {
            notify('ok', `Plat ${aktif.plat_nomor || ''} diverifikasi Petugas Pos Gate-In! Palang terbuka hijau & QR Karcis ${aktif.kode_tiket} aktif.`);
            setGateInSuccessData((cur) =>
              cur && cur.tiket?.id_tiket === aktif.id_tiket
                ? { ...cur, tiket: aktif, waitingVerif: false }
                : cur
            );
          }
          if (Number(prev.sudah_scan_pos) === 2 && Number(aktif.sudah_scan_pos) === 1) {
            notify('ok', `Petugas Pos Gate-Out menyetujui scan tiket ${aktif.kode_tiket}! Silakan lanjutkan pembayaran.`);
            setShowPosPendingModal(false);
          }
        }
        prevTicketStateRef.current[aktif.id_tiket] = {
          status_parkir: aktif.status_parkir,
          peringatan_gatein: aktif.peringatan_gatein,
          sudah_scan_pos: aktif.sudah_scan_pos,
        };
        if (lastCatatanTicketIdRef.current !== aktif.id_tiket || !catatanDirtyRef.current) {
          setEditCatatan(aktif.catatan_posisi_by_user || '');
          lastCatatanTicketIdRef.current = aktif.id_tiket;
        }
        const isPendingGateIn = aktif.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(aktif.peringatan_gatein);
        setLaporKode(isPendingGateIn ? '' : aktif.kode_tiket);
        setLaporKendaraan(aktif.jenis_kendaraan);
        setLaporPlat(aktif.plat_nomor || '');
        setLaporNama(activeSession?.pengguna?.nama_lengkap || activeSession?.staff?.nama_pemilik || '');
        setKendaraanFilter(aktif.jenis_kendaraan);
        setSelectedLokasiId(aktif.id_lokasi);
      } else if (activeSession?.pengguna || activeSession?.staff) {
        setLaporNama(activeSession?.pengguna?.nama_lengkap || activeSession?.staff?.nama_pemilik || '');
      }

      if (pendingWelcomeRef.current) {
        const { isReturning } = pendingWelcomeRef.current;
        pendingWelcomeRef.current = null;
        buildAndShowWelcome(activeSession, list, zonesForWelcome, isReturning);
      }
    } catch {
      setTiketList([]);
    }
  }

  useEffect(() => {
    loadPublicData(lokasiAktif?.id_lokasi || selectedLokasiId);
  }, [lokasiAktif?.id_lokasi, selectedLokasiId, refreshTrigger]);

  useEffect(() => {
    loadMyTickets(session);
  }, [session, refreshTrigger]);

  // Sinkronisasi real-time otomatis setiap 2,5 detik saat sesi pengguna aktif
  useEffect(() => {
    const id = setInterval(() => {
      loadPublicData(lokasiAktif?.id_lokasi || selectedLokasiId);
      if (session && session.role !== 'admin') {
        loadMyTickets(session);
      }
    }, 2500);
    return () => clearInterval(id);
  }, [lokasiAktif?.id_lokasi, selectedLokasiId, session]);

  const hasUserSession = Boolean(session && session.role !== 'admin') && !guestBrowseMode;
  const tiketAktif = hasUserSession
    ? tiketList.find((t) => t.status_parkir !== 'Lunas' && t.status_parkir !== 'Darurat')
    : undefined;
  const riwayatTiket = hasUserSession
    ? tiketList.filter((t) => t.status_parkir === 'Lunas' || t.status_parkir === 'Darurat')
    : [];

  function getSlotInfo(z, jenis) {
    if (jenis === 'Mobil') return { terisi: z.terisi_mobil, kapasitas: z.kapasitas_mobil };
    if (jenis === 'Motor') return { terisi: z.terisi_motor, kapasitas: z.kapasitas_motor };
    return { terisi: z.terisi_sepeda, kapasitas: z.kapasitas_sepeda };
  }

  const floorOptions = Array.from(new Set(zonaList.map((z) => z.nama_kawasan_lantai)));
  const isStaffSession = hasUserSession && session?.role === 'staff';
  const isMemberActive =
    hasUserSession &&
    session?.pengguna &&
    session.pengguna.status_akun !== 'Biasa' &&
    session.pengguna.id_lokasi_langganan === (lokasiAktif?.id_lokasi || selectedLokasiId);

  const totalKapKendaraan = zonaList.reduce(
    (s, z) => s + getSlotInfo(z, kendaraanFilter).kapasitas,
    0
  );
  const totalTerisiKendaraan = zonaList.reduce(
    (s, z) => s + getSlotInfo(z, kendaraanFilter).terisi,
    0
  );
  const totalTersediaKendaraan = Math.max(0, totalKapKendaraan - totalTerisiKendaraan);

  const rekomendasiZona = (() => {
    const q = tujuanQuery.trim().toLowerCase();
    const candidates = zonaList.filter((z) => {
      if (z.khusus_staff === 1 && !isStaffSession) return false;
      const { terisi, kapasitas } = getSlotInfo(z, kendaraanFilter);
      return kapasitas - terisi > 0;
    });
    if (q) {
      const matched = candidates.find(
        (z) =>
          z.area_dekat.toLowerCase().includes(q) ||
          z.nama_zona.toLowerCase().includes(q) ||
          z.nama_kawasan_lantai.toLowerCase().includes(q)
      );
      if (matched) return matched;
    }
    return [...candidates].sort((a, b) => {
      const sa = getSlotInfo(a, kendaraanFilter);
      const sb = getSlotInfo(b, kendaraanFilter);
      return sb.kapasitas - sb.terisi - (sa.kapasitas - sa.terisi);
    })[0];
  })();

  const quickChips =
    lokasiAktif?.username_admin === 'itb'
      ? ['Sabuga', 'Masjid Salman', 'Perpustakaan Pusat', 'Riset']
      : ['Zara', 'Gramedia', 'CGV Cinemas', 'AEON'];

  const zonaTersediaUntukTapIn = zonaList.filter((z) => {
    if (z.id_lokasi !== (tiketAktif?.id_lokasi || selectedLokasiId)) return false;
    if (z.khusus_staff === 1 && tiketAktif?.peran_pengunjung !== 'Staff') return false;
    return true;
  });

  function getGoogleMapsUrl(loc) {
    if (!loc) return 'https://www.google.com/maps/search/?api=1&query=Bandung';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${loc.nama_lokasi} ${loc.alamat_lokasi}`
    )}`;
  }

  function openMenuAwalClean() {
    setLoginUser('');
    setLoginPin('');
    setQrManualInput('');
    setShowDemoPicker(false);
    setShowMenuAwal(true);
  }

  function enterGuestBrowseMode() {
    onSessionChange(null);
    setTiketList([]);
    setGuestBrowseMode(true);
    setArahkanZonaId(null);
    setRouteStarted(false);
    setOverlayPage(null);
    setActiveTab('navigasi');
    setShowMenuAwal(false);
    catatanDirtyRef.current = false;
    lastCatatanTicketIdRef.current = null;
    setEditCatatan('');
    setLaporNama('');
    setLaporKode('');
    setLaporKendaraan('');
    setLaporPlat('');
    setLaporZonaId('');
    notify('ok', 'Masuk Mode Lihat Ketersediaan (Guest). Fitur navigasi & karcis terkunci sebelum Gate-In.');
  }

  function handleLogout() {
    onSessionChange(null);
    setTiketList([]);
    setGuestBrowseMode(true);
    setArahkanZonaId(null);
    setRouteStarted(false);
    catatanDirtyRef.current = false;
    lastCatatanTicketIdRef.current = null;
    setEditCatatan('');
    setLaporNama('');
    setLaporKode('');
    setLaporKendaraan('');
    setLaporPlat('');
    setLaporZonaId('');
    openMenuAwalClean();
    notify('ok', 'Anda keluar dari sesi akun. Silakan pilih mode di Menu Awal.');
  }

  // REVISI #2: Tombol Arahkan pindah & gulir ke section Navigasi tanpa langsung mulai rute
  function handleArahkanZona(zona) {
    if (!hasUserSession || !tiketAktif) {
      setShowGuestNavBlockedModal(true);
      return;
    }
    setArahkanZonaId(zona.id_zona);
    setLantaiAktif(zona.nama_kawasan_lantai);
    setTapInZonaId(zona.id_zona);
    setRouteStarted(false);
    setActiveTab('navigasi');
    setTimeout(() => {
      navSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    notify('ok', `Tujuan ${zona.nama_zona} siap. Tekan "Mulai Rute Navigasi" saat Anda siap berangkat.`);
  }

  async function tryAuthenticateId(username, pin) {
    const cleanU = String(username || '').trim();
    const cleanP = String(pin || '').trim();
    if (!cleanU || !cleanP) {
      throw new Error('ID Terdaftar dan PIN wajib diisi.');
    }
    const attempts = [
      { endpoint: '/api/auth/login-pengguna', body: { username: cleanU, pin: cleanP } },
      { endpoint: '/api/auth/login-staff', body: { username: cleanU, pin: cleanP } },
      { endpoint: '/api/auth/login-tiket', body: { id_sementara: cleanU, pin_sementara: cleanP } },
    ];
    for (const item of attempts) {
      try {
        return await apiFetch(item.endpoint, {
          method: 'POST',
          body: JSON.stringify(item.body),
        });
      } catch {
        // Lanjut ke tipe akun berikutnya
      }
    }
    throw new Error('ID Terdaftar atau PIN tidak ditemukan / tidak valid.');
  }

  async function handleLoginById(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await tryAuthenticateId(loginUser, loginPin);
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      setLoginUser('');
      setLoginPin('');
      if (res.staff?.id_lokasi) setSelectedLokasiId(res.staff.id_lokasi);
      if (res.pengguna?.id_lokasi_langganan) setSelectedLokasiId(res.pengguna.id_lokasi_langganan);
      setOverlayPage(null);
      setActiveTab('karcis');
      const label =
        res.pengguna?.nama_lengkap || res.staff?.nama_pemilik || res.kode_tiket || 'Tiket Tamu Aktif';
      notify('ok', `Berhasil masuk sebagai ${label}!`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickDemoLogin(type, username, pin) {
    setLoading(true);
    try {
      const endpoint =
        type === 'pengguna'
          ? '/api/auth/login-pengguna'
          : type === 'staff'
            ? '/api/auth/login-staff'
            : '/api/auth/login-tiket';
      const body =
        type === 'tiket' ? { id_sementara: username, pin_sementara: pin } : { username, pin };
      const res = await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      setShowDemoPicker(false);
      if (res.staff?.id_lokasi) setSelectedLokasiId(res.staff.id_lokasi);
      if (res.pengguna?.id_lokasi_langganan) setSelectedLokasiId(res.pengguna.id_lokasi_langganan);
      setOverlayPage(null);
      setActiveTab('karcis');
      notify(
        'ok',
        `Simulasi masuk sebagai ${res.pengguna?.nama_lengkap || res.staff?.nama_pemilik || res.kode_tiket || 'Tamu'}.`
      );
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTapEmoneySession(uid) {
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login-emoney', {
        method: 'POST',
        body: JSON.stringify({ uid_money: uid }),
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      setOverlayPage(null);
      setActiveTab('karcis');
      notify('ok', `Kartu E-Money / Flazz ${res.uid_money || uid} terbaca! Sesi aktif.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/register-pengguna', {
        method: 'POST',
        body: JSON.stringify({
          username_pengguna: regUser,
          pin_pengguna: regPin,
          nama_lengkap: regNama,
          no_hp: regHp,
          plat_nomor_kendaraan: regPlat,
        }),
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowRegisterModal(false);
      setShowMenuAwal(false);
      setOverlayPage(null);
      setActiveTab('karcis');
      setRegUser('');
      setRegPin('');
      setRegNama('');
      setRegHp('');
      setRegPlat('');
      notify('ok', `Akun ${res.pengguna?.nama_lengkap} aktif dengan diskon 10%!`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loginWithQrCode(code) {
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login-qr', {
        method: 'POST',
        body: JSON.stringify({ kode_tiket: code }),
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowQrUploadModal(false);
      setShowMenuAwal(false);
      setQrManualInput('');
      setOverlayPage(null);
      setActiveTab('karcis');
      notify('ok', `QR Karcis ${res.kode_tiket} berhasil dipindai & dibuka!`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadQrFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const decodedText = await decodeQrFromFile(file);
      await loginWithQrCode(decodedText);
    } catch (err) {
      notify('err', err.message);
      setLoading(false);
    } finally {
      e.target.value = '';
    }
  }

  async function handleGateIn(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const useToken = session && session.role !== 'admin' ? session.token : undefined;
      const res = await apiFetch(
        '/api/tiket/gate-in',
        {
          method: 'POST',
          body: JSON.stringify({
            id_lokasi: lokasiAktif?.id_lokasi || selectedLokasiId,
            jenis_kendaraan: gateKendaraan,
            plat_nomor: gateKendaraan === 'Sepeda' || gateSensorGagal ? null : gatePlat,
            sensor_gagal: gateSensorGagal,
            masuk_via: gateViaEmoney ? 'emoney' : 'tiket',
            uid_money: gateViaEmoney ? gateUidMoney : undefined,
          }),
        },
        useToken
      );

      let nextAuth = session;
      if (res.penggunaSession) {
        nextAuth = res.penggunaSession;
        onSessionChange(res.penggunaSession);
      } else if (res.guestSession && (!session || session.role === 'admin' || session.role === 'tiket')) {
        nextAuth = { ...res.guestSession, viaEmoney: gateViaEmoney, uid_money: gateUidMoney };
        onSessionChange(nextAuth);
      }

      setGuestBrowseMode(false);
      setShowGateIn(false);
      setShowMenuAwal(false);
      setGatePlat('');
      setGateSensorGagal(false);
      setOverlayPage(null);
      const needsAdminGateInVerif =
        res.tiket.status_parkir === 'Menunggu Verifikasi Pos' || Boolean(res.tiket.peringatan_gatein);
      setGateInSuccessData({
        tiket: res.tiket,
        isGuest: Boolean(res.guestSession),
        token: nextAuth?.token,
        waitingVerif: needsAdminGateInVerif,
      });
      if (needsAdminGateInVerif) {
        setActiveTab('karcis');
      }
      setTempIdInput('');
      setTempPinInput('');
      onDataMutated();
      notify(
        needsAdminGateInVerif ? 'err' : 'ok',
        needsAdminGateInVerif
          ? 'Sensor ANPR gagal! Kode karcis, QR & akses parkir ditahan — menunggu Verifikasi Pos Gate-In oleh Admin.'
          : `Gate-In berhasil! Palang terbuka hijau & tiket ${res.tiket.kode_tiket} aktif.`
      );
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTempId(e) {
    e.preventDefault();
    const targetTiket = gateInSuccessData?.tiket || tiketAktif;
    if (!targetTiket) return;
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/tiket/${targetTiket.id_tiket}/buat-id-sementara`,
        {
          method: 'POST',
          body: JSON.stringify({ id_sementara: tempIdInput, pin_sementara: tempPinInput }),
        },
        gateInSuccessData?.token || session?.token
      );
      setGateInSuccessData(null);
      setShowCreateTempIdModal(false);
      setActiveTab('navigasi');
      onDataMutated();
      notify('ok', `ID Sementara '${updated.id_sementara}' (PIN ${updated.pin_sementara}) disimpan!`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTapIn(targetId) {
    if (!tiketAktif || !session) return;
    if (tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein) {
      notify('err', 'Menunggu Verifikasi Pos Gate-In oleh Admin Pos terlebih dahulu.');
      return;
    }
    const zId = targetId || tapInZonaId || arahkanZonaId;
    if (!zId) {
      notify('err', 'Pilih zona terlebih dahulu pada peta.');
      return;
    }
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/tiket/${tiketAktif.id_tiket}/tap-in`,
        {
          method: 'POST',
          body: JSON.stringify({
            id_zona: zId,
            catatan_posisi_by_user: editCatatan || undefined,
          }),
        },
        session.token
      );
      setRouteStarted(false);
      onDataMutated();
      const zoneObj = zonaList.find((z) => z.id_zona === zId);
      setTapInSuccessModal({
        kodeTiket: updated?.kode_tiket || tiketAktif.kode_tiket,
        zona: zoneObj,
        catatan: updated?.catatan_posisi_by_user || editCatatan || '',
      });
      notify('ok', 'Tap-In Zona Berhasil (1/2)! Posisi kendaraan tercatat di Find My Vehicle.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateCatatan() {
    if (!tiketAktif || !session) return;
    setLoading(true);
    setCatatanSaved(false);
    try {
      const updated = await apiFetch(
        `/api/tiket/${tiketAktif.id_tiket}/catatan`,
        { method: 'PATCH', body: JSON.stringify({ catatan_posisi_by_user: editCatatan }) },
        session.token
      );
      catatanDirtyRef.current = false;
      lastCatatanTicketIdRef.current = updated.id_tiket;
      setTiketList((prev) => prev.map((t) => (t.id_tiket === updated.id_tiket ? updated : t)));
      setEditCatatan(updated.catatan_posisi_by_user || '');
      setCatatanSaved(true);
      setTimeout(() => setCatatanSaved(false), 4000);
      setSaveCatatanSuccessModal({
        kodeTiket: updated.kode_tiket || tiketAktif.kode_tiket,
        catatan: updated.catatan_posisi_by_user || '-',
        zona: parkedZone || zonaList.find((z) => z.id_zona === updated.id_zona),
        hasFoto: Boolean(fotoPatokan),
      });
      onDataMutated();
      notify('ok', 'Catatan posisi kendaraan diperbarui.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTapOut() {
    if (!tiketAktif || !session) return;
    setLoading(true);
    try {
      await apiFetch(`/api/tiket/${tiketAktif.id_tiket}/tap-out`, { method: 'POST' }, session.token);
      onDataMutated();
      setActiveTab('karcis');
      notify('ok', 'Tap-Out Zona Berhasil (2/2)! Silakan Scan Pos Gate-Out untuk melakukan pembayaran.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleScanPosGateOut(viaEmoney = false, uidMoney = null) {
    if (!tiketAktif || !session) return;
    setLoading(true);
    try {
      const res = await apiFetch(
        `/api/tiket/${tiketAktif.id_tiket}/scan-pos`,
        {
          method: 'POST',
          body: JSON.stringify({ via_emoney: viaEmoney, uid_money: uidMoney }),
        },
        session.token
      );
      onDataMutated();
      if (res?.menungguKonfirmasiPos) {
        setShowPosPendingModal(true);
        notify(
          'ok',
          viaEmoney
            ? `Tap Kartu ${uidMoney || 'E-Money'} di Pos Gate-Out dikirim! Menunggu konfirmasi Petugas Admin.`
            : 'Scan QR Pos Gate-Out dikirim! Menunggu konfirmasi Petugas Admin.'
        );
      } else {
        notify('ok', 'Scan Pos Gate-Out terverifikasi! Silakan lanjutkan pembayaran.');
      }
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  // REVISI #3: Jika belum verifikasi ANPR atau belum disetujui Pos Keluar Admin -> blokir & tampilkan peringatan
  async function handleAttemptPay(chosenMethod, uidMoney = null) {
    if (!tiketAktif || !session) return;
    if (tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein) {
      notify('err', 'Plat nomor belum diverifikasi petugas Pos Gate-In (Sensor ANPR gagal). Minta Admin klik Verifikasi terlebih dahulu.');
      return;
    }
    const posState = Number(tiketAktif.sudah_scan_pos || 0);
    if (posState === 2) {
      setShowPosPendingModal(true);
      notify('err', 'Scan Pos Keluar sudah dikirim. Menunggu konfirmasi Petugas Admin di Pos Gate-Out terlebih dahulu.');
      return;
    }
    if (posState !== 1) {
      setPendingPayInfo({ method: chosenMethod, uidMoney });
      setShowPosRequiredModal(true);
      return;
    }
    setLoading(true);
    try {
      const done = await apiFetch(
        `/api/tiket/${tiketAktif.id_tiket}/bayar`,
        {
          method: 'POST',
          body: JSON.stringify({
            metode_bayar: chosenMethod || metodeBayar,
            uid_money: uidMoney || undefined,
          }),
        },
        session.token
      );
      onDataMutated();
      setPaymentReceipt(done);
      notify('ok', `Pembayaran ${done.kode_tiket} via ${done.metode_bayar} BERHASIL! Palang Gate-Out terbuka hijau.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleCloseReceiptToMenu() {
    const wasTempGuest = paymentReceipt?.idSementaraDihapus || session?.role === 'tiket';
    setPaymentReceipt(null);
    setArahkanZonaId(null);
    setRouteStarted(false);
    if (wasTempGuest) {
      onSessionChange(null);
      setTiketList([]);
      setGuestBrowseMode(true);
    }
    openMenuAwalClean();
  }

  async function handleBeliPaket(idPaket, metodeMember) {
    if (!hasUserSession || session?.role !== 'pengguna') {
      notify('err', 'Masuk sebagai Akun Pengguna terlebih dahulu di Menu Awal → ID Terdaftar.');
      openMenuAwalClean();
      return;
    }
    setLoading(true);
    setMemberPurchaseSuccess(null);
    try {
      const updatedUser = await apiFetch(
        '/api/member/beli',
        { method: 'POST', body: JSON.stringify({ id_paket: idPaket, metode_bayar: metodeMember }) },
        session.token
      );
      onSessionChange({ ...session, pengguna: updatedUser });
      onDataMutated();
      setMemberPurchaseSuccess({
        statusAkun: updatedUser?.status_akun,
        diskonPersen: updatedUser?.diskon_persen,
        berlakuSampai: updatedUser?.berlaku_sampai,
        metodeMember,
      });
      notify('ok', `Pembayaran berhasil! Paket ${updatedUser?.status_akun} aktif (Diskon ${updatedUser?.diskon_persen}%).`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleKirimLaporan(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/api/laporan', {
        method: 'POST',
        body: JSON.stringify({
          id_lokasi: lokasiAktif?.id_lokasi || selectedLokasiId,
          id_zona: laporZonaId ? Number(laporZonaId) : null,
          atas_nama: laporNama.trim() || undefined,
          kode_tiket: laporKode.trim() || 'Tanpa Karcis',
          jenis_kendaraan: laporKendaraan || '',
          plat_nomor: laporKendaraan === 'Sepeda' ? null : laporPlat.trim() || null,
          jenis_kendala: laporKendala,
          isi_laporan: laporIsi,
        }),
      });
      setLaporIsi('');
      if (!tiketAktif) {
        setLaporKode('');
        setLaporKendaraan('');
        setLaporPlat('');
        setLaporZonaId('');
        if (!hasUserSession) setLaporNama('');
      }
      onDataMutated();
      notify('ok', 'Laporan & permintaan layanan berhasil dikirim ke petugas lokasi.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  function openLupaAkunLayanan() {
    setLaporKendala('Lupa Akun / ID Terdaftar');
    setLaporKode('');
    setLaporKendaraan('');
    setLaporIsi('Saya lupa ID sementara / akun terdaftar. Mohon bantuan pengecekan berdasarkan plat nomor:');
    setShowMenuAwal(false);
    setOverlayPage('lapor');
  }

  function handleUploadFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFotoPatokan(String(reader.result));
    reader.readAsDataURL(file);
  }

  const parkedZone = tiketAktif?.id_zona
    ? zonaList.find((z) => z.id_zona === tiketAktif.id_zona)
    : undefined;

  const shellBg = darkPhone ? 'bg-[#0F1821] text-[#F7F5F0]' : 'bg-[#F7F5F0] text-[#263746]';
  const cardBg = darkPhone
    ? 'bg-[#17222D] border-white/10 text-[#F7F5F0]'
    : 'bg-white border-[#263746]/10 text-[#263746]';
  const inputBg = darkPhone
    ? 'bg-[#0F1821] border-white/15 text-[#F7F5F0] placeholder:text-[#94A3B8]'
    : 'bg-[#F7F5F0] border-[#263746]/15 text-[#263746]';
  const mutedText = darkPhone ? 'text-[#94A3B8]' : 'text-[#617181]';

  const containerClass = compactSplit
    ? 'w-full flex justify-center'
    : 'max-w-6xl mx-auto px-0 lg:px-6 lg:py-5 grid grid-cols-1 lg:grid-cols-[430px_1fr] gap-8 items-start';

  const nowStr = new Date().toLocaleString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const userRoleBadge = hasUserSession
    ? session?.pengguna
      ? `${session.pengguna.status_akun === 'Biasa' ? 'Pengguna (10%)' : `Member (${session.pengguna.diskon_persen}%)`}`
      : session?.staff
        ? `Staff (${session.staff.username_staff})`
        : session?.viaEmoney || tiketAktif?.uid_money
          ? 'E-Money / Flazz'
          : 'Tiket Aktif'
    : 'Guest';

  const tarifAktif = lokasiAktif
    ? kendaraanFilter === 'Mobil'
      ? isStaffSession
        ? lokasiAktif.tarif_mobil_staff
        : lokasiAktif.tarif_mobil
      : kendaraanFilter === 'Motor'
        ? isStaffSession
          ? lokasiAktif.tarif_motor_staff
          : lokasiAktif.tarif_motor
        : isStaffSession
          ? lokasiAktif.tarif_sepeda_staff
          : lokasiAktif.tarif_sepeda
    : 0;

  return (
    <div className={containerClass}>
      {/* BINGKAI HP SIMULASI */}
      <div
        className={`w-full max-w-[430px] mx-auto ${shellBg} lg:rounded-[34px] lg:border-[7px] lg:border-[#263746] lg:shadow-xl overflow-hidden flex flex-col min-h-[calc(100dvh-64px)] lg:min-h-[770px] lg:max-h-[850px] relative transition-colors`}
      >
        {/* Top App Bar HP */}
        <header
          className={`sticky top-0 z-30 h-[56px] px-3 backdrop-blur-md border-b flex items-center justify-between gap-2 shrink-0 ${
            darkPhone ? 'bg-[#17222D]/95 border-white/10' : 'bg-white/95 border-[#263746]/10'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <ParkirAjaLogo size="sm" darkText={!darkPhone} />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] text-[10px] font-bold truncate max-w-[105px]">
              {userRoleBadge}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMemberPurchaseSuccess(null);
                setOverlayPage(overlayPage === 'member' ? null : 'member');
              }}
              title="Paket Membership"
              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                overlayPage === 'member'
                  ? 'bg-[#D9A928] text-[#263746] border-[#D9A928]'
                  : 'border-[#D9A928]/40 bg-[#D9A928]/15 text-[#D9A928]'
              }`}
            >
              <CreditCard className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowPanduan(true)}
              title="Panduan Penggunaan"
              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                darkPhone ? 'border-white/10 bg-white/5 text-white/80' : 'border-[#263746]/15 bg-[#F7F5F0] text-[#263746]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setOverlayPage(overlayPage === 'lapor' ? null : 'lapor')}
              title="Laporan & Layanan"
              className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                overlayPage === 'lapor'
                  ? 'bg-[#2F8F68] text-white border-[#2F8F68]'
                  : darkPhone
                    ? 'border-white/10 bg-white/5 text-white/80'
                    : 'border-[#263746]/15 bg-[#F7F5F0] text-[#263746]'
              }`}
            >
              <Headphones className="w-4 h-4" />
            </button>
            {hasUserSession && (
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Sesi"
                className="w-8 h-8 rounded-lg border border-red-400/30 text-red-400 flex items-center justify-center"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              title="Akun Saya & ID Aktif"
              aria-label="Akun Saya"
              className={`relative w-8 h-8 rounded-lg border flex items-center justify-center ${
                hasUserSession
                  ? 'border-[#2F8F68]/50 bg-[#2F8F68]/15 text-[#2F8F68]'
                  : darkPhone
                    ? 'border-white/10 bg-white/5 text-white/80'
                    : 'border-[#263746]/15 bg-[#F7F5F0] text-[#263746]'
              }`}
            >
              <UserCircle className="w-4 h-4" />
              {hasUserSession && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#2F8F68]" />
              )}
            </button>
          </div>
        </header>

        {/* Sub-Bar Waktu, Toggle Tema & Menu Awal */}
        <div
          className={`px-3.5 py-2 border-b flex items-center justify-between gap-2 text-[11px] shrink-0 ${
            darkPhone ? 'bg-[#121B24] border-white/10' : 'bg-[#F7F5F0] border-[#263746]/10'
          }`}
        >
          <span className={`${mutedText} truncate`}>{nowStr} WIB</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkPhone(!darkPhone)}
              title={darkPhone ? 'Ubah ke Mode Terang' : 'Ubah ke Mode Gelap'}
              aria-label="Toggle Mode Gelap atau Terang"
              className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
                darkPhone
                  ? 'border-white/15 bg-white/5 text-[#D9A928]'
                  : 'border-[#263746]/15 bg-white text-[#263746]'
              }`}
            >
              {darkPhone ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={openMenuAwalClean}
              className="px-2.5 py-1 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] font-bold flex items-center gap-1"
            >
              <Home className="w-3 h-3" />
              <span>Menu Awal</span>
            </button>
          </div>
        </div>

        {/* Floating Toast Notification di atas semua modal */}
        {pesan && (
          <div className="absolute top-14 inset-x-3 z-[80] pointer-events-auto">
            <div
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border shadow-xl ${
                pesan.type === 'ok'
                  ? 'bg-[#DCEFE5] text-[#263746] border-[#2F8F68]'
                  : 'bg-red-50 text-red-800 border-red-400'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {pesan.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2F8F68] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{pesan.text}</span>
              </div>
              <button type="button" onClick={() => setPesan(null)} className="shrink-0 opacity-70 hover:opacity-100">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Konten Utama HP */}
        <main className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
          {/* HALAMAN OVERLAY: AKUN MEMBER */}
          {overlayPage === 'member' && (
            <AkunMemberPage
              cardBg={cardBg}
              inputBg={inputBg}
              mutedText={mutedText}
              hasUserSession={hasUserSession}
              session={session}
              paketList={paketList}
              lokasiList={lokasiList}
              loading={loading}
              purchaseSuccess={memberPurchaseSuccess}
              onBack={() => setOverlayPage(null)}
              onBeliPaket={handleBeliPaket}
            />
          )}

          {/* HALAMAN OVERLAY: LAYANAN & LAPORAN */}
          {overlayPage === 'lapor' && (
            <LayananLaporanPage
              cardBg={cardBg}
              inputBg={inputBg}
              mutedText={mutedText}
              zonaList={zonaList}
              laporNama={laporNama}
              onLaporNamaChange={setLaporNama}
              laporKode={laporKode}
              onLaporKodeChange={setLaporKode}
              laporZonaId={laporZonaId}
              onLaporZonaIdChange={setLaporZonaId}
              laporKendaraan={laporKendaraan}
              onLaporKendaraanChange={setLaporKendaraan}
              laporPlat={laporPlat}
              onLaporPlatChange={setLaporPlat}
              laporKendala={laporKendala}
              onLaporKendalaChange={setLaporKendala}
              laporIsi={laporIsi}
              onLaporIsiChange={setLaporIsi}
              laporanList={laporanList}
              loading={loading}
              onBack={() => setOverlayPage(null)}
              onSubmitLaporan={handleKirimLaporan}
            />
          )}

          {/* LAYAR UTAMA */}
          {!overlayPage && (
            <>
              {/* REVISI #1: Banner Sapaan & Identitas Mode Aktif */}
              <UserGreetingBanner
                hasUserSession={hasUserSession}
                session={session}
                tiketAktif={tiketAktif}
                lokasiList={lokasiList}
                darkPhone={darkPhone}
              />

              {/* Banner Kunci Verifikasi Pos Gate-In (jika Sensor ANPR Gagal Baca Plat) */}
              {tiketAktif && (tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein) && (
                <div className="rounded-xl p-3 border border-red-500/45 bg-red-500/15 space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-red-400 font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div>Menunggu Verifikasi Pos Gate-In</div>
                      <div className={`text-[11px] font-normal mt-0.5 ${darkPhone ? 'text-white/85' : 'text-[#263746]'}`}>
                        Sensor ANPR gagal membaca plat nomor. Petugas Admin harus memasukkan plat & menekan <strong>Verifikasi</strong> di Pos Gate-In terlebih dahulu.
                      </div>
                    </div>
                  </div>
                  {onSwitchMode && !compactSplit && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => onSwitchMode('split')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#263746] text-white text-[11px] font-bold"
                      >
                        Buka Mode Split (Admin + HP)
                      </button>
                      <button
                        type="button"
                        onClick={() => onSwitchMode('admin')}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                      >
                        Verifikasi di Admin Pos →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Strip Posisi Parkir Live */}
              <div
                className={`rounded-xl px-3.5 py-2 border flex items-center justify-between text-xs ${
                  tiketAktif ? 'bg-[#2F8F68]/15 border-[#2F8F68]/40 text-[#2F8F68]' : cardBg
                }`}
              >
                <div className="flex items-center gap-2 font-semibold min-w-0">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Posisi:{' '}
                    {tiketAktif
                      ? tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein
                        ? 'Menunggu Verifikasi Pos Gate-In (Akses Terkunci)'
                        : `${tiketAktif.status_parkir}${parkedZone ? ` · ${parkedZone.nama_zona}` : ''} (${tiketAktif.kode_tiket})`
                      : guestBrowseMode
                        ? 'Mode Lihat Ketersediaan'
                        : 'Belum Gate In'}
                  </span>
                </div>
                {tiketAktif ? (
                  <span className="font-mono font-bold shrink-0">
                    {formatLiveDuration(tiketAktif.waktu_masuk_gatein)}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-[#D9A928] shrink-0">
                    {userRoleBadge}
                  </span>
                )}
              </div>

              {/* Kartu Lokasi, Filter Kendaraan & Rekomendasi */}
              <div className={`rounded-2xl p-3.5 border space-y-3 ${cardBg}`}>
                <div className="space-y-1.5">
                  <label className={`text-[11px] font-semibold ${mutedText}`}>Pilih Lokasi:</label>
                  <select
                    value={selectedLokasiId}
                    onChange={(e) => {
                      setSelectedLokasiId(Number(e.target.value));
                      setArahkanZonaId(null);
                      setRouteStarted(false);
                    }}
                    aria-label="Pilih Lokasi Parkir"
                    className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold ${inputBg}`}
                  >
                    {lokasiList.map((lok) => (
                      <option key={lok.id_lokasi} value={lok.id_lokasi}>
                        {lok.nama_lokasi}
                      </option>
                    ))}
                  </select>
                </div>

                {lokasiAktif && (
                  <div className="rounded-xl p-3 bg-[#263746] border border-[#2F8F68]/40 text-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{lokasiAktif.nama_lokasi}</div>
                      <div className="text-[10px] text-white/85 truncate">{lokasiAktif.alamat_lokasi}</div>
                    </div>
                    <a
                      href={getGoogleMapsUrl(lokasiAktif)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-[10px] font-bold flex items-center gap-1 shrink-0"
                    >
                      <span>Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  {['Mobil', 'Motor', 'Sepeda'].map((jenis) => {
                    const active = kendaraanFilter === jenis;
                    const locked = Boolean(tiketAktif && tiketAktif.jenis_kendaraan !== jenis);
                    return (
                      <button
                        key={jenis}
                        type="button"
                        onClick={() => {
                          if (locked) {
                            setShowLockedModal(true);
                          } else {
                            setKendaraanFilter(jenis);
                          }
                        }}
                        className={`min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors ${
                          active ? 'bg-[#2F8F68] text-white border-[#2F8F68]' : `${inputBg} opacity-90`
                        }`}
                      >
                        <VehicleTypeIcon jenis={jenis} className="w-3.5 h-3.5" />
                        <span>{jenis}</span>
                        {tiketAktif && active && <Lock className="w-3 h-3 text-[#D9A928]" />}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs pt-0.5">
                  <span className={mutedText}>
                    Tarif Lokasi Ini {isStaffSession ? '(Staff)' : isMemberActive ? '(Member -50%)' : ''}:
                  </span>
                  <span className="font-mono font-bold text-[#2F8F68]">
                    {tarifAktif === 0 ? 'GRATIS / Rp 0' : `${formatRupiah(tarifAktif)} / jam`}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Search className={`w-3.5 h-3.5 absolute left-3 top-3 ${mutedText}`} />
                    <input
                      value={tujuanQuery}
                      onChange={(e) => setTujuanQuery(e.target.value)}
                      placeholder="Ketik tujuan (atau pilih tombol di bawah)..."
                      className={`w-full min-h-[38px] pl-8 pr-3 rounded-xl border text-xs ${inputBg}`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {quickChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setTujuanQuery(chip)}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                          tujuanQuery.toLowerCase() === chip.toLowerCase()
                            ? 'bg-[#2F8F68] text-white border-[#2F8F68]'
                            : inputBg
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Kotak Rekomendasi Zona */}
                {rekomendasiZona && (
                  <div className="rounded-xl p-3 bg-[#2F8F68]/15 border border-[#2F8F68]/40 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#2F8F68]">
                        Rekomendasi: {rekomendasiZona.nama_zona}
                      </div>
                      <div className="text-xs font-semibold truncate">
                        Dekat {rekomendasiZona.area_dekat} ·{' '}
                        {getSlotInfo(rekomendasiZona, kendaraanFilter).kapasitas -
                          getSlotInfo(rekomendasiZona, kendaraanFilter).terisi}{' '}
                        slot tersisa
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleArahkanZona(rekomendasiZona)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#2F8F68] text-white text-xs font-semibold shrink-0"
                    >
                      Arahkan
                    </button>
                  </div>
                )}
              </div>

              {/* 4 Statistik Mini */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className={`rounded-xl p-2 border ${cardBg}`}>
                  <div className={`text-[10px] ${mutedText}`}>Tersedia</div>
                  <div className="font-mono text-sm font-bold text-[#2F8F68] mt-0.5">
                    {totalTersediaKendaraan}
                  </div>
                </div>
                <div className={`rounded-xl p-2 border ${cardBg}`}>
                  <div className={`text-[10px] ${mutedText}`}>Antre Masuk</div>
                  <div className="font-mono text-sm font-bold text-[#D9A928] mt-0.5">
                    {tiketAktif?.status_parkir === 'Antre Masuk' ? 1 : 0}
                  </div>
                </div>
                <div className={`rounded-xl p-2 border ${cardBg}`}>
                  <div className={`text-[10px] ${mutedText}`}>Terisi</div>
                  <div className="font-mono text-sm font-bold text-red-400 mt-0.5">
                    {totalTerisiKendaraan}
                  </div>
                </div>
                <div className={`rounded-xl p-2 border ${cardBg}`}>
                  <div className={`text-[10px] ${mutedText}`}>Antre Keluar</div>
                  <div className="font-mono text-sm font-bold text-sky-400 mt-0.5">
                    {tiketAktif?.status_parkir === 'Antre Keluar' ? 1 : 0}
                  </div>
                </div>
              </div>

              {/* Accordion Status Ketersediaan Parkiran */}
              <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                <button
                  type="button"
                  onClick={() => setStatusAccordionOpen(!statusAccordionOpen)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold"
                >
                  <span>Status Ketersediaan Parkiran ({kendaraanFilter})</span>
                  {statusAccordionOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#2F8F68]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#2F8F68]" />
                  )}
                </button>
                {statusAccordionOpen && (
                  <div className="px-3 pb-3 pt-1 border-t border-white/10 space-y-2">
                    {floorOptions.map((floor) => {
                      const isFloorOpen = Boolean(openFloors[floor]);
                      const zonesInFloor = zonaList.filter((z) => z.nama_kawasan_lantai === floor);
                      return (
                        <div key={floor} className={`rounded-xl border overflow-hidden ${inputBg}`}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenFloors((prev) => ({ ...prev, [floor]: !prev[floor] }))
                            }
                            className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold"
                          >
                            <span className="truncate">{floor}</span>
                            {isFloorOpen ? (
                              <ChevronUp className="w-4 h-4 text-[#2F8F68] shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#617181] shrink-0" />
                            )}
                          </button>
                          {isFloorOpen && (
                            <div className="p-2 pt-0 space-y-1.5 max-h-56 overflow-y-auto">
                              {zonesInFloor.map((z) => {
                                const { terisi, kapasitas } = getSlotInfo(z, kendaraanFilter);
                                const sisa = Math.max(0, kapasitas - terisi);
                                const penuh = sisa === 0;
                                return (
                                  <div
                                    key={z.id_zona}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                                      !penuh ? 'border-[#2F8F68]/45' : 'border-red-400/35'
                                    } ${cardBg}`}
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold truncate">{z.nama_zona}</div>
                                      <div className={`text-[10px] truncate ${mutedText}`}>
                                        Dekat: {z.area_dekat}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <div className="text-right">
                                        <div
                                          className={`font-mono text-xs font-bold ${
                                            penuh ? 'text-red-400' : 'text-[#2F8F68]'
                                          }`}
                                        >
                                          Sisa {sisa}/{kapasitas}
                                        </div>
                                        <div className={`text-[10px] ${mutedText}`}>
                                          {penuh ? 'Penuh' : 'Tersedia'}
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleArahkanZona(z)}
                                        className="w-8 h-8 rounded-lg bg-[#2F8F68]/15 text-[#2F8F68] flex items-center justify-center"
                                        title="Arahkan ke zona"
                                      >
                                        <Compass className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3-Tab Switcher (Navigasi · Find My Vehicle · Karcis Saya) */}
              <div className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${cardBg}`}>
                {[
                  { id: 'navigasi', label: 'Navigasi', icon: Compass },
                  { id: 'findmy', label: 'Find My Vehicle', icon: MapPin },
                  { id: 'karcis', label: 'Karcis Saya', icon: Ticket },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`min-h-[38px] px-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${
                        active ? 'bg-[#2F8F68] text-white' : mutedText
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* MODE GUEST TERKUNCI */}
              {!hasUserSession ? (
                <div className={`rounded-2xl p-6 border text-center space-y-3 ${cardBg}`}>
                  <div className="w-12 h-12 rounded-2xl bg-[#D9A928]/15 border border-[#D9A928]/35 text-[#D9A928] flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-bold">
                    {activeTab === 'navigasi'
                      ? 'Navigasi Terkunci (Mode Guest)'
                      : activeTab === 'findmy'
                        ? 'Find My Vehicle Terkunci (Mode Guest)'
                        : 'Karcis Saya Terkunci (Mode Guest)'}
                  </div>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    Anda sedang berada di Mode Lihat Ketersediaan. Buka Menu Awal untuk Gate-In, Kartu E-Money/Flazz, Scan QR Karcis, atau Masuk ID Terdaftar.
                  </p>
                  <button
                    type="button"
                    onClick={openMenuAwalClean}
                    className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Home className="w-4 h-4" />
                    <span>Buka Menu Awal</span>
                  </button>
                </div>
              ) : (
                <>
                  {activeTab === 'navigasi' && (
                    <NavigasiPetaTab
                      navSectionRef={navSectionRef}
                      cardBg={cardBg}
                      inputBg={inputBg}
                      mutedText={mutedText}
                      darkPhone={darkPhone}
                      tiketAktif={tiketAktif}
                      userRoleBadge={userRoleBadge}
                      zonaList={zonaList}
                      floorOptions={floorOptions}
                      lantaiAktif={lantaiAktif}
                      onSelectFloor={setLantaiAktif}
                      arahkanZonaId={arahkanZonaId}
                      tapInZonaId={tapInZonaId}
                      rekomendasiZona={rekomendasiZona}
                      routeStarted={routeStarted}
                      navMode={navMode}
                      onNavModeChange={setNavMode}
                      loading={loading}
                      onSelectZoneOnMap={(zona) => {
                        if (zona.khusus_staff === 1 && tiketAktif.peran_pengunjung !== 'Staff') {
                          notify('err', `${zona.nama_zona} khusus Staff/Dosen.`);
                          return;
                        }
                        setArahkanZonaId(zona.id_zona);
                        setTapInZonaId(zona.id_zona);
                        setRouteStarted(false);
                      }}
                      onStartRoute={(target) => {
                        setArahkanZonaId(target);
                        setTapInZonaId(target);
                        setRouteStarted(true);
                      }}
                      onTapIn={handleTapIn}
                      onTapOut={handleTapOut}
                      onOpenGateIn={() => {
                        setGateViaEmoney(false);
                        setGatePlat(session?.pengguna?.plat_nomor_kendaraan || '');
                        setGateKendaraan(kendaraanFilter);
                        setShowGateIn(true);
                      }}
                      onNotify={notify}
                    />
                  )}

                  {activeTab === 'findmy' && (
                    <FindMyVehicleTab
                      cardBg={cardBg}
                      inputBg={inputBg}
                      mutedText={mutedText}
                      darkPhone={darkPhone}
                      tiketAktif={tiketAktif}
                      parkedZone={parkedZone}
                      session={session}
                      fotoPatokan={fotoPatokan}
                      onUploadFoto={handleUploadFoto}
                      editCatatan={editCatatan}
                      onEditCatatanChange={(val) => {
                        catatanDirtyRef.current = true;
                        setEditCatatan(val);
                        setCatatanSaved(false);
                      }}
                      onSaveCatatan={handleUpdateCatatan}
                      catatanSaved={catatanSaved}
                      tapInZonaId={tapInZonaId}
                      onTapInZonaChange={setTapInZonaId}
                      zonaTersediaUntukTapIn={zonaTersediaUntukTapIn}
                      loading={loading}
                      onTapIn={handleTapIn}
                      onTapOut={handleTapOut}
                    />
                  )}

                  {activeTab === 'karcis' && (
                    <KarcisSayaTab
                      cardBg={cardBg}
                      inputBg={inputBg}
                      mutedText={mutedText}
                      tiketAktif={tiketAktif}
                      riwayatTiket={riwayatTiket}
                      lokasiList={lokasiList}
                      lokasiAktif={lokasiAktif}
                      session={session}
                      userRoleBadge={userRoleBadge}
                      tapInZonaId={tapInZonaId}
                      arahkanZonaId={arahkanZonaId}
                      rekomendasiZona={rekomendasiZona}
                      metodeBayar={metodeBayar}
                      onMetodeBayarChange={setMetodeBayar}
                      loading={loading}
                      onOpenCreateTempId={() => setShowCreateTempIdModal(true)}
                      onTapIn={handleTapIn}
                      onTapOut={handleTapOut}
                      onScanPos={handleScanPosGateOut}
                      onAttemptPay={handleAttemptPay}
                      onOpenGateIn={() => {
                        setGateViaEmoney(false);
                        setGatePlat(session?.pengguna?.plat_nomor_kendaraan || '');
                        setGateKendaraan(kendaraanFilter);
                        setShowGateIn(true);
                      }}
                      onOpenStruk={setStrukModalTiket}
                      onLogout={handleLogout}
                    />
                  )}
                </>
              )}
            </>
          )}
        </main>

        {/* MODAL: MENU AWAL */}
        <MenuAwalModal
          open={showMenuAwal}
          darkPhone={darkPhone}
          cardBg={cardBg}
          inputBg={inputBg}
          mutedText={mutedText}
          loading={loading}
          modalAlert={pesan}
          loginUser={loginUser}
          loginPin={loginPin}
          onLoginUserChange={setLoginUser}
          onLoginPinChange={setLoginPin}
          onLoginSubmit={handleLoginById}
          onEnterGuest={enterGuestBrowseMode}
          onOpenGateIn={() => {
            setGateViaEmoney(false);
            setGatePlat('');
            setGateKendaraan(kendaraanFilter);
            setShowMenuAwal(false);
            setShowGateIn(true);
          }}
          onOpenGateInEmoney={(uid) => {
            setGateViaEmoney(true);
            setGateUidMoney(uid || 'FLAZZ-8801');
            setGatePlat('');
            setGateKendaraan(kendaraanFilter);
            setShowMenuAwal(false);
            setShowGateIn(true);
          }}
          onTapEmoneySession={handleTapEmoneySession}
          onOpenQrUpload={() => {
            setShowMenuAwal(false);
            setShowQrUploadModal(true);
          }}
          onOpenRegister={() => setShowRegisterModal(true)}
          onOpenLupaAkun={openLupaAkunLayanan}
          showDemoPicker={showDemoPicker}
          onToggleDemoPicker={() => setShowDemoPicker(!showDemoPicker)}
          onQuickDemoLogin={handleQuickDemoLogin}
        />

        {/* MODAL REVISI #3: PERINGATAN BELUM SCAN POS KELUAR */}
        {showPosRequiredModal && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-amber-500/50 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`}>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-bold">Pembayaran Belum Bisa Dilakukan</h3>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                Anda belum melakukan <strong>Scan QR</strong> atau <strong>Tap Kartu</strong> di Pos Keluar (Gate-Out). Silakan pindai di Pos Gate-Out lalu tunggu konfirmasi petugas Admin
                {pendingPayInfo?.method ? ` sebelum membayar via ${pendingPayInfo.method}` : ''}.
              </p>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    const viaEmoney = pendingPayInfo?.method === 'Kartu E-Money / Flazz';
                    const uid = pendingPayInfo?.uidMoney || tiketAktif?.uid_money || 'FLAZZ-8801';
                    setShowPosRequiredModal(false);
                    await handleScanPosGateOut(viaEmoney, uid);
                  }}
                  className="w-full min-h-[42px] rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Kirim Scan / Tap Pos Keluar ke Petugas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPosRequiredModal(false)}
                  className={`w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: MENUNGGU KONFIRMASI PETUGAS POS GATE-OUT */}
        {showPosPendingModal && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-amber-500/50 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`}>
              <GateBarrierVisual
                status="warning"
                title="Menunggu Persetujuan Petugas Pos"
                subtitle="Permintaan Scan QR / Tap Kartu Pos Keluar sedang diperiksa petugas Admin."
                kodeTiket={tiketAktif?.kode_tiket}
              />
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                Demi keamanan gerbang keluar, pembayaran tidak dapat diproses sebelum Petugas Pos Admin menekan tombol <strong>Konfirmasi Scan Pos Gate-Out</strong> di dashboard Admin.
              </p>
              {onSwitchMode && !compactSplit && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPosPendingModal(false);
                      onSwitchMode('split');
                    }}
                    className="min-h-[38px] rounded-xl bg-[#263746] text-white text-[11px] font-bold"
                  >
                    Buka Split Admin + HP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPosPendingModal(false);
                      onSwitchMode('admin');
                    }}
                    className="min-h-[38px] rounded-xl bg-amber-500 text-[#263746] text-[11px] font-bold"
                  >
                    Konfirmasi di Admin →
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowPosPendingModal(false)}
                className={`w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`}
              >
                Mengerti (Tunggu Konfirmasi)
              </button>
            </div>
          </div>
        )}

        {/* MODAL: SCAN / UPLOAD QR KARCIS */}
        {showQrUploadModal && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full max-h-[92%] overflow-y-auto rounded-2xl border p-5 space-y-3.5 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">Scan / Unggah QR Karcis</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowQrUploadModal(false);
                    openMenuAwalClean();
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className={`text-xs ${mutedText}`}>
                Scan QR dengan kamera, unggah gambar QR, atau masukkan kode karcis secara manual.
              </p>

              <QrCameraScanner
                dark={!isLightPhone}
                onDetect={(text) => {
                  loginWithQrCode(text);
                }}
                onFallback={() => {}}
                onClose={() => {}}
              />

              <label className="w-full min-h-[64px] rounded-2xl border border-dashed border-[#2F8F68]/50 bg-[#2F8F68]/5 flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[#2F8F68] cursor-pointer">
                <Upload className="w-5 h-5" />
                <span>Unggah Gambar QR Karcis (PNG / JPG)</span>
                <input type="file" accept="image/*" onChange={handleUploadQrFile} className="hidden" />
              </label>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loginWithQrCode(qrManualInput);
                }}
                className="flex gap-2"
              >
                <input
                  required
                  value={qrManualInput}
                  onChange={(e) => setQrManualInput(e.target.value)}
                  placeholder="Atau ketik kode QR (cth: #PA-2026)"
                  className={`flex-1 min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}`}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[40px] px-4 rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                >
                  Scan
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: DAFTAR AKUN BARU */}
        {showRegisterModal && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <form onSubmit={handleRegisterSubmit} className={`w-full rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">Daftar Akun ParkirAja</span>
                <button type="button" onClick={() => setShowRegisterModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input required value={regNama} onChange={(e) => setRegNama(e.target.value)} placeholder="Nama Lengkap" className={`w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}`} />
              <div className="grid grid-cols-2 gap-2">
                <input required value={regHp} onChange={(e) => setRegHp(e.target.value)} placeholder="No. HP" className={`w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}`} />
                <input required value={regPlat} onChange={(e) => setRegPlat(e.target.value)} placeholder="Plat (D 1234 AB)" className={`w-full min-h-[38px] px-3 rounded-xl border text-xs uppercase ${inputBg}`} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required value={regUser} onChange={(e) => setRegUser(e.target.value)} placeholder="Username Baru" className={`w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}`} />
                <input required type="password" value={regPin} onChange={(e) => setRegPin(e.target.value)} placeholder="PIN 4-6 angka" className={`w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}`} />
              </div>
              <button type="submit" disabled={loading} className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold">
                Daftar & Aktifkan Diskon 10%
              </button>
            </form>
          </div>
        )}

        {/* MODAL: NAVIGASI TERKUNCI SAAT GUEST */}
        {showGuestNavBlockedModal && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full rounded-2xl border p-5 space-y-3 text-center ${cardBg}`}>
              <Lock className="w-8 h-8 text-[#D9A928] mx-auto" />
              <div className="font-display text-base font-bold">Navigasi Terkunci (Mode Guest)</div>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                Dalam Mode Lihat Ketersediaan, fitur arah rute hanya dapat dibuka setelah Anda Gate-In, Tap Kartu E-Money, atau masuk ID karcis.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowGuestNavBlockedModal(false)}
                  className={`flex-1 min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowGuestNavBlockedModal(false);
                    openMenuAwalClean();
                  }}
                  className="flex-1 min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                >
                  Buka Menu Awal
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: FORM GATE-IN (MENDUKUNG KARCIS QR & KARTU E-MONEY / FLAZZ) */}
        {showGateIn && (
          <div className="absolute inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3">
            <form onSubmit={handleGateIn} className={`w-full rounded-2xl p-5 border space-y-3.5 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">
                  {gateViaEmoney ? 'Gate-In Kartu E-Money / Flazz' : 'Gate-In Terbitkan Tiket'}
                </span>
                <button type="button" onClick={() => setShowGateIn(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Pilihan Jalur Masuk: Karcis Biasa vs Kartu E-Money/Flazz */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-white/10 bg-black/15 text-xs">
                <button
                  type="button"
                  onClick={() => setGateViaEmoney(false)}
                  className={`min-h-[34px] rounded-lg font-bold flex items-center justify-center gap-1.5 ${
                    !gateViaEmoney ? 'bg-[#2F8F68] text-white' : mutedText
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Karcis QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGateViaEmoney(true)}
                  className={`min-h-[34px] rounded-lg font-bold flex items-center justify-center gap-1.5 ${
                    gateViaEmoney ? 'bg-[#D9A928] text-[#263746]' : mutedText
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Kartu E-Money / Flazz</span>
                </button>
              </div>

              {gateViaEmoney && (
                <div className="space-y-1.5">
                  <label className={`text-[11px] font-semibold ${mutedText}`}>
                    Nomor / UID Kartu E-Money / Flazz
                  </label>
                  <input
                    required
                    value={gateUidMoney}
                    onChange={(e) => setGateUidMoney(e.target.value)}
                    placeholder="cth: FLAZZ-8801"
                    className={`w-full min-h-[38px] px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`}
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className={`text-[11px] font-semibold ${mutedText}`}>Lokasi Gate</label>
                <select
                  value={selectedLokasiId}
                  onChange={(e) => setSelectedLokasiId(Number(e.target.value))}
                  className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  {lokasiList.map((l) => (
                    <option key={l.id_lokasi} value={l.id_lokasi}>
                      {l.nama_lokasi}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['Mobil', 'Motor', 'Sepeda'].map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setGateKendaraan(j)}
                    className={`min-h-[38px] rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                      gateKendaraan === j ? 'bg-[#2F8F68] text-white border-[#2F8F68]' : inputBg
                    }`}
                  >
                    <VehicleTypeIcon jenis={j} className="w-3.5 h-3.5" />
                    <span>{j}</span>
                  </button>
                ))}
              </div>

              {gateKendaraan !== 'Sepeda' && (
                <div className="space-y-2">
                  <input
                    required={!gateSensorGagal}
                    disabled={gateSensorGagal}
                    value={gateSensorGagal ? '' : gatePlat}
                    onChange={(e) => setGatePlat(e.target.value)}
                    placeholder={gateSensorGagal ? 'Simulasi: Sensor ANPR Gagal Baca' : 'Plat Nomor (cth: D 1892 AB)'}
                    className={`w-full min-h-[42px] px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`}
                  />
                  <label className="flex items-center gap-2 text-[11px] text-amber-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={gateSensorGagal}
                      onChange={(e) => setGateSensorGagal(e.target.checked)}
                    />
                    <span>Simulasi Sensor ANPR Gagal Baca / Tanpa Plat</span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[44px] rounded-xl bg-[#2F8F68] text-white font-bold text-sm"
              >
                {gateViaEmoney ? 'Tap Kartu & Masuk Parkir' : 'Terbitkan Tiket Masuk'}
              </button>
            </form>
          </div>
        )}

        {/* MODAL: GATE-IN (SUKSES HIJAU vs DITAHAN VERIFIKASI POS ANPR) */}
        {gateInSuccessData && (() => {
          const isWaitingVerif = Boolean(
            gateInSuccessData.waitingVerif ||
            gateInSuccessData.tiket?.status_parkir === 'Menunggu Verifikasi Pos' ||
            gateInSuccessData.tiket?.peringatan_gatein
          );
          return (
            <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
              <div
                className={`w-full rounded-3xl border p-5 space-y-4 max-h-[92%] overflow-y-auto ${
                  isWaitingVerif ? 'border-red-500/60' : 'border-[#2F8F68]/50'
                } ${cardBg}`}
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setGateInSuccessData(null)}
                    className={`text-xs flex items-center gap-1 ${mutedText}`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Tutup</span>
                  </button>
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      isWaitingVerif ? 'bg-red-500/20 text-red-400' : 'bg-[#2F8F68]/20 text-[#2F8F68]'
                    }`}
                  >
                    {isWaitingVerif ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                  </div>
                </div>

                {isWaitingVerif ? (
                  <>
                    <div className="text-center space-y-1">
                      <h3 className="font-display text-base font-bold text-red-400">
                        Palang & QR Ditahan — Verifikasi Pos!
                      </h3>
                      <div className="text-xs font-semibold">
                        {lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi}
                      </div>
                    </div>

                    <GateBarrierVisual
                      status="warning"
                      title="Sensor ANPR Gagal Membaca Plat"
                      subtitle="Menunggu Admin menginput plat & menekan Verifikasi di Pos Gate-In."
                    />

                    <div className="p-3 rounded-xl border border-dashed border-red-400/50 bg-red-500/10 text-center space-y-1 text-[11px]">
                      <Lock className="w-5 h-5 text-red-400 mx-auto" />
                      <div className="font-bold text-red-400">Kode Karcis, QR & Akses Ditahan</div>
                      <div className={mutedText}>
                        Setelah petugas Admin memverifikasi plat nomor di Pos Gate-In, palang terbuka hijau dan Kode Karcis, QR, serta ID Sementara langsung aktif otomatis di HP Anda.
                      </div>
                    </div>

                    {onSwitchMode && !compactSplit && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setGateInSuccessData(null);
                            onSwitchMode('split');
                          }}
                          className="min-h-[38px] rounded-xl bg-[#263746] text-white text-[11px] font-bold"
                        >
                          Buka Split Admin + HP
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGateInSuccessData(null);
                            onSwitchMode('admin');
                          }}
                          className="min-h-[38px] rounded-xl bg-red-600 text-white text-[11px] font-bold"
                        >
                          Verifikasi di Admin →
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-center space-y-1">
                      <h3 className="font-display text-base font-bold">Selamat Memasuki Area Parkir!</h3>
                      <div className="text-xs font-semibold text-[#2F8F68]">
                        {lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi}
                      </div>
                    </div>

                    <GateBarrierVisual
                      status="open"
                      title="Palang Gate-In Terbuka Hijau!"
                      subtitle="Akses disetujui. Silakan menuju zona parkir tujuan Anda."
                      kodeTiket={gateInSuccessData.tiket.kode_tiket}
                    />

                    <div className="flex flex-col items-center gap-2">
                      <TicketQrSvg code={gateInSuccessData.tiket.kode_tiket} size={104} />
                      <button
                        type="button"
                        onClick={() =>
                          downloadTicketStrukPng({
                            tiket: gateInSuccessData.tiket,
                            lokasiNama: lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] text-[11px] font-bold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Struk Karcis Lengkap</span>
                      </button>
                    </div>
                  </>
                )}

                <div className={`rounded-xl p-3 border text-xs space-y-1.5 ${inputBg}`}>
                  <div className="flex justify-between">
                    <span className={mutedText}>Kode Karcis:</span>
                    <span className={`font-mono font-bold ${isWaitingVerif ? 'text-red-400' : 'text-[#2F8F68]'}`}>
                      {isWaitingVerif ? 'PENDING (Tunggu Verif Pos)' : gateInSuccessData.tiket.kode_tiket}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className={mutedText}>Kendaraan & Plat:</span>
                    <span className="font-mono font-bold">
                      {gateInSuccessData.tiket.jenis_kendaraan} · {gateInSuccessData.tiket.plat_nomor || 'Menunggu Verifikasi Pos'}
                    </span>
                  </div>
                  {gateInSuccessData.tiket.uid_money && (
                    <div className="flex justify-between">
                      <span className={mutedText}>Kartu E-Money:</span>
                      <span className="font-mono font-bold text-[#D9A928]">{gateInSuccessData.tiket.uid_money}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className={mutedText}>Waktu Masuk:</span>
                    <span className="font-mono">{formatWaktu(gateInSuccessData.tiket.waktu_masuk_gatein)}</span>
                  </div>
                </div>

                {!isWaitingVerif && gateInSuccessData.isGuest ? (
                  <form
                    onSubmit={handleSaveTempId}
                    className="rounded-2xl p-3.5 border border-[#D9A928]/50 bg-[#D9A928]/10 space-y-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#D9A928]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Buat ID Sementara (Sangat Disarankan!)</span>
                    </div>
                    <p className={`text-[11px] ${mutedText}`}>
                      Berguna sebagai cadangan karcis digital jika karcis fisik hilang. ID sementara otomatis terhapus setelah bayar.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        value={tempIdInput}
                        onChange={(e) => setTempIdInput(e.target.value)}
                        placeholder="Buat ID"
                        className={`min-h-[38px] px-3 rounded-xl border text-xs font-mono ${inputBg}`}
                      />
                      <input
                        required
                        value={tempPinInput}
                        onChange={(e) => setTempPinInput(e.target.value)}
                        placeholder="PIN 4 angka"
                        className={`min-h-[38px] px-3 rounded-xl border text-xs font-mono ${inputBg}`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                    >
                      Simpan ID & Lanjutkan
                    </button>
                  </form>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    setGateInSuccessData(null);
                    setActiveTab(isWaitingVerif ? 'karcis' : 'navigasi');
                  }}
                  className={`w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  {isWaitingVerif
                    ? 'Lihat Status di Karcis Saya'
                    : gateInSuccessData.isGuest
                      ? 'Lewati (Belum Mau Buat ID)'
                      : 'Lanjutkan ke Peta Navigasi'}
                </button>
              </div>
            </div>
          );
        })()}

        {/* MODAL: BUAT ID SEMENTARA */}
        {showCreateTempIdModal && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <form onSubmit={handleSaveTempId} className={`w-full rounded-2xl border p-5 space-y-3 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">Buat / Ubah ID Sementara</span>
                <button type="button" onClick={() => setShowCreateTempIdModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input required value={tempIdInput} onChange={(e) => setTempIdInput(e.target.value)} placeholder="Buat ID" className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}`} />
              <input required value={tempPinInput} onChange={(e) => setTempPinInput(e.target.value)} placeholder="PIN 4 angka" className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}`} />
              <button type="submit" disabled={loading} className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold">
                Simpan ID Sementara
              </button>
            </form>
          </div>
        )}

        {/* MODAL: AKUN SAYA (LIHAT DATA AKUN / ID SEMENTARA AKTIF) */}
        {showAccountModal && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border p-5 space-y-3.5 shadow-2xl ${cardBg}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCircle className="w-5 h-5 text-[#2F8F68]" />
                  <h3 className="font-display text-base font-bold">Akun Saya & ID Aktif</h3>
                </div>
                <button type="button" onClick={() => setShowAccountModal(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!hasUserSession ? (
                <div className="space-y-3 text-xs">
                  <div className={`p-3.5 rounded-xl border ${inputBg}`}>
                    <div className="font-bold text-amber-400">Anda sedang dalam Mode Guest</div>
                    <p className={`mt-1 leading-relaxed ${mutedText}`}>
                      Belum ada akun atau ID karcis yang masuk. Masuk dengan ID Terdaftar / Member, E-Money, atau Gate-In baru untuk memiliki ID aktif.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountModal(false);
                      openMenuAwalClean();
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white font-bold"
                  >
                    Buka Menu Awal (Login / Gate-In)
                  </button>
                </div>
              ) : session?.role === 'pengguna' && session.pengguna ? (
                <div className="space-y-2.5 text-xs">
                  <div className={`p-3.5 rounded-xl border space-y-1.5 ${inputBg}`}>
                    <div className="flex justify-between">
                      <span className={mutedText}>Nama Lengkap</span>
                      <span className="font-bold">{session.pengguna.nama_lengkap}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={mutedText}>ID / Username</span>
                      <span className="font-mono font-bold text-[#2F8F68]">{session.pengguna.username_pengguna}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={mutedText}>Status Akun</span>
                      <span className="font-bold text-[#D9A928]">
                        {session.pengguna.status_akun} (Diskon {session.pengguna.diskon_persen}%)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className={mutedText}>Plat Terdaftar</span>
                      <span className="font-mono font-bold">{session.pengguna.plat_nomor_kendaraan || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={mutedText}>Kartu E-Money</span>
                      <span className="font-mono">{session.pengguna.uid_money || '-'}</span>
                    </div>
                    {session.pengguna.berlaku_sampai && (
                      <div className="flex justify-between">
                        <span className={mutedText}>Berlaku s.d.</span>
                        <span className="font-mono">{session.pengguna.berlaku_sampai}</span>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAccountModal(false);
                        setOverlayPage('member');
                      }}
                      className="min-h-[38px] rounded-xl bg-[#D9A928] text-[#263746] font-bold"
                    >
                      Paket Member
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAccountModal(false);
                        setActiveTab('karcis');
                      }}
                      className="min-h-[38px] rounded-xl bg-[#2F8F68] text-white font-bold"
                    >
                      Lihat Karcis Saya
                    </button>
                  </div>
                </div>
              ) : session?.role === 'staff' && session.staff ? (
                <div className={`p-3.5 rounded-xl border space-y-1.5 text-xs ${inputBg}`}>
                  <div className="flex justify-between">
                    <span className={mutedText}>Nama Staff / Dosen</span>
                    <span className="font-bold">{session.staff.nama_pemilik}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={mutedText}>ID Staff</span>
                    <span className="font-mono font-bold text-[#D9A928]">{session.staff.username_staff}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className={mutedText}>Jabatan</span>
                    <span className="font-semibold">{session.staff.jabatan_pemilik}</span>
                  </div>
                </div>
              ) : (
                (() => {
                  const isPendingGateIn = Boolean(
                    tiketAktif &&
                    (tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein)
                  );
                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className={`p-3.5 rounded-xl border space-y-1.5 ${inputBg}`}>
                        <div className="font-bold text-[#2F8F68]">Sesi Karcis Tamu / ID Sementara</div>
                        <div className="flex justify-between">
                          <span className={mutedText}>Kode Tiket Aktif</span>
                          <span className="font-mono font-bold">
                            {isPendingGateIn ? 'PENDING (Verif Pos)' : tiketAktif?.kode_tiket || '-'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={mutedText}>ID Sementara</span>
                          <span className="font-mono font-bold text-[#D9A928]">
                            {isPendingGateIn
                              ? 'Terkunci (Verif Pos)'
                              : tiketAktif?.id_sementara || 'Belum dibuat'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={mutedText}>PIN Sementara</span>
                          <span className="font-mono font-bold">
                            {isPendingGateIn ? '-' : tiketAktif?.pin_sementara || '-'}
                          </span>
                        </div>
                        {(tiketAktif?.uid_money || session?.uid_money) && (
                          <div className="flex justify-between">
                            <span className={mutedText}>UID E-Money / Flazz</span>
                            <span className="font-mono font-bold text-sky-400">
                              {tiketAktif?.uid_money || session?.uid_money}
                            </span>
                          </div>
                        )}
                      </div>
                      {tiketAktif && !tiketAktif.id_pengguna && !isPendingGateIn && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowAccountModal(false);
                            setTempIdInput(tiketAktif.id_sementara || '');
                            setTempPinInput(tiketAktif.pin_sementara || '');
                            setShowCreateTempIdModal(true);
                          }}
                          className="w-full min-h-[38px] rounded-xl bg-[#2F8F68] text-white font-bold"
                        >
                          Atur / Ubah ID Sementara
                        </button>
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        )}

        {/* MODAL: POP-UP SELAMAT DATANG SAAT MASUK / BUKA KEMBALI APLIKASI */}
        {welcomePopup && !showMenuAwal && (
          <div className="absolute inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-[#2F8F68]/50 p-5 space-y-3.5 shadow-2xl ${cardBg}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#2F8F68]">
                    {welcomePopup.isReturning ? 'Sesi Aktif Kembali' : 'Selamat Datang di ParkirAja'}
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug">
                    Halo, {welcomePopup.nama}!
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setWelcomePopup(null)}
                  className="p-1 rounded-lg hover:bg-white/10"
                  aria-label="Tutup Sambutan"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className={`rounded-2xl p-3.5 border space-y-2 text-xs ${inputBg}`}>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>ID Aktif</span>
                  <span className="font-mono font-bold text-[#2F8F68] text-right">
                    {welcomePopup.idLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>Status Akun</span>
                  <span className="font-semibold text-[#D9A928] text-right">
                    {welcomePopup.statusAkun}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>Lokasi</span>
                  <span className="font-semibold text-right">{welcomePopup.lokasiNama}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>Kendaraan & Plat</span>
                  <span className="font-mono font-bold text-right">{welcomePopup.kendaraanPlat}</span>
                </div>
                <div className="pt-1.5 border-t border-white/10 space-y-0.5">
                  <div className={`text-[10px] ${mutedText}`}>Status & Posisi Parkir</div>
                  <div className="font-semibold text-[#2F8F68] leading-relaxed">
                    {welcomePopup.posisiText}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWelcomePopup(null);
                    setActiveTab(welcomePopup.hasActiveTicket ? 'karcis' : 'navigasi');
                  }}
                  className="min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                >
                  {welcomePopup.hasActiveTicket ? 'Buka Karcis Saya' : 'Lihat Zona'}
                </button>
                <button
                  type="button"
                  onClick={() => setWelcomePopup(null)}
                  className={`min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: PEMBAYARAN BERHASIL */}
        {paymentReceipt && (
          <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-[#2F8F68]/50 p-5 space-y-4 text-center ${cardBg}`}>
              <div className="w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold">Pembayaran Berhasil!</h3>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Terima kasih telah menggunakan ParkirAja. Palang Gate-Out terbuka hijau.
                </p>
              </div>
              <GateBarrierVisual
                status="open"
                title="Palang Gate-Out Terbuka Hijau!"
                subtitle="Transaksi lunas — kendaraan dipersilakan keluar gerbang."
                kodeTiket={paymentReceipt.kode_tiket}
              />
              <div className={`rounded-xl p-3 border text-xs space-y-1.5 text-left ${inputBg}`}>
                <div className="flex justify-between">
                  <span className={mutedText}>Kode Tiket:</span>
                  <span className="font-mono font-bold">{paymentReceipt.kode_tiket}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Tipe Keluar:</span>
                  <span className="font-semibold">{paymentReceipt.tipe_keluar}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Metode Bayar:</span>
                  <span className="font-semibold">{paymentReceipt.metode_bayar}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Total Dibayar:</span>
                  <span className="font-mono font-bold text-[#2F8F68]">
                    {formatRupiah(paymentReceipt.total_bayar)}
                  </span>
                </div>
              </div>
              {paymentReceipt.idSementaraDihapus && (
                <div className="p-2.5 rounded-xl bg-[#D9A928]/15 border border-[#D9A928]/40 text-[11px] text-[#D9A928] font-semibold">
                  ID Sementara tamu pada karcis ini telah dihapus otomatis dari sistem.
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadTicketStrukPng({
                      tiket: paymentReceipt,
                      lokasiNama: lokasiList.find((l) => l.id_lokasi === paymentReceipt.id_lokasi)?.nama_lokasi,
                    })
                  }
                  className={`min-h-[42px] rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 ${inputBg}`}
                >
                  <Download className="w-3.5 h-3.5 text-[#2F8F68]" />
                  <span>Unduh Struk</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseReceiptToMenu}
                  className="min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        )}

        <TicketStrukModal
          tiket={strukModalTiket}
          lokasiNama={lokasiList.find((l) => l.id_lokasi === strukModalTiket?.id_lokasi)?.nama_lokasi}
          onClose={() => setStrukModalTiket(null)}
        />

        {/* MODAL: KENDARAAN TERKUNCI */}
        {showLockedModal && (
          <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className={`w-full rounded-2xl p-5 border space-y-3 text-center ${cardBg}`}>
              <Lock className="w-7 h-7 text-[#D9A928] mx-auto" />
              <div className="font-display text-base font-bold">Jenis Kendaraan Terkunci</div>
              <p className={`text-xs ${mutedText}`}>
                Saat tiket aktif ({tiketAktif?.jenis_kendaraan}), jenis kendaraan dikunci sampai pembayaran selesai.
              </p>
              <button
                type="button"
                onClick={() => setShowLockedModal(false)}
                className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}

        {/* MODAL: KONFIRMASI TAP-IN ZONA BERHASIL */}
        {tapInSuccessModal && (
          <div className="absolute inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-[#2F8F68]/60 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`}>
              <div className="w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold">Tap-In Zona Berhasil!</h3>
                <p className={`text-xs ${mutedText}`}>
                  Posisi kendaraan untuk tiket <strong className="font-mono">{tapInSuccessModal.kodeTiket}</strong> berhasil dicatat di zona parkir.
                </p>
              </div>
              <div className={`rounded-2xl p-3.5 border text-left text-xs space-y-1.5 ${inputBg}`}>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>Zona Terparkir</span>
                  <span className="font-bold text-[#2F8F68]">{tapInSuccessModal.zona?.nama_zona || 'Zona Terpilih'}</span>
                </div>
                {tapInSuccessModal.zona && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span className={mutedText}>Lantai / Kawasan</span>
                      <span className="font-semibold text-right">{tapInSuccessModal.zona.nama_kawasan_lantai}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className={mutedText}>Dekat Area</span>
                      <span className="font-semibold text-[#D9A928] text-right">{tapInSuccessModal.zona.area_dekat}</span>
                    </div>
                  </>
                )}
                {tapInSuccessModal.catatan && (
                  <div className="pt-1 border-t border-white/10">
                    <span className={`block text-[10px] ${mutedText}`}>Catatan Posisi:</span>
                    <span className="font-medium">{tapInSuccessModal.catatan}</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTapInSuccessModal(null);
                    setActiveTab('findmy');
                  }}
                  className="min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
                >
                  Lihat Find My Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => setTapInSuccessModal(null)}
                  className={`min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: KONFIRMASI SIMPAN POSISI FIND MY VEHICLE */}
        {saveCatatanSuccessModal && (
          <div className="absolute inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
            <div className={`w-full rounded-3xl border border-[#2F8F68]/60 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`}>
              <div className="w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold">Posisi Kendaraan Tersimpan!</h3>
                <p className={`text-xs ${mutedText}`}>
                  Catatan lokasi Anda telah tersimpan pada karcis <strong className="font-mono">{saveCatatanSuccessModal.kodeTiket}</strong>.
                </p>
              </div>
              <div className={`rounded-2xl p-3.5 border text-left text-xs space-y-1.5 ${inputBg}`}>
                <div className="flex justify-between gap-2">
                  <span className={mutedText}>Zona</span>
                  <span className="font-bold text-[#2F8F68]">
                    {saveCatatanSuccessModal.zona
                      ? `${saveCatatanSuccessModal.zona.nama_zona} (${saveCatatanSuccessModal.zona.area_dekat})`
                      : 'Belum Tap-In Zona'}
                  </span>
                </div>
                <div>
                  <span className={`block text-[10px] ${mutedText}`}>Catatan Posisi:</span>
                  <div className="font-semibold mt-0.5">{saveCatatanSuccessModal.catatan}</div>
                </div>
                {saveCatatanSuccessModal.hasFoto && (
                  <div className="text-[11px] text-[#2F8F68] font-semibold">
                    ✓ Foto patokan tiang/area juga terlampir
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSaveCatatanSuccessModal(null)}
                className="w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
              >
                Mengerti & Tutup
              </button>
            </div>
          </div>
        )}

        {/* MODAL: PANDUAN */}
        {showPanduan && (
          <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className={`w-full rounded-2xl p-5 border space-y-3 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-base font-bold">Panduan ParkirAja</span>
                <button type="button" onClick={() => setShowPanduan(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className={`text-xs space-y-2 list-decimal pl-4 ${mutedText}`}>
                <li>Pilih mode <b>Guest</b>, <b>Gate-In Karcis QR</b>, atau <b>Simulasi Kartu E-Money / Flazz</b>.</li>
                <li>Tekan <b>Arahkan</b> untuk menuju tab Navigasi, lalu tekan <b>Mulai Rute Navigasi</b> saat siap berjalan.</li>
                <li>Opsional lakukan <b>Tap-In</b> dan <b>Tap-Out Zona</b> untuk fitur Find My Vehicle.</li>
                <li>Di tab <b>Karcis Saya</b>, lakukan <b>Scan QR / Tap Kartu di Pos Keluar</b> sebelum membayar via Digital atau Kartu E-Money / Flazz.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* PANEL PANDUAN PENDAMPING DESKTOP */}
      {!compactSplit && (
        <aside className="hidden lg:block space-y-4">
          <div className="bg-white rounded-2xl border border-[#263746]/10 p-6 space-y-3">
            <div className="text-xs font-bold text-[#2F8F68] uppercase tracking-wider">Mode Simulasi HP Pengguna</div>
            <h1 className="font-display text-2xl font-bold text-[#263746]">
              Pratinjau Aplikasi Pengunjung & Member
            </h1>
            <p className="text-sm text-[#617181] leading-relaxed">
              Setiap Gate-In, Kartu E-Money/Flazz, Scan QR, Tap-In, Tap-Out, Scan Pos Gate-Out, dan Laporan yang Anda lakukan di simulasi HP langsung tersinkronisasi ke database dan terlihat real-time di Terminal Admin Desktop.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[#263746]/10">
                <div className="font-bold text-[#263746]">Akun Demo Member / User</div>
                <div className="font-mono text-[#2F8F68] mt-1">member_pvj / 1234 (-50%)</div>
                <div className="font-mono text-[#617181] mt-0.5">user_biasa / 1234 (-10%)</div>
                <div className="font-mono text-[#263746] mt-0.5">Flazz: FLAZZ-8801</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-[#263746]/10">
                <div className="font-bold text-[#263746]">Akun Demo Staff & Tiket</div>
                <div className="font-mono text-[#D9A928] mt-1">staffpvj01 · dosen01 / 1234</div>
                <div className="font-mono text-[#617181] mt-0.5">demo1 · demo2 · demo3 / 1234</div>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
