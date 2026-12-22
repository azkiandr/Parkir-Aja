import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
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
  X
} from "lucide-react";
import { apiFetch, formatRupiah, formatWaktu } from "../api.js";
import { ParkirAjaLogo } from "./ParkirAjaLogo.jsx";
import { TicketStrukModal, downloadTicketStrukPng } from "./TicketStrukModal.jsx";
import {
  GateBarrierVisual,
  TicketQrSvg,
  VehicleTypeIcon,
  decodeQrFromFile,
  formatLiveDuration
} from "./VisualWidgets.jsx";
import { AkunMemberPage } from "./user/AkunMemberPage.jsx";
import { FindMyVehicleTab } from "./user/FindMyVehicleTab.jsx";
import { KarcisSayaTab } from "./user/KarcisSayaTab.jsx";
import { LayananLaporanPage } from "./user/LayananLaporanPage.jsx";
import { MenuAwalModal } from "./user/MenuAwalModal.jsx";
import { NavigasiPetaTab } from "./user/NavigasiPetaTab.jsx";
import { QrCameraScanner } from "./user/QrCameraScanner.jsx";
import { AnprManualInput } from "./user/AnprManualInput.jsx";
import { UserGreetingBanner } from "./user/UserGreetingBanner.jsx";
export function MobileUserMode({
  session,
  onSessionChange,
  lokasiList,
  onDataMutated,
  refreshTrigger,
  launchRequest = null,
  onSwitchMode = null,
  compactSplit = false
}) {
  const initialHasSession = Boolean(session && session.role !== "admin");
  const [darkPhone, setDarkPhone] = useState(true);
  const [activeTab, setActiveTab] = useState("navigasi");
  const [overlayPage, setOverlayPage] = useState(null);
  const [guestBrowseMode, setGuestBrowseMode] = useState(!initialHasSession);
  const [experienceMode, setExperienceMode] = useState("demo");
  const [showCameraScan, setShowCameraScan] = useState(false);
  const [selectedLokasiId, setSelectedLokasiId] = useState(1);
  const [zonaList, setZonaList] = useState([]);
  const [paketList, setPaketList] = useState([]);
  const [tiketList, setTiketList] = useState([]);
  const [laporanList, setLaporanList] = useState([]);
  const [kendaraanFilter, setKendaraanFilter] = useState("Mobil");
  const [lantaiAktif, setLantaiAktif] = useState("");
  const [tujuanQuery, setTujuanQuery] = useState("");
  const [arahkanZonaId, setArahkanZonaId] = useState(null);
  const [routeStarted, setRouteStarted] = useState(false);
  const [navMode, setNavMode] = useState("visual_suara");
  const navSectionRef = useRef(null);
  const [statusAccordionOpen, setStatusAccordionOpen] = useState(false);
  const [openFloors, setOpenFloors] = useState({});
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [, setTick] = useState(0);
  const [showMenuAwal, setShowMenuAwal] = useState(!initialHasSession);
  const [welcomePopup, setWelcomePopup] = useState(null);
  const [showDemoPicker, setShowDemoPicker] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showQrUploadModal, setShowQrUploadModal] = useState(false);
  const [qrManualInput, setQrManualInput] = useState("");
  const [showGateIn, setShowGateIn] = useState(false);
  const [gateInSuccessData, setGateInSuccessData] = useState(null);
  const [showCreateTempIdModal, setShowCreateTempIdModal] = useState(false);
  const [tempIdInput, setTempIdInput] = useState("");
  const [tempPinInput, setTempPinInput] = useState("");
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
  const [gateKendaraan, setGateKendaraan] = useState("Mobil");
  const [gatePlat, setGatePlat] = useState("");
  const [gateSensorGagal, setGateSensorGagal] = useState(false);
  const [gateViaEmoney, setGateViaEmoney] = useState(false);
  const [gateUidMoney, setGateUidMoney] = useState("FLAZZ-8801");
  const [loginUser, setLoginUser] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [regUser, setRegUser] = useState("");
  const [regPin, setRegPin] = useState("");
  const [regNama, setRegNama] = useState("");
  const [regHp, setRegHp] = useState("");
  const [regPlat, setRegPlat] = useState("");
  const [tapInZonaId, setTapInZonaId] = useState(0);
  const [editCatatan, setEditCatatan] = useState("");
  const [catatanSaved, setCatatanSaved] = useState(false);
  const [fotoPatokan, setFotoPatokan] = useState(null);
  const [metodeBayar, setMetodeBayar] = useState("QRIS");
  const [laporNama, setLaporNama] = useState("");
  const [laporKode, setLaporKode] = useState("");
  const [laporZonaId, setLaporZonaId] = useState("");
  const [laporKendaraan, setLaporKendaraan] = useState("");
  const [laporPlat, setLaporPlat] = useState("");
  const [laporKendala, setLaporKendala] = useState("Kendala Mesin Pemindai");
  const [laporIsi, setLaporIsi] = useState("");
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
    const id = setInterval(() => setTick((t) => t + 1), 1e3);
    return () => clearInterval(id);
  }, []);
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
    if (action === "guest") {
      enterGuestBrowseMode();
    } else if (action === "gatein") {
      setGateViaEmoney(false);
      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || "");
      setGateKendaraan(payload?.jenis_kendaraan || kendaraanFilter);
      setShowMenuAwal(false);
      setShowGateIn(true);
    } else if (action === "gatein_emoney") {
      setGateViaEmoney(true);
      setGateUidMoney(payload?.uid_money || "FLAZZ-8801");
      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || "");
      setGateKendaraan(payload?.jenis_kendaraan || kendaraanFilter);
      setShowMenuAwal(false);
      setShowGateIn(true);
    } else if (action === "qr") {
      setShowMenuAwal(false);
      setShowQrUploadModal(true);
    } else if (action === "register") {
      setShowMenuAwal(false);
      setShowRegisterModal(true);
    } else if (action === "session_opened") {
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      if (targetTab) setActiveTab(targetTab);
      pendingWelcomeRef.current = { token: session?.token || "opened", isReturning: false };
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
        apiFetch("/api/paket"),
        apiFetch(`/api/laporan?id_lokasi=${idLokasi}`)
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
      notify("err", err.message);
    }
  }
  function buildAndShowWelcome(activeSession, list, zonesOverride = null, isReturning = false) {
    if (!activeSession || activeSession.role === "admin") return;
    const zonesSource = zonesOverride || zonaList;
    const aktif = (list || []).find((t) => t.status_parkir !== "Lunas" && t.status_parkir !== "Darurat");
    const isPendingGateIn = Boolean(
      aktif && (aktif.status_parkir === "Menunggu Verifikasi Pos" || aktif.peringatan_gatein)
    );
    const displayName = activeSession.pengguna?.nama_lengkap || activeSession.staff?.nama_pemilik || activeSession.pengguna?.username_pengguna || activeSession.staff?.username_staff || aktif?.id_sementara || (aktif?.uid_money ? `Pemegang ${aktif.uid_money}` : "Pengunjung ParkirAja");
    const idLabel = activeSession.pengguna?.username_pengguna || activeSession.staff?.username_staff || (isPendingGateIn ? "Pending Verifikasi Pos" : aktif?.id_sementara) || aktif?.uid_money || activeSession.uid_money || (isPendingGateIn ? "Menunggu Pos" : aktif?.kode_tiket) || "-";
    const statusAkun = activeSession.pengguna ? `${activeSession.pengguna.status_akun} (Diskon ${activeSession.pengguna.diskon_persen}%)` : activeSession.staff ? activeSession.staff.jabatan_pemilik || "Staff / Dosen" : activeSession.viaEmoney || aktif?.uid_money ? "Kartu E-Money / Flazz" : "Pengunjung Karcis Aktif";
    const locId = aktif?.id_lokasi || activeSession.staff?.id_lokasi || activeSession.pengguna?.id_lokasi_langganan || lokasiAktif?.id_lokasi || selectedLokasiId;
    const locObj = lokasiList.find((l) => l.id_lokasi === locId) || lokasiAktif;
    const zoneObj = aktif?.id_zona ? zonesSource.find((z) => z.id_zona === aktif.id_zona) : null;
    const kendaraanPlat = aktif ? `${aktif.jenis_kendaraan} \xB7 ${aktif.plat_nomor || (aktif.jenis_kendaraan === "Sepeda" ? "Sepeda" : "Menunggu Verif Pos")}` : activeSession.pengguna?.plat_nomor_kendaraan ? `Plat Terdaftar: ${activeSession.pengguna.plat_nomor_kendaraan}` : "Belum ada kendaraan masuk gate";
    const posisiText = aktif ? isPendingGateIn ? "Menunggu Verifikasi Petugas Pos Gate-In" : zoneObj ? `Terparkir di ${zoneObj.nama_zona} (${zoneObj.nama_kawasan_lantai} \xB7 Dekat ${zoneObj.area_dekat})` : `${aktif.status_parkir} \xB7 Belum Tap-In Zona (${aktif.kode_tiket})` : "Belum ada karcis parkir aktif \u2014 silakan Gate-In saat memasuki gerbang.";
    setWelcomePopup({
      nama: displayName,
      idLabel,
      statusAkun,
      lokasiNama: locObj?.nama_lokasi || "ParkirAja",
      kendaraanPlat,
      posisiText,
      kodeTiket: isPendingGateIn ? null : aktif?.kode_tiket || null,
      isReturning,
      hasActiveTicket: Boolean(aktif)
    });
  }
  async function loadMyTickets(activeSession) {
    if (!activeSession || activeSession.role === "admin") {
      setTiketList([]);
      return;
    }
    try {
      const list = await apiFetch("/api/tiket/ku", {}, activeSession.token);
      setTiketList(list);
      const aktif = list.find((t) => t.status_parkir !== "Lunas" && t.status_parkir !== "Darurat");
      let zonesForWelcome = zonaList;
      if (aktif?.id_lokasi && aktif.id_lokasi !== selectedLokasiId) {
        try {
          zonesForWelcome = await apiFetch(`/api/zona?id_lokasi=${aktif.id_lokasi}`);
        } catch {
        }
      }
      if (aktif) {
        const prev = prevTicketStateRef.current[aktif.id_tiket];
        if (prev) {
          if ((prev.status_parkir === "Menunggu Verifikasi Pos" || prev.peringatan_gatein) && aktif.status_parkir !== "Menunggu Verifikasi Pos" && !aktif.peringatan_gatein) {
            notify("ok", `Plat ${aktif.plat_nomor || ""} diverifikasi Petugas Pos Gate-In! Palang terbuka hijau & QR Karcis ${aktif.kode_tiket} aktif.`);
            setGateInSuccessData(
              (cur) => cur && cur.tiket?.id_tiket === aktif.id_tiket ? { ...cur, tiket: aktif, waitingVerif: false } : cur
            );
          }
          if (Number(prev.sudah_scan_pos) === 2 && Number(aktif.sudah_scan_pos) === 1) {
            notify("ok", `Petugas Pos Gate-Out menyetujui scan tiket ${aktif.kode_tiket}! Silakan lanjutkan pembayaran.`);
            setShowPosPendingModal(false);
          }
        }
        prevTicketStateRef.current[aktif.id_tiket] = {
          status_parkir: aktif.status_parkir,
          peringatan_gatein: aktif.peringatan_gatein,
          sudah_scan_pos: aktif.sudah_scan_pos
        };
        if (lastCatatanTicketIdRef.current !== aktif.id_tiket || !catatanDirtyRef.current) {
          setEditCatatan(aktif.catatan_posisi_by_user || "");
          lastCatatanTicketIdRef.current = aktif.id_tiket;
        }
        const isPendingGateIn = aktif.status_parkir === "Menunggu Verifikasi Pos" || Boolean(aktif.peringatan_gatein);
        setLaporKode(isPendingGateIn ? "" : aktif.kode_tiket);
        setLaporKendaraan(aktif.jenis_kendaraan);
        setLaporPlat(aktif.plat_nomor || "");
        setLaporNama(activeSession?.pengguna?.nama_lengkap || activeSession?.staff?.nama_pemilik || "");
        setKendaraanFilter(aktif.jenis_kendaraan);
        setSelectedLokasiId(aktif.id_lokasi);
      } else if (activeSession?.pengguna || activeSession?.staff) {
        setLaporNama(activeSession?.pengguna?.nama_lengkap || activeSession?.staff?.nama_pemilik || "");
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
  useEffect(() => {
    const id = setInterval(() => {
      loadPublicData(lokasiAktif?.id_lokasi || selectedLokasiId);
      if (session && session.role !== "admin") {
        loadMyTickets(session);
      }
    }, 2500);
    return () => clearInterval(id);
  }, [lokasiAktif?.id_lokasi, selectedLokasiId, session]);
  const hasUserSession = Boolean(session && session.role !== "admin") && !guestBrowseMode;
  const tiketAktif = hasUserSession ? tiketList.find((t) => t.status_parkir !== "Lunas" && t.status_parkir !== "Darurat") : void 0;
  const riwayatTiket = hasUserSession ? tiketList.filter((t) => t.status_parkir === "Lunas" || t.status_parkir === "Darurat") : [];
  function getSlotInfo(z, jenis) {
    if (jenis === "Mobil") return { terisi: z.terisi_mobil, kapasitas: z.kapasitas_mobil };
    if (jenis === "Motor") return { terisi: z.terisi_motor, kapasitas: z.kapasitas_motor };
    return { terisi: z.terisi_sepeda, kapasitas: z.kapasitas_sepeda };
  }
  const floorOptions = Array.from(new Set(zonaList.map((z) => z.nama_kawasan_lantai)));
  const isStaffSession = hasUserSession && session?.role === "staff";
  const isMemberActive = hasUserSession && session?.pengguna && session.pengguna.status_akun !== "Biasa" && session.pengguna.id_lokasi_langganan === (lokasiAktif?.id_lokasi || selectedLokasiId);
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
        (z) => z.area_dekat.toLowerCase().includes(q) || z.nama_zona.toLowerCase().includes(q) || z.nama_kawasan_lantai.toLowerCase().includes(q)
      );
      if (matched) return matched;
    }
    return [...candidates].sort((a, b) => {
      const sa = getSlotInfo(a, kendaraanFilter);
      const sb = getSlotInfo(b, kendaraanFilter);
      return sb.kapasitas - sb.terisi - (sa.kapasitas - sa.terisi);
    })[0];
  })();
  const quickChips = lokasiAktif?.username_admin === "itb" ? ["Sabuga", "Masjid Salman", "Perpustakaan Pusat", "Riset"] : ["Zara", "Gramedia", "CGV Cinemas", "AEON"];
  const zonaTersediaUntukTapIn = zonaList.filter((z) => {
    if (z.id_lokasi !== (tiketAktif?.id_lokasi || selectedLokasiId)) return false;
    if (z.khusus_staff === 1 && tiketAktif?.peran_pengunjung !== "Staff") return false;
    return true;
  });
  function getGoogleMapsUrl(loc) {
    if (!loc) return "https://www.google.com/maps/search/?api=1&query=Bandung";
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${loc.nama_lokasi} ${loc.alamat_lokasi}`
    )}`;
  }
  function openMenuAwalClean() {
    setLoginUser("");
    setLoginPin("");
    setQrManualInput("");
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
    setActiveTab("navigasi");
    setShowMenuAwal(false);
    catatanDirtyRef.current = false;
    lastCatatanTicketIdRef.current = null;
    setEditCatatan("");
    setLaporNama("");
    setLaporKode("");
    setLaporKendaraan("");
    setLaporPlat("");
    setLaporZonaId("");
    notify("ok", "Masuk Mode Lihat Ketersediaan (Guest). Fitur navigasi & karcis terkunci sebelum Gate-In.");
  }
  function handleLogout() {
    onSessionChange(null);
    setTiketList([]);
    setGuestBrowseMode(true);
    setArahkanZonaId(null);
    setRouteStarted(false);
    catatanDirtyRef.current = false;
    lastCatatanTicketIdRef.current = null;
    setEditCatatan("");
    setLaporNama("");
    setLaporKode("");
    setLaporKendaraan("");
    setLaporPlat("");
    setLaporZonaId("");
    openMenuAwalClean();
    notify("ok", "Anda keluar dari sesi akun. Silakan pilih mode di Menu Awal.");
  }
  function handleArahkanZona(zona) {
    if (!hasUserSession || !tiketAktif) {
      setShowGuestNavBlockedModal(true);
      return;
    }
    setArahkanZonaId(zona.id_zona);
    setLantaiAktif(zona.nama_kawasan_lantai);
    setTapInZonaId(zona.id_zona);
    setRouteStarted(false);
    setActiveTab("navigasi");
    setTimeout(() => {
      navSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    notify("ok", `Tujuan ${zona.nama_zona} siap. Tekan "Mulai Rute Navigasi" saat Anda siap berangkat.`);
  }
  async function tryAuthenticateId(username, pin) {
    const cleanU = String(username || "").trim();
    const cleanP = String(pin || "").trim();
    if (!cleanU || !cleanP) {
      throw new Error("ID Terdaftar dan PIN wajib diisi.");
    }
    const attempts = [
      { endpoint: "/api/auth/login-pengguna", body: { username: cleanU, pin: cleanP } },
      { endpoint: "/api/auth/login-staff", body: { username: cleanU, pin: cleanP } },
      { endpoint: "/api/auth/login-tiket", body: { id_sementara: cleanU, pin_sementara: cleanP } }
    ];
    for (const item of attempts) {
      try {
        return await apiFetch(item.endpoint, {
          method: "POST",
          body: JSON.stringify(item.body)
        });
      } catch {
      }
    }
    throw new Error("ID Terdaftar atau PIN tidak ditemukan / tidak valid.");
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
      setLoginUser("");
      setLoginPin("");
      if (res.staff?.id_lokasi) setSelectedLokasiId(res.staff.id_lokasi);
      if (res.pengguna?.id_lokasi_langganan) setSelectedLokasiId(res.pengguna.id_lokasi_langganan);
      setOverlayPage(null);
      setActiveTab("karcis");
      const label = res.pengguna?.nama_lengkap || res.staff?.nama_pemilik || res.kode_tiket || "Tiket Tamu Aktif";
      notify("ok", `Berhasil masuk sebagai ${label}!`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleQuickDemoLogin(type, username, pin) {
    setLoading(true);
    try {
      const endpoint = type === "pengguna" ? "/api/auth/login-pengguna" : type === "staff" ? "/api/auth/login-staff" : "/api/auth/login-tiket";
      const body = type === "tiket" ? { id_sementara: username, pin_sementara: pin } : { username, pin };
      const res = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      setShowDemoPicker(false);
      if (res.staff?.id_lokasi) setSelectedLokasiId(res.staff.id_lokasi);
      if (res.pengguna?.id_lokasi_langganan) setSelectedLokasiId(res.pengguna.id_lokasi_langganan);
      setOverlayPage(null);
      setActiveTab("karcis");
      notify(
        "ok",
        `Simulasi masuk sebagai ${res.pengguna?.nama_lengkap || res.staff?.nama_pemilik || res.kode_tiket || "Tamu"}.`
      );
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleTapEmoneySession(uid) {
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login-emoney", {
        method: "POST",
        body: JSON.stringify({ uid_money: uid })
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowMenuAwal(false);
      setOverlayPage(null);
      setActiveTab("karcis");
      notify("ok", `Kartu E-Money / Flazz ${res.uid_money || uid} terbaca! Sesi aktif.`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleRegisterSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/register-pengguna", {
        method: "POST",
        body: JSON.stringify({
          username_pengguna: regUser,
          pin_pengguna: regPin,
          nama_lengkap: regNama,
          no_hp: regHp,
          plat_nomor_kendaraan: regPlat
        })
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowRegisterModal(false);
      setShowMenuAwal(false);
      setOverlayPage(null);
      setActiveTab("karcis");
      setRegUser("");
      setRegPin("");
      setRegNama("");
      setRegHp("");
      setRegPlat("");
      notify("ok", `Akun ${res.pengguna?.nama_lengkap} aktif dengan diskon 10%!`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function loginWithQrCode(code) {
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login-qr", {
        method: "POST",
        body: JSON.stringify({ kode_tiket: code })
      });
      pendingWelcomeRef.current = { token: res.token, isReturning: false };
      onSessionChange(res);
      setGuestBrowseMode(false);
      setShowQrUploadModal(false);
      setShowMenuAwal(false);
      setQrManualInput("");
      setOverlayPage(null);
      setActiveTab("karcis");
      notify("ok", `QR Karcis ${res.kode_tiket} berhasil dipindai & dibuka!`);
    } catch (err) {
      notify("err", err.message);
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
      notify("err", err.message);
      setLoading(false);
    } finally {
      e.target.value = "";
    }
  }
  async function handleGateIn(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const useToken = session && session.role !== "admin" ? session.token : void 0;
      const res = await apiFetch(
        "/api/tiket/gate-in",
        {
          method: "POST",
          body: JSON.stringify({
            id_lokasi: lokasiAktif?.id_lokasi || selectedLokasiId,
            jenis_kendaraan: gateKendaraan,
            plat_nomor: gateKendaraan === "Sepeda" || gateSensorGagal ? null : gatePlat,
            sensor_gagal: gateSensorGagal,
            masuk_via: gateViaEmoney ? "emoney" : "tiket",
            uid_money: gateViaEmoney ? gateUidMoney : void 0
          })
        },
        useToken
      );
      let nextAuth = session;
      if (res.penggunaSession) {
        nextAuth = res.penggunaSession;
        onSessionChange(res.penggunaSession);
      } else if (res.guestSession && (!session || session.role === "admin" || session.role === "tiket")) {
        nextAuth = { ...res.guestSession, viaEmoney: gateViaEmoney, uid_money: gateUidMoney };
        onSessionChange(nextAuth);
      }
      setGuestBrowseMode(false);
      setShowGateIn(false);
      setShowMenuAwal(false);
      setGatePlat("");
      setGateSensorGagal(false);
      setOverlayPage(null);
      const needsAdminGateInVerif = res.tiket.status_parkir === "Menunggu Verifikasi Pos" || Boolean(res.tiket.peringatan_gatein);
      setGateInSuccessData({
        tiket: res.tiket,
        isGuest: Boolean(res.guestSession),
        token: nextAuth?.token,
        waitingVerif: needsAdminGateInVerif
      });
      if (needsAdminGateInVerif) {
        setActiveTab("karcis");
      }
      setTempIdInput("");
      setTempPinInput("");
      onDataMutated();
      notify(
        needsAdminGateInVerif ? "err" : "ok",
        needsAdminGateInVerif ? "Sensor ANPR gagal! Kode karcis, QR & akses parkir ditahan \u2014 menunggu Verifikasi Pos Gate-In oleh Admin." : `Gate-In berhasil! Palang terbuka hijau & tiket ${res.tiket.kode_tiket} aktif.`
      );
    } catch (err) {
      notify("err", err.message);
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
          method: "POST",
          body: JSON.stringify({ id_sementara: tempIdInput, pin_sementara: tempPinInput })
        },
        gateInSuccessData?.token || session?.token
      );
      setGateInSuccessData(null);
      setShowCreateTempIdModal(false);
      setActiveTab("navigasi");
      onDataMutated();
      notify("ok", `ID Sementara '${updated.id_sementara}' (PIN ${updated.pin_sementara}) disimpan!`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleTapIn(targetId) {
    if (!tiketAktif || !session) return;
    if (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" || tiketAktif.peringatan_gatein) {
      notify("err", "Menunggu Verifikasi Pos Gate-In oleh Admin Pos terlebih dahulu.");
      return;
    }
    const zId = targetId || tapInZonaId || arahkanZonaId;
    if (!zId) {
      notify("err", "Pilih zona terlebih dahulu pada peta.");
      return;
    }
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/tiket/${tiketAktif.id_tiket}/tap-in`,
        {
          method: "POST",
          body: JSON.stringify({
            id_zona: zId,
            catatan_posisi_by_user: editCatatan || void 0
          })
        },
        session.token
      );
      setRouteStarted(false);
      onDataMutated();
      const zoneObj = zonaList.find((z) => z.id_zona === zId);
      setTapInSuccessModal({
        kodeTiket: updated?.kode_tiket || tiketAktif.kode_tiket,
        zona: zoneObj,
        catatan: updated?.catatan_posisi_by_user || editCatatan || ""
      });
      notify("ok", "Tap-In Zona Berhasil (1/2)! Posisi kendaraan tercatat di Find My Vehicle.");
    } catch (err) {
      notify("err", err.message);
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
        { method: "PATCH", body: JSON.stringify({ catatan_posisi_by_user: editCatatan }) },
        session.token
      );
      catatanDirtyRef.current = false;
      lastCatatanTicketIdRef.current = updated.id_tiket;
      setTiketList((prev) => prev.map((t) => t.id_tiket === updated.id_tiket ? updated : t));
      setEditCatatan(updated.catatan_posisi_by_user || "");
      setCatatanSaved(true);
      setTimeout(() => setCatatanSaved(false), 4e3);
      setSaveCatatanSuccessModal({
        kodeTiket: updated.kode_tiket || tiketAktif.kode_tiket,
        catatan: updated.catatan_posisi_by_user || "-",
        zona: parkedZone || zonaList.find((z) => z.id_zona === updated.id_zona),
        hasFoto: Boolean(fotoPatokan)
      });
      onDataMutated();
      notify("ok", "Catatan posisi kendaraan diperbarui.");
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleTapOut() {
    if (!tiketAktif || !session) return;
    setLoading(true);
    try {
      await apiFetch(`/api/tiket/${tiketAktif.id_tiket}/tap-out`, { method: "POST" }, session.token);
      onDataMutated();
      setActiveTab("karcis");
      notify("ok", "Tap-Out Zona Berhasil (2/2)! Silakan Scan Pos Gate-Out untuk melakukan pembayaran.");
    } catch (err) {
      notify("err", err.message);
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
          method: "POST",
          body: JSON.stringify({ via_emoney: viaEmoney, uid_money: uidMoney })
        },
        session.token
      );
      onDataMutated();
      if (res?.menungguKonfirmasiPos) {
        setShowPosPendingModal(true);
        notify(
          "ok",
          viaEmoney ? `Tap Kartu ${uidMoney || "E-Money"} di Pos Gate-Out dikirim! Menunggu konfirmasi Petugas Admin.` : "Scan QR Pos Gate-Out dikirim! Menunggu konfirmasi Petugas Admin."
        );
      } else {
        notify("ok", "Scan Pos Gate-Out terverifikasi! Silakan lanjutkan pembayaran.");
      }
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleAttemptPay(chosenMethod, uidMoney = null) {
    if (!tiketAktif || !session) return;
    if (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" || tiketAktif.peringatan_gatein) {
      notify("err", "Plat nomor belum diverifikasi petugas Pos Gate-In (Sensor ANPR gagal). Minta Admin klik Verifikasi terlebih dahulu.");
      return;
    }
    const posState = Number(tiketAktif.sudah_scan_pos || 0);
    if (posState === 2) {
      setShowPosPendingModal(true);
      notify("err", "Scan Pos Keluar sudah dikirim. Menunggu konfirmasi Petugas Admin di Pos Gate-Out terlebih dahulu.");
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
          method: "POST",
          body: JSON.stringify({
            metode_bayar: chosenMethod || metodeBayar,
            uid_money: uidMoney || void 0
          })
        },
        session.token
      );
      onDataMutated();
      setPaymentReceipt(done);
      notify("ok", `Pembayaran ${done.kode_tiket} via ${done.metode_bayar} BERHASIL! Palang Gate-Out terbuka hijau.`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  function handleCloseReceiptToMenu() {
    const wasTempGuest = paymentReceipt?.idSementaraDihapus || session?.role === "tiket";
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
    if (!hasUserSession || session?.role !== "pengguna") {
      notify("err", "Masuk sebagai Akun Pengguna terlebih dahulu di Menu Awal \u2192 ID Terdaftar.");
      openMenuAwalClean();
      return;
    }
    setLoading(true);
    setMemberPurchaseSuccess(null);
    try {
      const updatedUser = await apiFetch(
        "/api/member/beli",
        { method: "POST", body: JSON.stringify({ id_paket: idPaket, metode_bayar: metodeMember }) },
        session.token
      );
      onSessionChange({ ...session, pengguna: updatedUser });
      onDataMutated();
      setMemberPurchaseSuccess({
        statusAkun: updatedUser?.status_akun,
        diskonPersen: updatedUser?.diskon_persen,
        berlakuSampai: updatedUser?.berlaku_sampai,
        metodeMember
      });
      notify("ok", `Pembayaran berhasil! Paket ${updatedUser?.status_akun} aktif (Diskon ${updatedUser?.diskon_persen}%).`);
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleKirimLaporan(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch("/api/laporan", {
        method: "POST",
        body: JSON.stringify({
          id_lokasi: lokasiAktif?.id_lokasi || selectedLokasiId,
          id_zona: laporZonaId ? Number(laporZonaId) : null,
          atas_nama: laporNama.trim() || void 0,
          kode_tiket: laporKode.trim() || "Tanpa Karcis",
          jenis_kendaraan: laporKendaraan || "",
          plat_nomor: laporKendaraan === "Sepeda" ? null : laporPlat.trim() || null,
          jenis_kendala: laporKendala,
          isi_laporan: laporIsi
        })
      });
      setLaporIsi("");
      if (!tiketAktif) {
        setLaporKode("");
        setLaporKendaraan("");
        setLaporPlat("");
        setLaporZonaId("");
        if (!hasUserSession) setLaporNama("");
      }
      onDataMutated();
      notify("ok", "Laporan & permintaan layanan berhasil dikirim ke petugas lokasi.");
    } catch (err) {
      notify("err", err.message);
    } finally {
      setLoading(false);
    }
  }
  function openLupaAkunLayanan() {
    setLaporKendala("Lupa Akun / ID Terdaftar");
    setLaporKode("");
    setLaporKendaraan("");
    setLaporIsi("Saya lupa ID sementara / akun terdaftar. Mohon bantuan pengecekan berdasarkan plat nomor:");
    setShowMenuAwal(false);
    setOverlayPage("lapor");
  }
  function handleUploadFoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFotoPatokan(String(reader.result));
    reader.readAsDataURL(file);
  }
  const parkedZone = tiketAktif?.id_zona ? zonaList.find((z) => z.id_zona === tiketAktif.id_zona) : void 0;
  const shellBg = darkPhone ? "bg-[#0F1821] text-[#F7F5F0]" : "bg-[#F7F5F0] text-[#263746]";
  const cardBg = darkPhone ? "bg-[#17222D] border-white/10 text-[#F7F5F0]" : "bg-white border-[#263746]/10 text-[#263746]";
  const inputBg = darkPhone ? "bg-[#0F1821] border-white/15 text-[#F7F5F0] placeholder:text-[#94A3B8]" : "bg-[#F7F5F0] border-[#263746]/15 text-[#263746]";
  const mutedText = darkPhone ? "text-[#94A3B8]" : "text-[#617181]";
  const containerClass = compactSplit ? "w-full flex justify-center" : "max-w-6xl mx-auto px-0 lg:px-6 lg:py-5 grid grid-cols-1 lg:grid-cols-[430px_1fr] gap-8 items-start";
  const nowStr = (/* @__PURE__ */ new Date()).toLocaleString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  const userRoleBadge = hasUserSession ? session?.pengguna ? `${session.pengguna.status_akun === "Biasa" ? "Pengguna (10%)" : `Member (${session.pengguna.diskon_persen}%)`}` : session?.staff ? `Staff (${session.staff.username_staff})` : session?.viaEmoney || tiketAktif?.uid_money ? "E-Money / Flazz" : "Tiket Aktif" : "Guest";
  const tarifAktif = lokasiAktif ? kendaraanFilter === "Mobil" ? isStaffSession ? lokasiAktif.tarif_mobil_staff : lokasiAktif.tarif_mobil : kendaraanFilter === "Motor" ? isStaffSession ? lokasiAktif.tarif_motor_staff : lokasiAktif.tarif_motor : isStaffSession ? lokasiAktif.tarif_sepeda_staff : lokasiAktif.tarif_sepeda : 0;
  return /* @__PURE__ */ jsxs("div", { className: containerClass, children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: `w-full max-w-[430px] mx-auto ${shellBg} lg:rounded-[34px] lg:border-[7px] lg:border-[#263746] lg:shadow-xl overflow-hidden flex flex-col min-h-[calc(100dvh-64px)] lg:min-h-[770px] lg:max-h-[850px] relative transition-colors`,
        children: [
          /* @__PURE__ */ jsxs(
            "header",
            {
              className: `sticky top-0 z-30 h-[56px] px-3 backdrop-blur-md border-b flex items-center justify-between gap-2 shrink-0 ${darkPhone ? "bg-[#17222D]/95 border-white/10" : "bg-white/95 border-[#263746]/10"}`,
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                  /* @__PURE__ */ jsx(ParkirAjaLogo, { size: "sm", darkText: !darkPhone }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] text-[10px] font-bold truncate max-w-[105px]", children: userRoleBadge })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setMemberPurchaseSuccess(null);
                        setOverlayPage(overlayPage === "member" ? null : "member");
                      },
                      title: "Paket Membership",
                      className: `w-8 h-8 rounded-lg border flex items-center justify-center ${overlayPage === "member" ? "bg-[#D9A928] text-[#263746] border-[#D9A928]" : "border-[#D9A928]/40 bg-[#D9A928]/15 text-[#D9A928]"}`,
                      children: /* @__PURE__ */ jsx(CreditCard, { className: "w-4 h-4" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setShowPanduan(true),
                      title: "Panduan Penggunaan",
                      className: `w-8 h-8 rounded-lg border flex items-center justify-center ${darkPhone ? "border-white/10 bg-white/5 text-white/80" : "border-[#263746]/15 bg-[#F7F5F0] text-[#263746]"}`,
                      children: /* @__PURE__ */ jsx(BookOpen, { className: "w-4 h-4" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setOverlayPage(overlayPage === "lapor" ? null : "lapor"),
                      title: "Laporan & Layanan",
                      className: `w-8 h-8 rounded-lg border flex items-center justify-center ${overlayPage === "lapor" ? "bg-[#2F8F68] text-white border-[#2F8F68]" : darkPhone ? "border-white/10 bg-white/5 text-white/80" : "border-[#263746]/15 bg-[#F7F5F0] text-[#263746]"}`,
                      children: /* @__PURE__ */ jsx(Headphones, { className: "w-4 h-4" })
                    }
                  ),
                  hasUserSession && /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: handleLogout,
                      title: "Keluar Sesi",
                      className: "w-8 h-8 rounded-lg border border-red-400/30 text-red-400 flex items-center justify-center",
                      children: /* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4" })
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => setShowAccountModal(true),
                      title: "Akun Saya & ID Aktif",
                      "aria-label": "Akun Saya",
                      className: `relative w-8 h-8 rounded-lg border flex items-center justify-center ${hasUserSession ? "border-[#2F8F68]/50 bg-[#2F8F68]/15 text-[#2F8F68]" : darkPhone ? "border-white/10 bg-white/5 text-white/80" : "border-[#263746]/15 bg-[#F7F5F0] text-[#263746]"}`,
                      children: [
                        /* @__PURE__ */ jsx(UserCircle, { className: "w-4 h-4" }),
                        hasUserSession && /* @__PURE__ */ jsx("span", { className: "absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#2F8F68]" })
                      ]
                    }
                  )
                ] })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "div",
            {
              className: `px-3.5 py-2 border-b flex items-center justify-between gap-2 text-[11px] shrink-0 ${darkPhone ? "bg-[#121B24] border-white/10" : "bg-[#F7F5F0] border-[#263746]/10"}`,
              children: [
                /* @__PURE__ */ jsxs("span", { className: `${mutedText} truncate`, children: [
                  nowStr,
                  " WIB"
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setDarkPhone(!darkPhone),
                      title: darkPhone ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap",
                      "aria-label": "Toggle Mode Gelap atau Terang",
                      className: `w-7 h-7 rounded-lg border flex items-center justify-center ${darkPhone ? "border-white/15 bg-white/5 text-[#D9A928]" : "border-[#263746]/15 bg-white text-[#263746]"}`,
                      children: darkPhone ? /* @__PURE__ */ jsx(Sun, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsx(Moon, { className: "w-3.5 h-3.5" })
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: openMenuAwalClean,
                      className: "px-2.5 py-1 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] font-bold flex items-center gap-1",
                      children: [
                        /* @__PURE__ */ jsx(Home, { className: "w-3 h-3" }),
                        /* @__PURE__ */ jsx("span", { children: "Menu Awal" })
                      ]
                    }
                  )
                ] })
              ]
            }
          ),
          pesan && /* @__PURE__ */ jsx("div", { className: "absolute top-14 inset-x-3 z-[80] pointer-events-auto", children: /* @__PURE__ */ jsxs(
            "div",
            {
              className: `px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border shadow-xl ${pesan.type === "ok" ? "bg-[#DCEFE5] text-[#263746] border-[#2F8F68]" : "bg-red-50 text-red-800 border-red-400"}`,
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [
                  pesan.type === "ok" ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-[#2F8F68] shrink-0" }) : /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 text-red-600 shrink-0" }),
                  /* @__PURE__ */ jsx("span", { children: pesan.text })
                ] }),
                /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setPesan(null), className: "shrink-0 opacity-70 hover:opacity-100", children: /* @__PURE__ */ jsx(X, { className: "w-3.5 h-3.5" }) })
              ]
            }
          ) }),
          /* @__PURE__ */ jsxs("main", { className: "flex-1 overflow-y-auto px-3.5 py-3 space-y-3", children: [
            overlayPage === "member" && /* @__PURE__ */ jsx(
              AkunMemberPage,
              {
                cardBg,
                inputBg,
                mutedText,
                hasUserSession,
                session,
                paketList,
                lokasiList,
                loading,
                purchaseSuccess: memberPurchaseSuccess,
                onBack: () => setOverlayPage(null),
                onBeliPaket: handleBeliPaket
              }
            ),
            overlayPage === "lapor" && /* @__PURE__ */ jsx(
              LayananLaporanPage,
              {
                cardBg,
                inputBg,
                mutedText,
                zonaList,
                laporNama,
                onLaporNamaChange: setLaporNama,
                laporKode,
                onLaporKodeChange: setLaporKode,
                laporZonaId,
                onLaporZonaIdChange: setLaporZonaId,
                laporKendaraan,
                onLaporKendaraanChange: setLaporKendaraan,
                laporPlat,
                onLaporPlatChange: setLaporPlat,
                laporKendala,
                onLaporKendalaChange: setLaporKendala,
                laporIsi,
                onLaporIsiChange: setLaporIsi,
                laporanList,
                loading,
                onBack: () => setOverlayPage(null),
                onSubmitLaporan: handleKirimLaporan
              }
            ),
            !overlayPage && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(
                UserGreetingBanner,
                {
                  hasUserSession,
                  session,
                  tiketAktif,
                  lokasiList,
                  darkPhone
                }
              ),
              tiketAktif && (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" || tiketAktif.peringatan_gatein) && /* @__PURE__ */ jsxs("div", { className: "rounded-xl p-3 border border-red-500/45 bg-red-500/15 space-y-2 text-xs", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2 text-red-400 font-bold", children: [
                  /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 shrink-0 mt-0.5" }),
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("div", { children: "Menunggu Verifikasi Pos Gate-In" }),
                    /* @__PURE__ */ jsxs("div", { className: `text-[11px] font-normal mt-0.5 ${darkPhone ? "text-white/85" : "text-[#263746]"}`, children: [
                      "Sensor ANPR gagal membaca plat nomor. Petugas Admin harus memasukkan plat & menekan ",
                      /* @__PURE__ */ jsx("strong", { children: "Verifikasi" }),
                      " di Pos Gate-In terlebih dahulu."
                    ] })
                  ] })
                ] }),
                onSwitchMode && !compactSplit && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1.5 pt-0.5", children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onSwitchMode("split"),
                      className: "px-2.5 py-1.5 rounded-lg bg-[#263746] text-white text-[11px] font-bold",
                      children: "Buka Mode Split (Admin + HP)"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => onSwitchMode("admin"),
                      className: "px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold",
                      children: "Verifikasi di Admin Pos \u2192"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs(
                "div",
                {
                  className: `rounded-xl px-3.5 py-2 border flex items-center justify-between text-xs ${tiketAktif ? "bg-[#2F8F68]/15 border-[#2F8F68]/40 text-[#2F8F68]" : cardBg}`,
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 font-semibold min-w-0", children: [
                      /* @__PURE__ */ jsx(MapPin, { className: "w-3.5 h-3.5 shrink-0" }),
                      /* @__PURE__ */ jsxs("span", { className: "truncate", children: [
                        "Posisi:",
                        " ",
                        tiketAktif ? tiketAktif.status_parkir === "Menunggu Verifikasi Pos" || tiketAktif.peringatan_gatein ? "Menunggu Verifikasi Pos Gate-In (Akses Terkunci)" : `${tiketAktif.status_parkir}${parkedZone ? ` \xB7 ${parkedZone.nama_zona}` : ""} (${tiketAktif.kode_tiket})` : guestBrowseMode ? "Mode Lihat Ketersediaan" : "Belum Gate In"
                      ] })
                    ] }),
                    tiketAktif ? /* @__PURE__ */ jsx("span", { className: "font-mono font-bold shrink-0", children: formatLiveDuration(tiketAktif.waktu_masuk_gatein) }) : /* @__PURE__ */ jsx("span", { className: "text-[11px] font-semibold text-[#D9A928] shrink-0", children: userRoleBadge })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-3.5 border space-y-3 ${cardBg}`, children: [
                /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
                  /* @__PURE__ */ jsx("label", { className: `text-[11px] font-semibold ${mutedText}`, children: "Pilih Lokasi:" }),
                  /* @__PURE__ */ jsx(
                    "select",
                    {
                      value: selectedLokasiId,
                      onChange: (e) => {
                        setSelectedLokasiId(Number(e.target.value));
                        setArahkanZonaId(null);
                        setRouteStarted(false);
                      },
                      "aria-label": "Pilih Lokasi Parkir",
                      className: `w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold ${inputBg}`,
                      children: lokasiList.map((lok) => /* @__PURE__ */ jsx("option", { value: lok.id_lokasi, children: lok.nama_lokasi }, lok.id_lokasi))
                    }
                  )
                ] }),
                lokasiAktif && /* @__PURE__ */ jsxs("div", { className: "rounded-xl p-3 bg-[#263746] border border-[#2F8F68]/40 text-white flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsx("div", { className: "text-xs font-bold truncate", children: lokasiAktif.nama_lokasi }),
                    /* @__PURE__ */ jsx("div", { className: "text-[10px] text-white/85 truncate", children: lokasiAktif.alamat_lokasi })
                  ] }),
                  /* @__PURE__ */ jsxs(
                    "a",
                    {
                      href: getGoogleMapsUrl(lokasiAktif),
                      target: "_blank",
                      rel: "noopener noreferrer",
                      className: "px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-[10px] font-bold flex items-center gap-1 shrink-0",
                      children: [
                        /* @__PURE__ */ jsx("span", { children: "Google Maps" }),
                        /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-1.5", children: ["Mobil", "Motor", "Sepeda"].map((jenis) => {
                  const active = kendaraanFilter === jenis;
                  const locked = Boolean(tiketAktif && tiketAktif.jenis_kendaraan !== jenis);
                  return /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        if (locked) {
                          setShowLockedModal(true);
                        } else {
                          setKendaraanFilter(jenis);
                        }
                      },
                      className: `min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors ${active ? "bg-[#2F8F68] text-white border-[#2F8F68]" : `${inputBg} opacity-90`}`,
                      children: [
                        /* @__PURE__ */ jsx(VehicleTypeIcon, { jenis, className: "w-3.5 h-3.5" }),
                        /* @__PURE__ */ jsx("span", { children: jenis }),
                        tiketAktif && active && /* @__PURE__ */ jsx(Lock, { className: "w-3 h-3 text-[#D9A928]" })
                      ]
                    },
                    jenis
                  );
                }) }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-xs pt-0.5", children: [
                  /* @__PURE__ */ jsxs("span", { className: mutedText, children: [
                    "Tarif Lokasi Ini ",
                    isStaffSession ? "(Staff)" : isMemberActive ? "(Member -50%)" : "",
                    ":"
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#2F8F68]", children: tarifAktif === 0 ? "GRATIS / Rp 0" : `${formatRupiah(tarifAktif)} / jam` })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                    /* @__PURE__ */ jsx(Search, { className: `w-3.5 h-3.5 absolute left-3 top-3 ${mutedText}` }),
                    /* @__PURE__ */ jsx(
                      "input",
                      {
                        value: tujuanQuery,
                        onChange: (e) => setTujuanQuery(e.target.value),
                        placeholder: "Ketik tujuan (atau pilih tombol di bawah)...",
                        className: `w-full min-h-[38px] pl-8 pr-3 rounded-xl border text-xs ${inputBg}`
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: quickChips.map((chip) => /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setTujuanQuery(chip),
                      className: `px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${tujuanQuery.toLowerCase() === chip.toLowerCase() ? "bg-[#2F8F68] text-white border-[#2F8F68]" : inputBg}`,
                      children: chip
                    },
                    chip
                  )) })
                ] }),
                rekomendasiZona && /* @__PURE__ */ jsxs("div", { className: "rounded-xl p-3 bg-[#2F8F68]/15 border border-[#2F8F68]/40 flex items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-[11px] font-bold text-[#2F8F68]", children: [
                      "Rekomendasi: ",
                      rekomendasiZona.nama_zona
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "text-xs font-semibold truncate", children: [
                      "Dekat ",
                      rekomendasiZona.area_dekat,
                      " \xB7",
                      " ",
                      getSlotInfo(rekomendasiZona, kendaraanFilter).kapasitas - getSlotInfo(rekomendasiZona, kendaraanFilter).terisi,
                      " ",
                      "slot tersisa"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleArahkanZona(rekomendasiZona),
                      className: "min-h-[34px] px-3 rounded-lg bg-[#2F8F68] text-white text-xs font-semibold shrink-0",
                      children: "Arahkan"
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-4 gap-2 text-center", children: [
                /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-2 border ${cardBg}`, children: [
                  /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: "Tersedia" }),
                  /* @__PURE__ */ jsx("div", { className: "font-mono text-sm font-bold text-[#2F8F68] mt-0.5", children: totalTersediaKendaraan })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-2 border ${cardBg}`, children: [
                  /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: "Antre Masuk" }),
                  /* @__PURE__ */ jsx("div", { className: "font-mono text-sm font-bold text-[#D9A928] mt-0.5", children: tiketAktif?.status_parkir === "Antre Masuk" ? 1 : 0 })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-2 border ${cardBg}`, children: [
                  /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: "Terisi" }),
                  /* @__PURE__ */ jsx("div", { className: "font-mono text-sm font-bold text-red-400 mt-0.5", children: totalTerisiKendaraan })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-2 border ${cardBg}`, children: [
                  /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: "Antre Keluar" }),
                  /* @__PURE__ */ jsx("div", { className: "font-mono text-sm font-bold text-sky-400 mt-0.5", children: tiketAktif?.status_parkir === "Antre Keluar" ? 1 : 0 })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: `rounded-2xl border overflow-hidden ${cardBg}`, children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setStatusAccordionOpen(!statusAccordionOpen),
                    className: "w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold",
                    children: [
                      /* @__PURE__ */ jsxs("span", { children: [
                        "Status Ketersediaan Parkiran (",
                        kendaraanFilter,
                        ")"
                      ] }),
                      statusAccordionOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "w-4 h-4 text-[#2F8F68]" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "w-4 h-4 text-[#2F8F68]" })
                    ]
                  }
                ),
                statusAccordionOpen && /* @__PURE__ */ jsx("div", { className: "px-3 pb-3 pt-1 border-t border-white/10 space-y-2", children: floorOptions.map((floor) => {
                  const isFloorOpen = Boolean(openFloors[floor]);
                  const zonesInFloor = zonaList.filter((z) => z.nama_kawasan_lantai === floor);
                  return /* @__PURE__ */ jsxs("div", { className: `rounded-xl border overflow-hidden ${inputBg}`, children: [
                    /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setOpenFloors((prev) => ({ ...prev, [floor]: !prev[floor] })),
                        className: "w-full px-3 py-2 flex items-center justify-between text-xs font-bold",
                        children: [
                          /* @__PURE__ */ jsx("span", { className: "truncate", children: floor }),
                          isFloorOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "w-4 h-4 text-[#2F8F68] shrink-0" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "w-4 h-4 text-[#617181] shrink-0" })
                        ]
                      }
                    ),
                    isFloorOpen && /* @__PURE__ */ jsx("div", { className: "p-2 pt-0 space-y-1.5 max-h-56 overflow-y-auto", children: zonesInFloor.map((z) => {
                      const { terisi, kapasitas } = getSlotInfo(z, kendaraanFilter);
                      const sisa = Math.max(0, kapasitas - terisi);
                      const penuh = sisa === 0;
                      return /* @__PURE__ */ jsxs(
                        "div",
                        {
                          className: `p-2.5 rounded-xl border flex items-center justify-between gap-2 ${!penuh ? "border-[#2F8F68]/45" : "border-red-400/35"} ${cardBg}`,
                          children: [
                            /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                              /* @__PURE__ */ jsx("div", { className: "text-xs font-bold truncate", children: z.nama_zona }),
                              /* @__PURE__ */ jsxs("div", { className: `text-[10px] truncate ${mutedText}`, children: [
                                "Dekat: ",
                                z.area_dekat
                              ] })
                            ] }),
                            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [
                              /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
                                /* @__PURE__ */ jsxs(
                                  "div",
                                  {
                                    className: `font-mono text-xs font-bold ${penuh ? "text-red-400" : "text-[#2F8F68]"}`,
                                    children: [
                                      "Sisa ",
                                      sisa,
                                      "/",
                                      kapasitas
                                    ]
                                  }
                                ),
                                /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: penuh ? "Penuh" : "Tersedia" })
                              ] }),
                              /* @__PURE__ */ jsx(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => handleArahkanZona(z),
                                  className: "w-8 h-8 rounded-lg bg-[#2F8F68]/15 text-[#2F8F68] flex items-center justify-center",
                                  title: "Arahkan ke zona",
                                  children: /* @__PURE__ */ jsx(Compass, { className: "w-4 h-4" })
                                }
                              )
                            ] })
                          ]
                        },
                        z.id_zona
                      );
                    }) })
                  ] }, floor);
                }) })
              ] }),
              /* @__PURE__ */ jsx("div", { className: `grid grid-cols-3 gap-1 p-1 rounded-xl border ${cardBg}`, children: [
                { id: "navigasi", label: "Navigasi", icon: Compass },
                { id: "findmy", label: "Find My Vehicle", icon: MapPin },
                { id: "karcis", label: "Karcis Saya", icon: Ticket }
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setActiveTab(t.id),
                    className: `min-h-[38px] px-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors ${active ? "bg-[#2F8F68] text-white" : mutedText}`,
                    children: [
                      /* @__PURE__ */ jsx(Icon, { className: "w-3.5 h-3.5 shrink-0" }),
                      /* @__PURE__ */ jsx("span", { className: "truncate", children: t.label })
                    ]
                  },
                  t.id
                );
              }) }),
              !hasUserSession ? /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-6 border text-center space-y-3 ${cardBg}`, children: [
                /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#D9A928]/15 border border-[#D9A928]/35 text-[#D9A928] flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsx(Lock, { className: "w-6 h-6" }) }),
                /* @__PURE__ */ jsx("div", { className: "text-sm font-bold", children: activeTab === "navigasi" ? "Navigasi Terkunci (Mode Guest)" : activeTab === "findmy" ? "Find My Vehicle Terkunci (Mode Guest)" : "Karcis Saya Terkunci (Mode Guest)" }),
                /* @__PURE__ */ jsx("p", { className: `text-xs leading-relaxed ${mutedText}`, children: "Anda sedang berada di Mode Lihat Ketersediaan. Buka Menu Awal untuk Gate-In, Kartu E-Money/Flazz, Scan QR Karcis, atau Masuk ID Terdaftar." }),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: openMenuAwalClean,
                    className: "w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold flex items-center justify-center gap-2",
                    children: [
                      /* @__PURE__ */ jsx(Home, { className: "w-4 h-4" }),
                      /* @__PURE__ */ jsx("span", { children: "Buka Menu Awal" })
                    ]
                  }
                )
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                activeTab === "navigasi" && /* @__PURE__ */ jsx(
                  NavigasiPetaTab,
                  {
                    navSectionRef,
                    cardBg,
                    inputBg,
                    mutedText,
                    darkPhone,
                    tiketAktif,
                    userRoleBadge,
                    zonaList,
                    floorOptions,
                    lantaiAktif,
                    onSelectFloor: setLantaiAktif,
                    arahkanZonaId,
                    tapInZonaId,
                    rekomendasiZona,
                    routeStarted,
                    navMode,
                    onNavModeChange: setNavMode,
                    loading,
                    onSelectZoneOnMap: (zona) => {
                      if (zona.khusus_staff === 1 && tiketAktif.peran_pengunjung !== "Staff") {
                        notify("err", `${zona.nama_zona} khusus Staff/Dosen.`);
                        return;
                      }
                      setArahkanZonaId(zona.id_zona);
                      setTapInZonaId(zona.id_zona);
                      setRouteStarted(false);
                    },
                    onStartRoute: (target) => {
                      setArahkanZonaId(target);
                      setTapInZonaId(target);
                      setRouteStarted(true);
                    },
                    onTapIn: handleTapIn,
                    onTapOut: handleTapOut,
                    onOpenGateIn: () => {
                      setGateViaEmoney(false);
                      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || "");
                      setGateKendaraan(kendaraanFilter);
                      setShowGateIn(true);
                    },
                    onNotify: notify
                  }
                ),
                activeTab === "findmy" && /* @__PURE__ */ jsx(
                  FindMyVehicleTab,
                  {
                    cardBg,
                    inputBg,
                    mutedText,
                    darkPhone,
                    tiketAktif,
                    parkedZone,
                    session,
                    fotoPatokan,
                    onUploadFoto: handleUploadFoto,
                    editCatatan,
                    onEditCatatanChange: (val) => {
                      catatanDirtyRef.current = true;
                      setEditCatatan(val);
                      setCatatanSaved(false);
                    },
                    onSaveCatatan: handleUpdateCatatan,
                    catatanSaved,
                    tapInZonaId,
                    onTapInZonaChange: setTapInZonaId,
                    zonaTersediaUntukTapIn,
                    loading,
                    onTapIn: handleTapIn,
                    onTapOut: handleTapOut
                  }
                ),
                activeTab === "karcis" && /* @__PURE__ */ jsx(
                  KarcisSayaTab,
                  {
                    cardBg,
                    inputBg,
                    mutedText,
                    tiketAktif,
                    riwayatTiket,
                    lokasiList,
                    lokasiAktif,
                    session,
                    userRoleBadge,
                    tapInZonaId,
                    arahkanZonaId,
                    rekomendasiZona,
                    metodeBayar,
                    onMetodeBayarChange: setMetodeBayar,
                    loading,
                    onOpenCreateTempId: () => setShowCreateTempIdModal(true),
                    onTapIn: handleTapIn,
                    onTapOut: handleTapOut,
                    onScanPos: handleScanPosGateOut,
                    onAttemptPay: handleAttemptPay,
                    onOpenGateIn: () => {
                      setGateViaEmoney(false);
                      setGatePlat(session?.pengguna?.plat_nomor_kendaraan || "");
                      setGateKendaraan(kendaraanFilter);
                      setShowGateIn(true);
                    },
                    onOpenStruk: setStrukModalTiket,
                    onLogout: handleLogout
                  }
                )
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            MenuAwalModal,
            {
              open: showMenuAwal,
              darkPhone,
              cardBg,
              inputBg,
              mutedText,
              loading,
              modalAlert: pesan,
              loginUser,
              loginPin,
              onLoginUserChange: setLoginUser,
              onLoginPinChange: setLoginPin,
              onLoginSubmit: handleLoginById,
              onEnterGuest: enterGuestBrowseMode,
              onOpenGateIn: () => {
                setGateViaEmoney(false);
                setGatePlat("");
                setGateKendaraan(kendaraanFilter);
                setShowMenuAwal(false);
                setShowGateIn(true);
              },
              onOpenGateInEmoney: (uid) => {
                setGateViaEmoney(true);
                setGateUidMoney(uid || "FLAZZ-8801");
                setGatePlat("");
                setGateKendaraan(kendaraanFilter);
                setShowMenuAwal(false);
                setShowGateIn(true);
              },
              onTapEmoneySession: handleTapEmoneySession,
              onOpenQrUpload: () => {
                setShowMenuAwal(false);
                setShowCameraScan(true);
              },
              onOpenRegister: () => setShowRegisterModal(true),
              onOpenLupaAkun: openLupaAkunLayanan,
              showDemoPicker,
              onToggleDemoPicker: () => setShowDemoPicker(!showDemoPicker),
              onQuickDemoLogin: handleQuickDemoLogin,
              experienceMode,
              onExperienceModeChange: setExperienceMode
            }
          ),
          showPosRequiredModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-amber-500/50 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-6 h-6" }) }),
            /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold", children: "Pembayaran Belum Bisa Dilakukan" }),
            /* @__PURE__ */ jsxs("p", { className: `text-xs leading-relaxed ${mutedText}`, children: [
              "Anda belum melakukan ",
              /* @__PURE__ */ jsx("strong", { children: "Scan QR" }),
              " atau ",
              /* @__PURE__ */ jsx("strong", { children: "Tap Kartu" }),
              " di Pos Keluar (Gate-Out). Silakan pindai di Pos Gate-Out lalu tunggu konfirmasi petugas Admin",
              pendingPayInfo?.method ? ` sebelum membayar via ${pendingPayInfo.method}` : "",
              "."
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-2 pt-1", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  disabled: loading,
                  onClick: async () => {
                    const viaEmoney = pendingPayInfo?.method === "Kartu E-Money / Flazz";
                    const uid = pendingPayInfo?.uidMoney || tiketAktif?.uid_money || "FLAZZ-8801";
                    setShowPosRequiredModal(false);
                    await handleScanPosGateOut(viaEmoney, uid);
                  },
                  className: "w-full min-h-[42px] rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2",
                  children: [
                    /* @__PURE__ */ jsx(QrCode, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsx("span", { children: "Kirim Scan / Tap Pos Keluar ke Petugas" })
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowPosRequiredModal(false),
                  className: `w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`,
                  children: "Tutup"
                }
              )
            ] })
          ] }) }),
          showPosPendingModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-amber-500/50 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsx(
              GateBarrierVisual,
              {
                status: "warning",
                title: "Menunggu Persetujuan Petugas Pos",
                subtitle: "Permintaan Scan QR / Tap Kartu Pos Keluar sedang diperiksa petugas Admin.",
                kodeTiket: tiketAktif?.kode_tiket
              }
            ),
            /* @__PURE__ */ jsxs("p", { className: `text-xs leading-relaxed ${mutedText}`, children: [
              "Demi keamanan gerbang keluar, pembayaran tidak dapat diproses sebelum Petugas Pos Admin menekan tombol ",
              /* @__PURE__ */ jsx("strong", { children: "Konfirmasi Scan Pos Gate-Out" }),
              " di dashboard Admin."
            ] }),
            onSwitchMode && !compactSplit && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setShowPosPendingModal(false);
                    onSwitchMode("split");
                  },
                  className: "min-h-[38px] rounded-xl bg-[#263746] text-white text-[11px] font-bold",
                  children: "Buka Split Admin + HP"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setShowPosPendingModal(false);
                    onSwitchMode("admin");
                  },
                  className: "min-h-[38px] rounded-xl bg-amber-500 text-[#263746] text-[11px] font-bold",
                  children: "Konfirmasi di Admin \u2192"
                }
              )
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowPosPendingModal(false),
                className: `w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`,
                children: "Mengerti (Tunggu Konfirmasi)"
              }
            )
          ] }) }),
          showCameraScan && /* @__PURE__ */ jsx(
            QrCameraScanner,
            {
              dark: darkPhone,
              onClose: () => {
                setShowCameraScan(false);
                openMenuAwalClean();
              },
              onFallback: () => {
                setShowCameraScan(false);
                setShowQrUploadModal(true);
              },
              onDetect: (code) => {
                setShowCameraScan(false);
                loginWithQrCode(code);
              }
            }
          ),
          showQrUploadModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-2xl border p-5 space-y-3.5 ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("span", { className: "font-display text-base font-bold", children: "Scan / Unggah QR Karcis" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setShowQrUploadModal(false);
                    openMenuAwalClean();
                  },
                  children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsx("p", { className: `text-xs ${mutedText}`, children: "Unggah gambar QR yang sudah Anda unduh (PNG/JPG) atau masukkan kode karcis secara manual untuk membuka karcis aktif." }),
            /* @__PURE__ */ jsxs("label", { className: "w-full min-h-[90px] rounded-2xl border-2 border-dashed border-[#2F8F68]/60 bg-[#2F8F68]/10 flex flex-col items-center justify-center gap-1.5 text-xs font-bold text-[#2F8F68] cursor-pointer", children: [
              /* @__PURE__ */ jsx(Upload, { className: "w-6 h-6" }),
              /* @__PURE__ */ jsx("span", { children: "Unggah Gambar QR Karcis (PNG / JPG)" }),
              /* @__PURE__ */ jsx("input", { type: "file", accept: "image/*", onChange: handleUploadQrFile, className: "hidden" })
            ] }),
            /* @__PURE__ */ jsxs(
              "form",
              {
                onSubmit: (e) => {
                  e.preventDefault();
                  loginWithQrCode(qrManualInput);
                },
                className: "flex gap-2",
                children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      required: true,
                      value: qrManualInput,
                      onChange: (e) => setQrManualInput(e.target.value),
                      placeholder: "Atau ketik kode QR (cth: #PA-2026)",
                      className: `flex-1 min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}`
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "submit",
                      disabled: loading,
                      className: "min-h-[40px] px-4 rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                      children: "Scan"
                    }
                  )
                ]
              }
            )
          ] }) }),
          showRegisterModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("form", { onSubmit: handleRegisterSubmit, className: `w-full rounded-2xl border p-5 space-y-3 ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("span", { className: "font-display text-base font-bold", children: "Daftar Akun ParkirAja" }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setShowRegisterModal(false), children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" }) })
            ] }),
            /* @__PURE__ */ jsx("input", { required: true, value: regNama, onChange: (e) => setRegNama(e.target.value), placeholder: "Nama Lengkap", className: `w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}` }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx("input", { required: true, value: regHp, onChange: (e) => setRegHp(e.target.value), placeholder: "No. HP", className: `w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}` }),
              /* @__PURE__ */ jsx("input", { required: true, value: regPlat, onChange: (e) => setRegPlat(e.target.value), placeholder: "Plat (D 1234 AB)", className: `w-full min-h-[38px] px-3 rounded-xl border text-xs uppercase ${inputBg}` })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx("input", { required: true, value: regUser, onChange: (e) => setRegUser(e.target.value), placeholder: "Username Baru", className: `w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}` }),
              /* @__PURE__ */ jsx("input", { required: true, type: "password", value: regPin, onChange: (e) => setRegPin(e.target.value), placeholder: "PIN 4-6 angka", className: `w-full min-h-[38px] px-3 rounded-xl border text-xs ${inputBg}` })
            ] }),
            /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold", children: "Daftar & Aktifkan Diskon 10%" })
          ] }) }),
          showGuestNavBlockedModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-2xl border p-5 space-y-3 text-center ${cardBg}`, children: [
            /* @__PURE__ */ jsx(Lock, { className: "w-8 h-8 text-[#D9A928] mx-auto" }),
            /* @__PURE__ */ jsx("div", { className: "font-display text-base font-bold", children: "Navigasi Terkunci (Mode Guest)" }),
            /* @__PURE__ */ jsx("p", { className: `text-xs leading-relaxed ${mutedText}`, children: "Dalam Mode Lihat Ketersediaan, fitur arah rute hanya dapat dibuka setelah Anda Gate-In, Tap Kartu E-Money, atau masuk ID karcis." }),
            /* @__PURE__ */ jsxs("div", { className: "flex gap-2 pt-1", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowGuestNavBlockedModal(false),
                  className: `flex-1 min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`,
                  children: "Tutup"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setShowGuestNavBlockedModal(false);
                    openMenuAwalClean();
                  },
                  className: "flex-1 min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                  children: "Buka Menu Awal"
                }
              )
            ] })
          ] }) }),
          showGateIn && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-3", children: /* @__PURE__ */ jsxs("form", { onSubmit: handleGateIn, className: `w-full rounded-2xl p-5 border space-y-3.5 ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("span", { className: "font-display text-base font-bold", children: gateViaEmoney ? "Gate-In Kartu E-Money / Flazz" : "Gate-In Terbitkan Tiket" }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setShowGateIn(false), children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-white/10 bg-black/15 text-xs", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setGateViaEmoney(false),
                  className: `min-h-[34px] rounded-lg font-bold flex items-center justify-center gap-1.5 ${!gateViaEmoney ? "bg-[#2F8F68] text-white" : mutedText}`,
                  children: [
                    /* @__PURE__ */ jsx(QrCode, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsx("span", { children: "Karcis QR" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setGateViaEmoney(true),
                  className: `min-h-[34px] rounded-lg font-bold flex items-center justify-center gap-1.5 ${gateViaEmoney ? "bg-[#D9A928] text-[#263746]" : mutedText}`,
                  children: [
                    /* @__PURE__ */ jsx(CreditCard, { className: "w-3.5 h-3.5" }),
                    /* @__PURE__ */ jsx("span", { children: "Kartu E-Money / Flazz" })
                  ]
                }
              )
            ] }),
            gateViaEmoney && /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsx("label", { className: `text-[11px] font-semibold ${mutedText}`, children: "Nomor / UID Kartu E-Money / Flazz" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  required: true,
                  value: gateUidMoney,
                  onChange: (e) => setGateUidMoney(e.target.value),
                  placeholder: "cth: FLAZZ-8801",
                  className: `w-full min-h-[38px] px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("label", { className: `text-[11px] font-semibold ${mutedText}`, children: "Lokasi Gate" }),
              /* @__PURE__ */ jsx(
                "select",
                {
                  value: selectedLokasiId,
                  onChange: (e) => setSelectedLokasiId(Number(e.target.value)),
                  className: `w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold ${inputBg}`,
                  children: lokasiList.map((l) => /* @__PURE__ */ jsx("option", { value: l.id_lokasi, children: l.nama_lokasi }, l.id_lokasi))
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: ["Mobil", "Motor", "Sepeda"].map((j) => /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => setGateKendaraan(j),
                className: `min-h-[38px] rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 ${gateKendaraan === j ? "bg-[#2F8F68] text-white border-[#2F8F68]" : inputBg}`,
                children: [
                  /* @__PURE__ */ jsx(VehicleTypeIcon, { jenis: j, className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsx("span", { children: j })
                ]
              },
              j
            )) }),
            gateKendaraan !== "Sepeda" && /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsx(
                AnprManualInput,
                {
                  value: gatePlat,
                  onChange: (e) => setGatePlat(e.target.value),
                  disabled: gateSensorGagal,
                  required: !gateSensorGagal,
                  inputBg,
                  placeholder: gateSensorGagal ? "Simulasi: Sensor ANPR Gagal Baca" : "Plat Nomor (cth: D 1892 AB)"
                }
              ),
              /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2 text-[11px] text-amber-400 cursor-pointer", children: [
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: gateSensorGagal,
                    onChange: (e) => setGateSensorGagal(e.target.checked)
                  }
                ),
                /* @__PURE__ */ jsx("span", { children: "Simulasi Sensor ANPR Gagal Baca / Tanpa Plat" })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "submit",
                disabled: loading,
                className: "w-full min-h-[44px] rounded-xl bg-[#2F8F68] text-white font-bold text-sm",
                children: gateViaEmoney ? "Tap Kartu & Masuk Parkir" : "Terbitkan Tiket Masuk"
              }
            )
          ] }) }),
          gateInSuccessData && (() => {
            const isWaitingVerif = Boolean(
              gateInSuccessData.waitingVerif || gateInSuccessData.tiket?.status_parkir === "Menunggu Verifikasi Pos" || gateInSuccessData.tiket?.peringatan_gatein
            );
            return /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs(
              "div",
              {
                className: `w-full rounded-3xl border p-5 space-y-4 max-h-[92%] overflow-y-auto ${isWaitingVerif ? "border-red-500/60" : "border-[#2F8F68]/50"} ${cardBg}`,
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
                    /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setGateInSuccessData(null),
                        className: `text-xs flex items-center gap-1 ${mutedText}`,
                        children: [
                          /* @__PURE__ */ jsx(ArrowLeft, { className: "w-3.5 h-3.5" }),
                          /* @__PURE__ */ jsx("span", { children: "Tutup" })
                        ]
                      }
                    ),
                    /* @__PURE__ */ jsx(
                      "div",
                      {
                        className: `w-9 h-9 rounded-full flex items-center justify-center ${isWaitingVerif ? "bg-red-500/20 text-red-400" : "bg-[#2F8F68]/20 text-[#2F8F68]"}`,
                        children: isWaitingVerif ? /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5" }) : /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5" })
                      }
                    )
                  ] }),
                  isWaitingVerif ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-center space-y-1", children: [
                      /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold text-red-400", children: "Palang & QR Ditahan \u2014 Verifikasi Pos!" }),
                      /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold", children: lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi })
                    ] }),
                    /* @__PURE__ */ jsx(
                      GateBarrierVisual,
                      {
                        status: "warning",
                        title: "Sensor ANPR Gagal Membaca Plat",
                        subtitle: "Menunggu Admin menginput plat & menekan Verifikasi di Pos Gate-In."
                      }
                    ),
                    /* @__PURE__ */ jsxs("div", { className: "p-3 rounded-xl border border-dashed border-red-400/50 bg-red-500/10 text-center space-y-1 text-[11px]", children: [
                      /* @__PURE__ */ jsx(Lock, { className: "w-5 h-5 text-red-400 mx-auto" }),
                      /* @__PURE__ */ jsx("div", { className: "font-bold text-red-400", children: "Kode Karcis, QR & Akses Ditahan" }),
                      /* @__PURE__ */ jsx("div", { className: mutedText, children: "Setelah petugas Admin memverifikasi plat nomor di Pos Gate-In, palang terbuka hijau dan Kode Karcis, QR, serta ID Sementara langsung aktif otomatis di HP Anda." })
                    ] }),
                    onSwitchMode && !compactSplit && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            setGateInSuccessData(null);
                            onSwitchMode("split");
                          },
                          className: "min-h-[38px] rounded-xl bg-[#263746] text-white text-[11px] font-bold",
                          children: "Buka Split Admin + HP"
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: () => {
                            setGateInSuccessData(null);
                            onSwitchMode("admin");
                          },
                          className: "min-h-[38px] rounded-xl bg-red-600 text-white text-[11px] font-bold",
                          children: "Verifikasi di Admin \u2192"
                        }
                      )
                    ] })
                  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsxs("div", { className: "text-center space-y-1", children: [
                      /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold", children: "Selamat Memasuki Area Parkir!" }),
                      /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#2F8F68]", children: lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi })
                    ] }),
                    /* @__PURE__ */ jsx(
                      GateBarrierVisual,
                      {
                        status: "open",
                        title: "Palang Gate-In Terbuka Hijau!",
                        subtitle: "Akses disetujui. Silakan menuju zona parkir tujuan Anda.",
                        kodeTiket: gateInSuccessData.tiket.kode_tiket
                      }
                    ),
                    /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-2", children: [
                      /* @__PURE__ */ jsx(TicketQrSvg, { code: gateInSuccessData.tiket.kode_tiket, size: 104 }),
                      /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => downloadTicketStrukPng({
                            tiket: gateInSuccessData.tiket,
                            lokasiNama: lokasiList.find((l) => l.id_lokasi === gateInSuccessData.tiket.id_lokasi)?.nama_lokasi
                          }),
                          className: "px-3 py-1.5 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/40 text-[#2F8F68] text-[11px] font-bold inline-flex items-center gap-1.5",
                          children: [
                            /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5" }),
                            /* @__PURE__ */ jsx("span", { children: "Unduh Struk Karcis Lengkap" })
                          ]
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-3 border text-xs space-y-1.5 ${inputBg}`, children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                      /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kode Karcis:" }),
                      /* @__PURE__ */ jsx("span", { className: `font-mono font-bold ${isWaitingVerif ? "text-red-400" : "text-[#2F8F68]"}`, children: isWaitingVerif ? "PENDING (Tunggu Verif Pos)" : gateInSuccessData.tiket.kode_tiket })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                      /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kendaraan & Plat:" }),
                      /* @__PURE__ */ jsxs("span", { className: "font-mono font-bold", children: [
                        gateInSuccessData.tiket.jenis_kendaraan,
                        " \xB7 ",
                        gateInSuccessData.tiket.plat_nomor || "Menunggu Verifikasi Pos"
                      ] })
                    ] }),
                    gateInSuccessData.tiket.uid_money && /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                      /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kartu E-Money:" }),
                      /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#D9A928]", children: gateInSuccessData.tiket.uid_money })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                      /* @__PURE__ */ jsx("span", { className: mutedText, children: "Waktu Masuk:" }),
                      /* @__PURE__ */ jsx("span", { className: "font-mono", children: formatWaktu(gateInSuccessData.tiket.waktu_masuk_gatein) })
                    ] })
                  ] }),
                  !isWaitingVerif && gateInSuccessData.isGuest ? /* @__PURE__ */ jsxs(
                    "form",
                    {
                      onSubmit: handleSaveTempId,
                      className: "rounded-2xl p-3.5 border border-[#D9A928]/50 bg-[#D9A928]/10 space-y-2.5",
                      children: [
                        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 text-xs font-bold text-[#D9A928]", children: [
                          /* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4" }),
                          /* @__PURE__ */ jsx("span", { children: "Buat ID Sementara (Sangat Disarankan!)" })
                        ] }),
                        /* @__PURE__ */ jsx("p", { className: `text-[11px] ${mutedText}`, children: "Berguna sebagai cadangan karcis digital jika karcis fisik hilang. ID sementara otomatis terhapus setelah bayar." }),
                        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                          /* @__PURE__ */ jsx(
                            "input",
                            {
                              required: true,
                              value: tempIdInput,
                              onChange: (e) => setTempIdInput(e.target.value),
                              placeholder: "Buat ID",
                              className: `min-h-[38px] px-3 rounded-xl border text-xs font-mono ${inputBg}`
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            "input",
                            {
                              required: true,
                              value: tempPinInput,
                              onChange: (e) => setTempPinInput(e.target.value),
                              placeholder: "PIN 4 angka",
                              className: `min-h-[38px] px-3 rounded-xl border text-xs font-mono ${inputBg}`
                            }
                          )
                        ] }),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "submit",
                            disabled: loading,
                            className: "w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                            children: "Simpan ID & Lanjutkan"
                          }
                        )
                      ]
                    }
                  ) : null,
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setGateInSuccessData(null);
                        setActiveTab(isWaitingVerif ? "karcis" : "navigasi");
                      },
                      className: `w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`,
                      children: isWaitingVerif ? "Lihat Status di Karcis Saya" : gateInSuccessData.isGuest ? "Lewati (Belum Mau Buat ID)" : "Lanjutkan ke Peta Navigasi"
                    }
                  )
                ]
              }
            ) });
          })(),
          showCreateTempIdModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("form", { onSubmit: handleSaveTempId, className: `w-full rounded-2xl border p-5 space-y-3 ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("span", { className: "font-display text-base font-bold", children: "Buat / Ubah ID Sementara" }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setShowCreateTempIdModal(false), children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" }) })
            ] }),
            /* @__PURE__ */ jsx("input", { required: true, value: tempIdInput, onChange: (e) => setTempIdInput(e.target.value), placeholder: "Buat ID", className: `w-full min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}` }),
            /* @__PURE__ */ jsx("input", { required: true, value: tempPinInput, onChange: (e) => setTempPinInput(e.target.value), placeholder: "PIN 4 angka", className: `w-full min-h-[40px] px-3 rounded-xl border text-xs font-mono ${inputBg}` }),
            /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold", children: "Simpan ID Sementara" })
          ] }) }),
          showAccountModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border p-5 space-y-3.5 shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(UserCircle, { className: "w-5 h-5 text-[#2F8F68]" }),
                /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold", children: "Akun Saya & ID Aktif" })
              ] }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setShowAccountModal(false), children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" }) })
            ] }),
            !hasUserSession ? /* @__PURE__ */ jsxs("div", { className: "space-y-3 text-xs", children: [
              /* @__PURE__ */ jsxs("div", { className: `p-3.5 rounded-xl border ${inputBg}`, children: [
                /* @__PURE__ */ jsx("div", { className: "font-bold text-amber-400", children: "Anda sedang dalam Mode Guest" }),
                /* @__PURE__ */ jsx("p", { className: `mt-1 leading-relaxed ${mutedText}`, children: "Belum ada akun atau ID karcis yang masuk. Masuk dengan ID Terdaftar / Member, E-Money, atau Gate-In baru untuk memiliki ID aktif." })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setShowAccountModal(false);
                    openMenuAwalClean();
                  },
                  className: "w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white font-bold",
                  children: "Buka Menu Awal (Login / Gate-In)"
                }
              )
            ] }) : session?.role === "pengguna" && session.pengguna ? /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 text-xs", children: [
              /* @__PURE__ */ jsxs("div", { className: `p-3.5 rounded-xl border space-y-1.5 ${inputBg}`, children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Nama Lengkap" }),
                  /* @__PURE__ */ jsx("span", { className: "font-bold", children: session.pengguna.nama_lengkap })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "ID / Username" }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#2F8F68]", children: session.pengguna.username_pengguna })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Status Akun" }),
                  /* @__PURE__ */ jsxs("span", { className: "font-bold text-[#D9A928]", children: [
                    session.pengguna.status_akun,
                    " (Diskon ",
                    session.pengguna.diskon_persen,
                    "%)"
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Plat Terdaftar" }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono font-bold", children: session.pengguna.plat_nomor_kendaraan || "-" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kartu E-Money" }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono", children: session.pengguna.uid_money || "-" })
                ] }),
                session.pengguna.berlaku_sampai && /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Berlaku s.d." }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono", children: session.pengguna.berlaku_sampai })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setShowAccountModal(false);
                      setOverlayPage("member");
                    },
                    className: "min-h-[38px] rounded-xl bg-[#D9A928] text-[#263746] font-bold",
                    children: "Paket Member"
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setShowAccountModal(false);
                      setActiveTab("karcis");
                    },
                    className: "min-h-[38px] rounded-xl bg-[#2F8F68] text-white font-bold",
                    children: "Lihat Karcis Saya"
                  }
                )
              ] })
            ] }) : session?.role === "staff" && session.staff ? /* @__PURE__ */ jsxs("div", { className: `p-3.5 rounded-xl border space-y-1.5 text-xs ${inputBg}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Nama Staff / Dosen" }),
                /* @__PURE__ */ jsx("span", { className: "font-bold", children: session.staff.nama_pemilik })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "ID Staff" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#D9A928]", children: session.staff.username_staff })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Jabatan" }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold", children: session.staff.jabatan_pemilik })
              ] })
            ] }) : (() => {
              const isPendingGateIn = Boolean(
                tiketAktif && (tiketAktif.status_parkir === "Menunggu Verifikasi Pos" || tiketAktif.peringatan_gatein)
              );
              return /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 text-xs", children: [
                /* @__PURE__ */ jsxs("div", { className: `p-3.5 rounded-xl border space-y-1.5 ${inputBg}`, children: [
                  /* @__PURE__ */ jsx("div", { className: "font-bold text-[#2F8F68]", children: "Sesi Karcis Tamu / ID Sementara" }),
                  /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                    /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kode Tiket Aktif" }),
                    /* @__PURE__ */ jsx("span", { className: "font-mono font-bold", children: isPendingGateIn ? "PENDING (Verif Pos)" : tiketAktif?.kode_tiket || "-" })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                    /* @__PURE__ */ jsx("span", { className: mutedText, children: "ID Sementara" }),
                    /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#D9A928]", children: isPendingGateIn ? "Terkunci (Verif Pos)" : tiketAktif?.id_sementara || "Belum dibuat" })
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                    /* @__PURE__ */ jsx("span", { className: mutedText, children: "PIN Sementara" }),
                    /* @__PURE__ */ jsx("span", { className: "font-mono font-bold", children: isPendingGateIn ? "-" : tiketAktif?.pin_sementara || "-" })
                  ] }),
                  (tiketAktif?.uid_money || session?.uid_money) && /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                    /* @__PURE__ */ jsx("span", { className: mutedText, children: "UID E-Money / Flazz" }),
                    /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-sky-400", children: tiketAktif?.uid_money || session?.uid_money })
                  ] })
                ] }),
                tiketAktif && !tiketAktif.id_pengguna && !isPendingGateIn && /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      setShowAccountModal(false);
                      setTempIdInput(tiketAktif.id_sementara || "");
                      setTempPinInput(tiketAktif.pin_sementara || "");
                      setShowCreateTempIdModal(true);
                    },
                    className: "w-full min-h-[38px] rounded-xl bg-[#2F8F68] text-white font-bold",
                    children: "Atur / Ubah ID Sementara"
                  }
                )
              ] });
            })()
          ] }) }),
          welcomePopup && !showMenuAwal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-[#2F8F68]/50 p-5 space-y-3.5 shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxs("div", { className: "space-y-0.5", children: [
                /* @__PURE__ */ jsx("div", { className: "text-[10px] font-bold uppercase tracking-wider text-[#2F8F68]", children: welcomePopup.isReturning ? "Sesi Aktif Kembali" : "Selamat Datang di ParkirAja" }),
                /* @__PURE__ */ jsxs("h3", { className: "font-display text-lg font-bold leading-snug", children: [
                  "Halo, ",
                  welcomePopup.nama,
                  "!"
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setWelcomePopup(null),
                  className: "p-1 rounded-lg hover:bg-white/10",
                  "aria-label": "Tutup Sambutan",
                  children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-3.5 border space-y-2 text-xs ${inputBg}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "ID Aktif" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#2F8F68] text-right", children: welcomePopup.idLabel })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Status Akun" }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold text-[#D9A928] text-right", children: welcomePopup.statusAkun })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Lokasi" }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold text-right", children: welcomePopup.lokasiNama })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kendaraan & Plat" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-right", children: welcomePopup.kendaraanPlat })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "pt-1.5 border-t border-white/10 space-y-0.5", children: [
                /* @__PURE__ */ jsx("div", { className: `text-[10px] ${mutedText}`, children: "Status & Posisi Parkir" }),
                /* @__PURE__ */ jsx("div", { className: "font-semibold text-[#2F8F68] leading-relaxed", children: welcomePopup.posisiText })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setWelcomePopup(null);
                    setActiveTab(welcomePopup.hasActiveTicket ? "karcis" : "navigasi");
                  },
                  className: "min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                  children: welcomePopup.hasActiveTicket ? "Buka Karcis Saya" : "Lihat Zona"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setWelcomePopup(null),
                  className: `min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`,
                  children: "Tutup"
                }
              )
            ] })
          ] }) }),
          paymentReceipt && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-[#2F8F68]/50 p-5 space-y-4 text-center ${cardBg}`, children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-7 h-7" }) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-bold", children: "Pembayaran Berhasil!" }),
              /* @__PURE__ */ jsx("p", { className: `text-xs mt-1 ${mutedText}`, children: "Terima kasih telah menggunakan ParkirAja. Palang Gate-Out terbuka hijau." })
            ] }),
            /* @__PURE__ */ jsx(
              GateBarrierVisual,
              {
                status: "open",
                title: "Palang Gate-Out Terbuka Hijau!",
                subtitle: "Transaksi lunas \u2014 kendaraan dipersilakan keluar gerbang.",
                kodeTiket: paymentReceipt.kode_tiket
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: `rounded-xl p-3 border text-xs space-y-1.5 text-left ${inputBg}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Kode Tiket:" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono font-bold", children: paymentReceipt.kode_tiket })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Tipe Keluar:" }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold", children: paymentReceipt.tipe_keluar })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Metode Bayar:" }),
                /* @__PURE__ */ jsx("span", { className: "font-semibold", children: paymentReceipt.metode_bayar })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Total Dibayar:" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono font-bold text-[#2F8F68]", children: formatRupiah(paymentReceipt.total_bayar) })
              ] })
            ] }),
            paymentReceipt.idSementaraDihapus && /* @__PURE__ */ jsx("div", { className: "p-2.5 rounded-xl bg-[#D9A928]/15 border border-[#D9A928]/40 text-[11px] text-[#D9A928] font-semibold", children: "ID Sementara tamu pada karcis ini telah dihapus otomatis dari sistem." }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => downloadTicketStrukPng({
                    tiket: paymentReceipt,
                    lokasiNama: lokasiList.find((l) => l.id_lokasi === paymentReceipt.id_lokasi)?.nama_lokasi
                  }),
                  className: `min-h-[42px] rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 ${inputBg}`,
                  children: [
                    /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5 text-[#2F8F68]" }),
                    /* @__PURE__ */ jsx("span", { children: "Unduh Struk" })
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: handleCloseReceiptToMenu,
                  className: "min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                  children: "Selesai"
                }
              )
            ] })
          ] }) }),
          /* @__PURE__ */ jsx(
            TicketStrukModal,
            {
              tiket: strukModalTiket,
              lokasiNama: lokasiList.find((l) => l.id_lokasi === strukModalTiket?.id_lokasi)?.nama_lokasi,
              onClose: () => setStrukModalTiket(null)
            }
          ),
          showLockedModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-2xl p-5 border space-y-3 text-center ${cardBg}`, children: [
            /* @__PURE__ */ jsx(Lock, { className: "w-7 h-7 text-[#D9A928] mx-auto" }),
            /* @__PURE__ */ jsx("div", { className: "font-display text-base font-bold", children: "Jenis Kendaraan Terkunci" }),
            /* @__PURE__ */ jsxs("p", { className: `text-xs ${mutedText}`, children: [
              "Saat tiket aktif (",
              tiketAktif?.jenis_kendaraan,
              "), jenis kendaraan dikunci sampai pembayaran selesai."
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setShowLockedModal(false),
                className: "w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-semibold",
                children: "Mengerti"
              }
            )
          ] }) }),
          tapInSuccessModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-[60] bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-[#2F8F68]/60 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-7 h-7" }) }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold", children: "Tap-In Zona Berhasil!" }),
              /* @__PURE__ */ jsxs("p", { className: `text-xs ${mutedText}`, children: [
                "Posisi kendaraan untuk tiket ",
                /* @__PURE__ */ jsx("strong", { className: "font-mono", children: tapInSuccessModal.kodeTiket }),
                " berhasil dicatat di zona parkir."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-3.5 border text-left text-xs space-y-1.5 ${inputBg}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Zona Terparkir" }),
                /* @__PURE__ */ jsx("span", { className: "font-bold text-[#2F8F68]", children: tapInSuccessModal.zona?.nama_zona || "Zona Terpilih" })
              ] }),
              tapInSuccessModal.zona && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Lantai / Kawasan" }),
                  /* @__PURE__ */ jsx("span", { className: "font-semibold text-right", children: tapInSuccessModal.zona.nama_kawasan_lantai })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: mutedText, children: "Dekat Area" }),
                  /* @__PURE__ */ jsx("span", { className: "font-semibold text-[#D9A928] text-right", children: tapInSuccessModal.zona.area_dekat })
                ] })
              ] }),
              tapInSuccessModal.catatan && /* @__PURE__ */ jsxs("div", { className: "pt-1 border-t border-white/10", children: [
                /* @__PURE__ */ jsx("span", { className: `block text-[10px] ${mutedText}`, children: "Catatan Posisi:" }),
                /* @__PURE__ */ jsx("span", { className: "font-medium", children: tapInSuccessModal.catatan })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setTapInSuccessModal(null);
                    setActiveTab("findmy");
                  },
                  className: "min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                  children: "Lihat Find My Vehicle"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setTapInSuccessModal(null),
                  className: `min-h-[40px] rounded-xl border text-xs font-semibold ${inputBg}`,
                  children: "Tutup"
                }
              )
            ] })
          ] }) }),
          saveCatatanSuccessModal && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-[60] bg-black/75 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-3xl border border-[#2F8F68]/60 p-5 space-y-3.5 text-center shadow-2xl ${cardBg}`, children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-[#2F8F68]/20 text-[#2F8F68] flex items-center justify-center mx-auto", children: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-7 h-7" }) }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsx("h3", { className: "font-display text-base font-bold", children: "Posisi Kendaraan Tersimpan!" }),
              /* @__PURE__ */ jsxs("p", { className: `text-xs ${mutedText}`, children: [
                "Catatan lokasi Anda telah tersimpan pada karcis ",
                /* @__PURE__ */ jsx("strong", { className: "font-mono", children: saveCatatanSuccessModal.kodeTiket }),
                "."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-3.5 border text-left text-xs space-y-1.5 ${inputBg}`, children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: mutedText, children: "Zona" }),
                /* @__PURE__ */ jsx("span", { className: "font-bold text-[#2F8F68]", children: saveCatatanSuccessModal.zona ? `${saveCatatanSuccessModal.zona.nama_zona} (${saveCatatanSuccessModal.zona.area_dekat})` : "Belum Tap-In Zona" })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("span", { className: `block text-[10px] ${mutedText}`, children: "Catatan Posisi:" }),
                /* @__PURE__ */ jsx("div", { className: "font-semibold mt-0.5", children: saveCatatanSuccessModal.catatan })
              ] }),
              saveCatatanSuccessModal.hasFoto && /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#2F8F68] font-semibold", children: "\u2713 Foto patokan tiang/area juga terlampir" })
            ] }),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setSaveCatatanSuccessModal(null),
                className: "w-full min-h-[40px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold",
                children: "Mengerti & Tutup"
              }
            )
          ] }) }),
          showPanduan && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: `w-full rounded-2xl p-5 border space-y-3 ${cardBg}`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
              /* @__PURE__ */ jsx("span", { className: "font-display text-base font-bold", children: "Panduan ParkirAja" }),
              /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setShowPanduan(false), children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" }) })
            ] }),
            /* @__PURE__ */ jsxs("ol", { className: `text-xs space-y-2 list-decimal pl-4 ${mutedText}`, children: [
              /* @__PURE__ */ jsxs("li", { children: [
                "Pilih mode ",
                /* @__PURE__ */ jsx("b", { children: "Guest" }),
                ", ",
                /* @__PURE__ */ jsx("b", { children: "Gate-In Karcis QR" }),
                ", atau ",
                /* @__PURE__ */ jsx("b", { children: "Simulasi Kartu E-Money / Flazz" }),
                "."
              ] }),
              /* @__PURE__ */ jsxs("li", { children: [
                "Tekan ",
                /* @__PURE__ */ jsx("b", { children: "Arahkan" }),
                " untuk menuju tab Navigasi, lalu tekan ",
                /* @__PURE__ */ jsx("b", { children: "Mulai Rute Navigasi" }),
                " saat siap berjalan."
              ] }),
              /* @__PURE__ */ jsxs("li", { children: [
                "Opsional lakukan ",
                /* @__PURE__ */ jsx("b", { children: "Tap-In" }),
                " dan ",
                /* @__PURE__ */ jsx("b", { children: "Tap-Out Zona" }),
                " untuk fitur Find My Vehicle."
              ] }),
              /* @__PURE__ */ jsxs("li", { children: [
                "Di tab ",
                /* @__PURE__ */ jsx("b", { children: "Karcis Saya" }),
                ", lakukan ",
                /* @__PURE__ */ jsx("b", { children: "Scan QR / Tap Kartu di Pos Keluar" }),
                " sebelum membayar via Digital atau Kartu E-Money / Flazz."
              ] })
            ] })
          ] }) })
        ]
      }
    ),
    !compactSplit && /* @__PURE__ */ jsx("aside", { className: "hidden lg:block space-y-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-white rounded-2xl border border-[#263746]/10 p-6 space-y-3", children: [
      /* @__PURE__ */ jsx("div", { className: "text-xs font-bold text-[#2F8F68] uppercase tracking-wider", children: "Mode Simulasi HP Pengguna" }),
      /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold text-[#263746]", children: "Pratinjau Aplikasi Pengunjung & Member" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-[#617181] leading-relaxed", children: "Setiap Gate-In, Kartu E-Money/Flazz, Scan QR, Tap-In, Tap-Out, Scan Pos Gate-Out, dan Laporan yang Anda lakukan di simulasi HP langsung tersinkronisasi ke database dan terlihat real-time di Terminal Admin Desktop." }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-xs", children: [
        /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-[#F7F5F0] border border-[#263746]/10", children: [
          /* @__PURE__ */ jsx("div", { className: "font-bold text-[#263746]", children: "Akun Demo Member / User" }),
          /* @__PURE__ */ jsx("div", { className: "font-mono text-[#2F8F68] mt-1", children: "member_pvj / 1234 (-50%)" }),
          /* @__PURE__ */ jsx("div", { className: "font-mono text-[#617181] mt-0.5", children: "user_biasa / 1234 (-10%)" }),
          /* @__PURE__ */ jsx("div", { className: "font-mono text-[#263746] mt-0.5", children: "Flazz: FLAZZ-8801" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "p-3.5 rounded-xl bg-[#F7F5F0] border border-[#263746]/10", children: [
          /* @__PURE__ */ jsx("div", { className: "font-bold text-[#263746]", children: "Akun Demo Staff & Tiket" }),
          /* @__PURE__ */ jsx("div", { className: "font-mono text-[#D9A928] mt-1", children: "staffpvj01 \xB7 dosen01 / 1234" }),
          /* @__PURE__ */ jsx("div", { className: "font-mono text-[#617181] mt-0.5", children: "demo1 \xB7 demo2 \xB7 demo3 / 1234" })
        ] })
      ] })
    ] }) })
  ] });
}
