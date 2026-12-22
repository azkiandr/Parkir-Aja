import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BellRing,
  Camera,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MapPinned,
  MessageSquare,
  Moon,
  Plus,
  RefreshCw,
  ScanLine,
  Settings,
  Sun,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { apiFetch, formatRupiah, formatWaktu } from '../api.js';
import { ParkirAjaLogo } from './ParkirAjaLogo.jsx';
import { GateBarrierVisual } from './VisualWidgets.jsx';
import { AdminCctvTab } from './admin/AdminCctvTab.jsx';
import { AdminDashboardTab } from './admin/AdminDashboardTab.jsx';
import { AdminDenahZonaTab } from './admin/AdminDenahZonaTab.jsx';
import { AdminGateInTab } from './admin/AdminGateInTab.jsx';
import { AdminLaporanTab } from './admin/AdminLaporanTab.jsx';
import { AdminLoginView } from './admin/AdminLoginView.jsx';
import { AdminModals } from './admin/AdminModals.jsx';
import { AdminPengaturanTab } from './admin/AdminPengaturanTab.jsx';
import { AdminRiwayatLogTab } from './admin/AdminRiwayatLogTab.jsx';
import { AdminStaffMemberTab } from './admin/AdminStaffMemberTab.jsx';
import { AdminTiketKasirTab } from './admin/AdminTiketKasirTab.jsx';

export function DesktopAdminMode({
  session,
  onSessionChange,
  onDataMutated,
  refreshTrigger,
  compactSplit = false,
}) {
  const [darkAdmin, setDarkAdmin] = useState(false);
  const [section, setSection] = useState('ringkasan');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [, setTick] = useState(0);

  // Filter Dashboard, CCTV, & Riwayat
  const [omzetFilter, setOmzetFilter] = useState('Semua');
  const [tiketFilter, setTiketFilter] = useState('Semua');
  const [cctvFilter, setCctvFilter] = useState('Semua');
  const [cctvPosMode, setCctvPosMode] = useState('keluar'); // 'keluar' | 'masuk'
  const [cctvPosKeluarCam, setCctvPosKeluarCam] = useState('Mobil');

  const [liveActivityBanner, setLiveActivityBanner] = useState(null);
  const [lastGateEvent, setLastGateEvent] = useState(null);
  const lastLogIdRef = useRef(null);
  const promptedPosScanIdsRef = useRef(new Set());

  const [histVehicleFilter, setHistVehicleFilter] = useState('Semua');
  const [histTierFilter, setHistTierFilter] = useState('Semua');
  const [histTimeFilter, setHistTimeFilter] = useState('Semua');
  const [histTipeKeluarFilter, setHistTipeKeluarFilter] = useState('Semua');
  const [logVehicleFilter, setLogVehicleFilter] = useState('Semua');
  const [logTierFilter, setLogTierFilter] = useState('Semua');
  const [logTimeFilter, setLogTimeFilter] = useState('Semua');
  const [logTipeFilter, setLogTipeFilter] = useState('Semua');

  const [zonaVehicleFilter, setZonaVehicleFilter] = useState('Semua');
  const [selectedZonaId, setSelectedZonaId] = useState(null);

  // Login Admin
  const [adminUser, setAdminUser] = useState('');
  const [adminPin, setAdminPin] = useState('');

  // State Modal Kasir & Gate-In
  const [kasirModalTiketId, setKasirModalTiketId] = useState(null);
  const [posMetode, setPosMetode] = useState('QRIS');
  const [posUangDiterima, setPosUangDiterima] = useState('');
  const [posDarurat, setPosDarurat] = useState(false);
  const [posCatatanDarurat, setPosCatatanDarurat] = useState('');

  const [inKendaraan, setInKendaraan] = useState('Mobil');
  const [inPlat, setInPlat] = useState('');
  const [inPeran, setInPeran] = useState('Umum');
  const [inSensorGagal, setInSensorGagal] = useState(false);
  const [verifPlatMap, setVerifPlatMap] = useState({});

  const [qrModalTiket, setQrModalTiket] = useState(null);
  const [posVerifyModalTiket, setPosVerifyModalTiket] = useState(null);
  const [zoneConfirmModal, setZoneConfirmModal] = useState(null);
  const [editHistTiket, setEditHistTiket] = useState(null);
  const [editHistForm, setEditHistForm] = useState({
    plat_nomor: '',
    jenis_kendaraan: 'Mobil',
    kategori_pengunjung: 'Umum',
    metode_bayar: 'QRIS',
    total_bayar: 0,
  });

  // Denah & Zona
  const [selectedFloorAdmin, setSelectedFloorAdmin] = useState('');
  const [showAddZona, setShowAddZona] = useState(false);
  const [newZonaForm, setNewZonaForm] = useState({
    lantai: '',
    nama: '',
    dekat: '',
    arah: '',
    staff: false,
  });

  // Balasan Laporan
  const [replyMap, setReplyMap] = useState({});

  // Lokasi & Tarif
  const [tarifForm, setTarifForm] = useState({
    nama_lokasi: '',
    alamat_lokasi: '',
    tarif_mobil: 0,
    tarif_motor: 0,
    tarif_sepeda: 0,
    tarif_mobil_staff: 0,
    tarif_motor_staff: 0,
    tarif_sepeda_staff: 0,
  });

  // Staff & Pengguna
  const [staffForm, setStaffForm] = useState({ username: '', pin: '1234', nama: '', jabatan: '' });
  const [memberForm, setMemberForm] = useState({
    username: '',
    pin: '1234',
    nama: '',
    plat: '',
    status: 'Member Bulanan',
  });

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  function notify(type, text) {
    setPesan({ type, text });
    setTimeout(() => setPesan(null), 4500);
  }

  const isAdmin = session?.role === 'admin' && Boolean(session.token);

  async function loadOverview(token, { silent = false } = {}) {
    try {
      const data = await apiFetch('/api/admin/overview', {}, token);
      setOverview(data);

      // Deteksi log aktivitas baru untuk notifikasi besar real-time
      const newestLog = data.log?.[0];
      if (newestLog) {
        if (lastLogIdRef.current !== null && newestLog.id_log > lastLogIdRef.current) {
          setLiveActivityBanner(newestLog);
        }
        lastLogIdRef.current = newestLog.id_log;
      }

      // Deteksi permintaan Scan QR / Tap Kartu Pos Gate-Out dari HP Pengguna (sudah_scan_pos === 2)
      const pendingPos = (data.tiket || []).filter((t) => Number(t.sudah_scan_pos) === 2 && t.status_parkir !== 'Lunas' && t.status_parkir !== 'Darurat');
      const newlyPending = pendingPos.find((t) => !promptedPosScanIdsRef.current.has(t.id_tiket));
      if (newlyPending) {
        promptedPosScanIdsRef.current.add(newlyPending.id_tiket);
        setPosVerifyModalTiket(newlyPending);
      }

      const floors = Array.from(new Set((data.zona || []).map((z) => z.nama_kawasan_lantai)));
      if (floors.length > 0 && !floors.includes(selectedFloorAdmin)) {
        setSelectedFloorAdmin(floors[0]);
      }
      if (!silent) {
        setTarifForm({
          nama_lokasi: data.lokasi.nama_lokasi,
          alamat_lokasi: data.lokasi.alamat_lokasi,
          tarif_mobil: data.lokasi.tarif_mobil,
          tarif_motor: data.lokasi.tarif_motor,
          tarif_sepeda: data.lokasi.tarif_sepeda,
          tarif_mobil_staff: data.lokasi.tarif_mobil_staff,
          tarif_motor_staff: data.lokasi.tarif_motor_staff,
          tarif_sepeda_staff: data.lokasi.tarif_sepeda_staff,
        });
      }
    } catch (err) {
      if (!silent) notify('err', err.message);
    }
  }

  useEffect(() => {
    if (isAdmin && session?.token) {
      loadOverview(session.token);
    }
  }, [isAdmin, session?.token, refreshTrigger]);

  // Auto-polling setiap 2,5 detik saat admin login agar perubahan HP/user langsung terlihat
  useEffect(() => {
    if (!isAdmin || !session?.token) return;
    const id = setInterval(() => {
      loadOverview(session.token, { silent: true });
    }, 2500);
    return () => clearInterval(id);
  }, [isAdmin, session?.token]);

  async function handleAdminLogin(username, pin) {
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login-admin', {
        method: 'POST',
        body: JSON.stringify({ username, pin }),
      });
      onSessionChange(res);
      notify('ok', `Masuk ke Konsol Admin ${res.adminLokasi?.nama_lokasi}.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleAdminLogout() {
    onSessionChange(null);
    setOverview(null);
  }

  async function handleSimulasiJam(idTiket, jam) {
    if (!session) return;
    try {
      await apiFetch(
        `/api/admin/tiket/${idTiket}/simulasi-jam`,
        { method: 'POST', body: JSON.stringify({ jam }) },
        session.token
      );
      onDataMutated();
      notify('ok', `Durasi parkir ditambah +${jam} jam untuk simulasi tarif.`);
    } catch (err) {
      notify('err', err.message);
    }
  }

  async function handleVerifikasiPos(t) {
    if (!session) return;
    try {
      await apiFetch(`/api/admin/tiket/${t.id_tiket}/verifikasi-pos`, { method: 'POST' }, session.token);
      setLastGateEvent({
        gate: 'out',
        status: 'open',
        jenis: t.jenis_kendaraan,
        plat: t.plat_nomor,
        kodeTiket: t.kode_tiket,
        label: `Pos Gate-Out ${t.kode_tiket} Disetujui! Pengunjung siap bayar.`,
        at: Date.now(),
      });
      onDataMutated();
      notify('ok', `Tiket ${t.kode_tiket} terverifikasi & disetujui di Pos Gate-Out!`);
    } catch (err) {
      notify('err', err.message);
    }
  }

  async function handleVerifikasiGateIn(t) {
    if (!session) return;
    const platInput = verifPlatMap[t.id_tiket] ?? t.plat_nomor ?? '';
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/admin/tiket/${t.id_tiket}/verifikasi-gatein`,
        { method: 'POST', body: JSON.stringify({ plat_nomor: platInput }) },
        session.token
      );
      setLastGateEvent({
        gate: 'in',
        status: 'open',
        jenis: updated.jenis_kendaraan,
        plat: updated.plat_nomor,
        kodeTiket: updated.kode_tiket,
        label: `Verifikasi Gate-In ${updated.kode_tiket} Berhasil — Palang Masuk Terbuka Hijau!`,
        at: Date.now(),
      });
      onDataMutated();
      setQrModalTiket(updated);
      notify('ok', `Verifikasi Gate-In ${t.kode_tiket} berhasil! Palang masuk terbuka hijau & QR diterbitkan.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePosGateOut(e) {
    e.preventDefault();
    if (!session || !kasirModalTiketId) return;
    setLoading(true);
    try {
      const tiket = overview?.tiket.find((t) => t.id_tiket === kasirModalTiketId);
      const total = tiket?.estimasi?.totalBayar || 0;
      const diterima = posMetode === 'Tunai' && posUangDiterima ? Number(posUangDiterima) : total;
      const done = await apiFetch(
        `/api/tiket/${kasirModalTiketId}/bayar`,
        {
          method: 'POST',
          body: JSON.stringify({
            metode_bayar: posMetode,
            uang_diterima: diterima,
            darurat: posDarurat,
            catatan_darurat: posCatatanDarurat,
          }),
        },
        session.token
      );
      const isDarurat = done.status_parkir === 'Darurat';
      setLastGateEvent({
        gate: 'out',
        status: 'open',
        jenis: done.jenis_kendaraan,
        plat: done.plat_nomor,
        kodeTiket: done.kode_tiket,
        label: isDarurat
          ? `MODE DARURAT BERHASIL (${done.kode_tiket}) — Palang Keluar Terbuka Hijau!`
          : `Gate-Out ${done.kode_tiket} Lunas — Palang Keluar Terbuka Hijau!`,
        at: Date.now(),
      });
      setKasirModalTiketId(null);
      setPosUangDiterima('');
      setPosDarurat(false);
      setPosCatatanDarurat('');
      onDataMutated();
      notify(
        'ok',
        isDarurat
          ? `Mode Darurat ${done.kode_tiket} berhasil! Palang gerbang keluar dibuka hijau.`
          : `Tiket ${done.kode_tiket} (${done.status_parkir}) · Total ${formatRupiah(done.total_bayar)}.`
      );
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePosGateIn(e) {
    e.preventDefault();
    if (!session || !overview) return;
    setLoading(true);
    try {
      const res = await apiFetch(
        '/api/tiket/gate-in',
        {
          method: 'POST',
          body: JSON.stringify({
            id_lokasi: overview.lokasi.id_lokasi,
            jenis_kendaraan: inKendaraan,
            plat_nomor: inKendaraan === 'Sepeda' || inSensorGagal ? null : inPlat,
            peran_pengunjung: inPeran,
            sensor_gagal: inSensorGagal,
          }),
        },
        session.token
      );
      setInPlat('');
      setInSensorGagal(false);
      setLastGateEvent({
        gate: 'in',
        status: res.tiket.peringatan_gatein ? 'warning' : 'open',
        jenis: res.tiket.jenis_kendaraan,
        plat: res.tiket.plat_nomor,
        kodeTiket: res.tiket.kode_tiket,
        label: res.tiket.peringatan_gatein
          ? `ANPR Gagal (${res.tiket.kode_tiket}) — Palang Masuk Ditahan!`
          : `Gate-In ${res.tiket.kode_tiket} Masuk — Palang Terbuka Hijau!`,
        at: Date.now(),
      });
      if (!res.tiket.peringatan_gatein) {
        setQrModalTiket(res.tiket);
      }
      onDataMutated();
      notify(
        res.tiket.peringatan_gatein ? 'err' : 'ok',
        res.tiket.peringatan_gatein
          ? `Peringatan Sensor ANPR dibuat untuk tiket ${res.tiket.kode_tiket}. Silakan verifikasi manual.`
          : `Tiket ${res.tiket.kode_tiket} berhasil diterbitkan & palang dibuka hijau.`
      );
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function applyZonaChange(zona, field, value, reason) {
    if (!session) return;
    try {
      await apiFetch(
        `/api/admin/zona/${zona.id_zona}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ [field]: Math.max(0, value), koreksi_alasan: reason || undefined }),
        },
        session.token
      );
      onDataMutated();
      notify('ok', `Slot ${zona.nama_zona} diperbarui.`);
    } catch (err) {
      notify('err', err.message);
    }
  }

  async function handleUpdateZonaInfo(zona, payload) {
    if (!session) return;
    setLoading(true);
    try {
      await apiFetch(
        `/api/admin/zona/${zona.id_zona}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
        session.token
      );
      onDataMutated();
      notify('ok', `Patokan area dekat & info ${zona.nama_zona} berhasil diperbarui.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  function requestAdjustZona(zona, field, nextVal) {
    if (!overview) return;
    const clamped = Math.max(0, nextVal);
    const prevTotalZona = overview.zona.reduce(
      (s, z) => s + z.terisi_mobil + z.terisi_motor + z.terisi_sepeda,
      0
    );
    const delta = clamped - zona[field];
    const nextTotalZona = prevTotalZona + delta;
    const activeParkedCount = (overview.tiket || []).filter((t) => t.status_parkir === 'Terparkir').length;

    if (nextTotalZona !== activeParkedCount) {
      setZoneConfirmModal({ zona, field, nextVal: clamped, nextTotalZona, activeParkedCount });
      return;
    }
    applyZonaChange(zona, field, clamped);
  }

  async function handleAddZona(e) {
    e.preventDefault();
    if (!session) return;
    setLoading(true);
    try {
      await apiFetch(
        '/api/admin/zona',
        {
          method: 'POST',
          body: JSON.stringify({
            nama_kawasan_lantai: newZonaForm.lantai,
            nama_zona: newZonaForm.nama,
            area_dekat: newZonaForm.dekat,
            arah_find_my: newZonaForm.arah,
            khusus_staff: newZonaForm.staff ? 1 : 0,
            kapasitas_mobil: 20,
            kapasitas_motor: 20,
            kapasitas_sepeda: 20,
          }),
        },
        session.token
      );
      setShowAddZona(false);
      setNewZonaForm({ lantai: '', nama: '', dekat: '', arah: '', staff: false });
      onDataMutated();
      notify('ok', 'Zona baru ditambahkan.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleReplyLaporan(idLaporan, status) {
    if (!session) return;
    setLoading(true);
    try {
      await apiFetch(
        `/api/admin/laporan/${idLaporan}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ balasan_petugas: replyMap[idLaporan] ?? undefined, status_laporan: status }),
        },
        session.token
      );
      onDataMutated();
      notify('ok', `Laporan & Layanan #${idLaporan} diperbarui.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveTarif(e) {
    e.preventDefault();
    if (!session) return;
    setLoading(true);
    try {
      await apiFetch('/api/admin/tarif', { method: 'PATCH', body: JSON.stringify(tarifForm) }, session.token);
      onDataMutated();
      notify('ok', 'Lokasi dan tarif diperbarui.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddStaff(e) {
    e.preventDefault();
    if (!session) return;
    setLoading(true);
    try {
      await apiFetch(
        '/api/admin/staff',
        {
          method: 'POST',
          body: JSON.stringify({
            username_staff: staffForm.username,
            pin_staff: staffForm.pin,
            nama_pemilik: staffForm.nama,
            jabatan_pemilik: staffForm.jabatan,
          }),
        },
        session.token
      );
      setStaffForm({ username: '', pin: '1234', nama: '', jabatan: '' });
      onDataMutated();
      notify('ok', 'Staff/Dosen ditambahkan.');
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddPengguna(e) {
    e.preventDefault();
    if (!session) return false;
    setLoading(true);
    try {
      await apiFetch(
        '/api/admin/pengguna',
        {
          method: 'POST',
          body: JSON.stringify({
            username_pengguna: memberForm.username,
            pin_pengguna: memberForm.pin,
            nama_lengkap: memberForm.nama,
            no_hp: memberForm.noHp || undefined,
            plat_nomor_kendaraan: memberForm.plat,
            uid_money: memberForm.uidMoney || undefined,
            status_akun: memberForm.status,
          }),
        },
        session.token
      );
      setMemberForm({ username: '', pin: '1234', nama: '', noHp: '', plat: '', uidMoney: '', status: 'Member Bulanan' });
      onDataMutated();
      notify('ok', 'Akun pengguna/member berhasil didaftarkan.');
      return true;
    } catch (err) {
      notify('err', err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgradePengguna(pengguna, targetStatus) {
    if (!session || !pengguna) return;
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/admin/pengguna/${pengguna.id_pengguna}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status_akun: targetStatus }),
        },
        session.token
      );
      onDataMutated();
      notify('ok', `${updated.nama_lengkap} berhasil di-upgrade ke ${updated.status_akun} (Diskon ${updated.diskon_persen}%).`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleEditPengguna(idPengguna, formPayload) {
    if (!session || !idPengguna) return false;
    setLoading(true);
    try {
      const updated = await apiFetch(
        `/api/admin/pengguna/${idPengguna}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ ...formPayload, record_transaksi: false }),
        },
        session.token
      );
      onDataMutated();
      notify('ok', `Data akun ${updated.nama_lengkap} berhasil diperbarui.`);
      return true;
    } catch (err) {
      notify('err', err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveEditHistory(e) {
    e.preventDefault();
    if (!session || !editHistTiket) return;
    setLoading(true);
    try {
      await apiFetch(
        `/api/admin/tiket/${editHistTiket.id_tiket}`,
        { method: 'PATCH', body: JSON.stringify(editHistForm) },
        session.token
      );
      setEditHistTiket(null);
      onDataMutated();
      notify('ok', `Riwayat tiket ${editHistTiket.kode_tiket} diperbarui.`);
    } catch (err) {
      notify('err', err.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadCsvFile(filename, lines, summaryMsg) {
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    notify('ok', summaryMsg);
  }

  function handleDownloadCsv(mode, riwayatRows, logRows) {
    const slug = overview?.lokasi?.username_admin || 'lokasi';
    const esc = (v) => `"${String(v ?? '-').replace(/"/g, '""')}"`;

    const riwayatHeaders = [
      'No',
      'Kode Tiket',
      'ID Pengguna',
      'Nama Pengunjung',
      'Kendaraan',
      'Plat Nomor',
      'Zona Parkir',
      'Kategori',
      'Waktu Masuk',
      'Waktu Keluar',
      'Durasi (Jam)',
      'Tipe Keluar',
      'Metode Bayar',
      'Total Bayar (Rp)',
      'Status',
    ];
    const riwayatLines = [
      riwayatHeaders.join(','),
      ...riwayatRows.map((r, i) =>
        [
          i + 1,
          r.kode_tiket,
          r.identitas_pengguna || '-',
          r.nama_pengguna || '-',
          r.jenis_kendaraan,
          r.plat_nomor || '-',
          r.nama_zona || '-',
          r.kategori_pengunjung || r.peran_pengunjung,
          formatWaktu(r.waktu_masuk_gatein),
          r.waktu_keluar_gateout ? formatWaktu(r.waktu_keluar_gateout) : '-',
          r.estimasi?.durasiJam || 1,
          r.tipe_keluar || 'Normal',
          r.metode_bayar,
          r.total_bayar,
          r.status_parkir,
        ]
          .map(esc)
          .join(',')
      ),
    ];

    const logHeaders = ['No', 'Waktu', 'Kategori', 'Kode Tiket', 'ID Terkait', 'Tipe Keluar', 'Keterangan Aktivitas'];
    const logLines = [
      logHeaders.join(','),
      ...logRows.map((l, i) =>
        [
          i + 1,
          formatWaktu(l.waktu_log),
          l.kategori_log,
          l.kode_tiket || '-',
          l.identitas_pengguna || '-',
          l.tipe_keluar || '-',
          l.pesan_log,
        ]
          .map(esc)
          .join(',')
      ),
    ];

    if (mode === 'riwayat') {
      downloadCsvFile(`riwayat-parkiraja-${slug}.csv`, riwayatLines, `Berhasil mengunduh ${riwayatRows.length} baris Riwayat Transaksi (.csv).`);
      return;
    }
    if (mode === 'log') {
      downloadCsvFile(`log-parkiraja-${slug}.csv`, logLines, `Berhasil mengunduh ${logRows.length} baris Log Aktivitas (.csv).`);
      return;
    }

    const combined = [
      esc('=== BAGIAN 1: RIWAYAT TRANSAKSI SELESAI ==='),
      ...riwayatLines,
      '',
      esc('=== BAGIAN 2: LOG AKTIVITAS LOKASI ==='),
      ...logLines,
    ];
    downloadCsvFile(
      `laporan-lengkap-parkiraja-${slug}.csv`,
      combined,
      `Berhasil mengunduh ${riwayatRows.length} Riwayat + ${logRows.length} Log Aktivitas (.csv).`
    );
  }

  async function handleClearLog() {
    if (!session) return;
    await apiFetch('/api/admin/log', { method: 'DELETE' }, session.token);
    onDataMutated();
    notify('ok', 'Semua log lokasi dihapus.');
  }

  async function handleResetDemo() {
    if (!session) return;
    const res = await apiFetch('/api/admin/reset-demo', { method: 'POST' }, session.token);
    if (res.token && res.adminLokasi) {
      onSessionChange({ role: 'admin', token: res.token, adminLokasi: res.adminLokasi });
    }
    onDataMutated();
    notify('ok', 'Database dikembalikan ke kondisi pagi bersih & histori kemarin.');
  }

  const pageBg = darkAdmin ? 'bg-[#0F1821] text-[#F7F5F0]' : 'bg-[#F7F5F0] text-[#263746]';
  const cardBg = darkAdmin ? 'bg-[#17222D] border-white/10 text-[#F7F5F0]' : 'bg-white border-[#263746]/10 text-[#263746]';
  const subCardBg = darkAdmin ? 'bg-[#0F1821] border-white/10 text-[#F7F5F0]' : 'bg-[#F7F5F0] border-[#263746]/10 text-[#263746]';
  const inputBg = darkAdmin ? 'bg-[#0F1821] border-white/15 text-[#F7F5F0] placeholder:text-[#94A3B8]' : 'bg-[#F7F5F0] border-[#263746]/15 text-[#263746]';
  const mutedText = darkAdmin ? 'text-[#94A3B8]' : 'text-[#617181]';

  if (!isAdmin) {
    return (
      <AdminLoginView
        pageBg={pageBg}
        cardBg={cardBg}
        inputBg={inputBg}
        mutedText={mutedText}
        darkAdmin={darkAdmin}
        onToggleDark={() => setDarkAdmin(!darkAdmin)}
        pesan={pesan}
        adminUser={adminUser}
        adminPin={adminPin}
        onAdminUserChange={setAdminUser}
        onAdminPinChange={setAdminPin}
        loading={loading}
        onLogin={handleAdminLogin}
      />
    );
  }

  const allTicketsRaw = overview?.tiket || [];
  const tiketAktifAll = allTicketsRaw.filter((t) => t.status_parkir !== 'Lunas' && t.status_parkir !== 'Darurat');
  const tiketAktifFiltered = tiketAktifAll.filter((t) => tiketFilter === 'Semua' || t.jenis_kendaraan === tiketFilter);

  const antreMasukCount = tiketAktifAll.filter((t) => t.status_parkir === 'Antre Masuk' || t.status_parkir === 'Menunggu Verifikasi Pos').length;
  const terparkirCount = tiketAktifAll.filter((t) => t.status_parkir === 'Terparkir').length;
  const antreKeluarCount = tiketAktifAll.filter((t) => t.status_parkir === 'Antre Keluar').length;
  const gateInWarnings = tiketAktifAll.filter((t) => Boolean(t.peringatan_gatein) || t.status_parkir === 'Menunggu Verifikasi Pos');
  const posScanPending = tiketAktifAll.filter((t) => Number(t.sudah_scan_pos) === 2);

  const lunasAll = allTicketsRaw.filter((t) => t.status_parkir === 'Lunas' || t.status_parkir === 'Darurat');
  const omzetFilteredList = lunasAll.filter((t) => omzetFilter === 'Semua' || t.jenis_kendaraan === omzetFilter);
  const totalOmzetFiltered = omzetFilteredList.reduce((s, t) => s + t.total_bayar, 0);

  const kapMbl = overview?.zona.reduce((s, z) => s + z.kapasitas_mobil, 0) || 0;
  const terisiMbl = overview?.zona.reduce((s, z) => s + z.terisi_mobil, 0) || 0;
  const sisaMbl = Math.max(0, kapMbl - terisiMbl);

  const kapMtr = overview?.zona.reduce((s, z) => s + z.kapasitas_motor, 0) || 0;
  const terisiMtr = overview?.zona.reduce((s, z) => s + z.terisi_motor, 0) || 0;
  const sisaMtr = Math.max(0, kapMtr - terisiMtr);

  const kapSpd = overview?.zona.reduce((s, z) => s + z.kapasitas_sepeda, 0) || 0;
  const terisiSpd = overview?.zona.reduce((s, z) => s + z.terisi_sepeda, 0) || 0;
  const sisaSpd = Math.max(0, kapSpd - terisiSpd);

  const totalKap = kapMbl + kapMtr + kapSpd;
  const totalSisa = sisaMbl + sisaMtr + sisaSpd;

  const laporanMenunggu = overview?.laporan.filter((l) => l.status_laporan === 'Menunggu').length || 0;
  const kasirTiket = overview?.tiket.find((t) => t.id_tiket === kasirModalTiketId);
  const groupedFloors = Array.from(new Set(overview?.zona.map((z) => z.nama_kawasan_lantai) || []));

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const historyRows = lunasAll.filter((t) => {
    const vMatch = histVehicleFilter === 'Semua' || t.jenis_kendaraan === histVehicleFilter;
    const tier = t.kategori_pengunjung || t.peran_pengunjung || 'Umum';
    const tMatch = histTierFilter === 'Semua' || tier === histTierFilter;
    const tipeKeluar = t.tipe_keluar || 'Normal';
    const tipeMatch = histTipeKeluarFilter === 'Semua' || tipeKeluar === histTipeKeluarFilter;
    const refTime = new Date(t.waktu_keluar_gateout || t.waktu_masuk_gatein).getTime();
    const isToday = refTime >= startOfToday.getTime();
    const timeMatch =
      histTimeFilter === 'Semua' ||
      (histTimeFilter === 'Hari Ini' && isToday) ||
      (histTimeFilter === 'Kemarin' && !isToday);
    return vMatch && tMatch && tipeMatch && timeMatch;
  });

  const filteredLogRows = (overview?.log || []).filter((l) => {
    const msgLower = String(l.pesan_log || '').toLowerCase();
    const catLower = String(l.kategori_log || '').toLowerCase();
    const matchedCode = String(l.pesan_log || '').match(/#PA-\d+/);
    const linkedTicket = matchedCode ? allTicketsRaw.find((t) => t.kode_tiket === matchedCode[0]) : null;

    const vMatch =
      logVehicleFilter === 'Semua' ||
      msgLower.includes(logVehicleFilter.toLowerCase()) ||
      linkedTicket?.jenis_kendaraan === logVehicleFilter;

    const tierVal = linkedTicket?.kategori_pengunjung || linkedTicket?.peran_pengunjung || '';
    const tMatch =
      logTierFilter === 'Semua' ||
      tierVal === logTierFilter ||
      msgLower.includes(logTierFilter.toLowerCase()) ||
      catLower.includes(logTierFilter.toLowerCase()) ||
      (logTierFilter === 'Umum' && !msgLower.includes('member') && !msgLower.includes('staff') && !tierVal);

    const tipeMatch =
      logTipeFilter === 'Semua' ||
      msgLower.includes(`(${logTipeFilter.toLowerCase()})`) ||
      linkedTicket?.tipe_keluar === logTipeFilter ||
      (logTipeFilter === 'Darurat' && catLower === 'darurat');

    const refTime = new Date(l.waktu_log).getTime();
    const isToday = refTime >= startOfToday.getTime();
    const timeMatch =
      logTimeFilter === 'Semua' ||
      (logTimeFilter === 'Hari Ini' && isToday) ||
      (logTimeFilter === 'Kemarin' && !isToday);

    return vMatch && tMatch && tipeMatch && timeMatch;
  });

  const selectedZonaObj = overview?.zona.find((z) => z.id_zona === selectedZonaId) || null;
  const cctvVehicles = cctvFilter === 'Semua' ? ['Mobil', 'Motor', 'Sepeda'] : [cctvFilter];

  return (
    <div className={`min-h-[calc(100vh-64px)] flex transition-colors ${pageBg}`}>
      {/* Sidebar Navigasi Admin */}
      <aside className={`${compactSplit ? 'w-52' : 'w-64'} bg-[#263746] text-[#F7F5F0] flex flex-col justify-between shrink-0`}>
        <div className="p-4 space-y-5">
          <div className="pb-3 border-b border-white/10 space-y-2">
            <ParkirAjaLogo size="sm" darkText={false} />
            <div>
              <div className="text-[10px] tracking-wider text-white/60 uppercase">Terminal Pos Petugas</div>
              <div className="font-display text-sm font-bold text-white leading-snug">
                {overview?.lokasi.nama_lokasi}
              </div>
            </div>
          </div>

          <nav className="space-y-1 text-xs">
            {[
              { id: 'ringkasan', label: 'Dashboard & Pos Out', icon: LayoutDashboard, badge: posScanPending.length, badgeWarn: posScanPending.length > 0 },
              { id: 'gatein', label: 'Pos Gate-In & ANPR', icon: ScanLine, badge: gateInWarnings.length, badgeWarn: true },
              { id: 'tiket', label: `Tiket & Pos Kasir (${tiketAktifAll.length})`, icon: Ticket, badge: posScanPending.length },
              { id: 'zona', label: `Denah & Zona (${overview?.zona.length || 0})`, icon: MapPinned },
              { id: 'cctv', label: 'Monitor CCTV', icon: Camera },
              { id: 'laporan', label: 'Laporan & Layanan', icon: MessageSquare, badge: laporanMenunggu },
              { id: 'member', label: 'Staff & Member', icon: Users },
              { id: 'pengaturan', label: 'Lokasi & Tarif', icon: Settings },
              { id: 'log', label: `Riwayat & Log (${lunasAll.length})`, icon: Activity },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full h-10 px-3 rounded-xl flex items-center justify-between gap-2 font-medium transition-colors ${
                    active ? 'bg-[#2F8F68] text-white font-semibold' : 'text-white/75 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold shrink-0 ${
                        item.badgeWarn ? 'bg-amber-400 text-black' : 'bg-[#D9A928] text-[#263746]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 border-t border-white/10 space-y-1.5">
          <button
            type="button"
            onClick={() => onDataMutated()}
            className="w-full h-9 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Segarkan Data</span>
          </button>
          <button
            type="button"
            onClick={handleAdminLogout}
            className="w-full h-9 px-3 rounded-xl text-xs text-white/70 hover:bg-white/10 flex items-center justify-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      {/* Konten Utama Admin */}
      <main className="flex-1 p-5 lg:p-6 overflow-y-auto space-y-5 min-w-0">
        <div className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSection('gatein')}
              className="h-9 px-3.5 rounded-xl bg-[#2F8F68] hover:bg-[#277857] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pos Gate-In ({antreMasukCount})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (tiketAktifAll[0]) {
                  setPosDarurat(false);
                  setKasirModalTiketId(tiketAktifAll[0].id_tiket);
                } else {
                  notify('err', 'Tidak ada tiket aktif untuk diproses kasir.');
                }
              }}
              className="h-9 px-3.5 rounded-xl bg-[#263746] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pos Kasir Keluar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (tiketAktifAll[0]) {
                  setPosDarurat(true);
                  setKasirModalTiketId(tiketAktifAll[0].id_tiket);
                } else {
                  notify('err', 'Tidak ada tiket aktif.');
                }
              }}
              className="h-9 px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Mode Darurat / Karcis Hilang</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDarkAdmin(!darkAdmin)}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subCardBg}`}
          >
            {darkAdmin ? <Sun className="w-4 h-4 text-[#D9A928]" /> : <Moon className="w-4 h-4" />}
            <span>{darkAdmin ? 'Mode Terang' : 'Mode Gelap'}</span>
          </button>
        </div>

        {/* Floating Toast Notification di atas semua panel & modal */}
        {pesan && (
          <div className="fixed top-20 right-6 z-[70] max-w-md pointer-events-auto">
            <div
              className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 border shadow-2xl ${
                pesan.type === 'ok'
                  ? 'bg-[#DCEFE5] text-[#263746] border-[#2F8F68]'
                  : 'bg-red-50 text-red-800 border-red-400'
              }`}
            >
              <div className="flex items-center gap-2">
                {pesan.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2F8F68] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{pesan.text}</span>
              </div>
              <button type="button" onClick={() => setPesan(null)} className="opacity-70 hover:opacity-100">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Notifikasi Besar Live Aktivitas / Log Masuk Terbaru */}
        {liveActivityBanner && (
          <div className={`rounded-2xl border-2 border-[#2F8F68] p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg ${darkAdmin ? 'bg-[#17222D]' : 'bg-[#DCEFE5]'}`}>
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#2F8F68] text-white flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2 py-0.5 rounded bg-[#2F8F68] text-white font-mono">
                    AKTIVITAS BARU · {liveActivityBanner.kategori_log}
                  </span>
                  {liveActivityBanner.identitas_pengguna && (
                    <span className="px-2 py-0.5 rounded bg-[#D9A928] text-[#263746] font-mono">
                      ID: {liveActivityBanner.identitas_pengguna}
                      {liveActivityBanner.nama_pengguna && !String(liveActivityBanner.nama_pengguna).includes(String(liveActivityBanner.identitas_pengguna))
                        ? ` · ${liveActivityBanner.nama_pengguna}`
                        : ''}
                    </span>
                  )}
                  <span className={`font-mono ${mutedText}`}>{formatWaktu(liveActivityBanner.waktu_log)}</span>
                </div>
                <div className="text-sm font-bold mt-1">{liveActivityBanner.pesan_log}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const cat = String(liveActivityBanner.kategori_log || '').toUpperCase();
                  if (cat.includes('GATE-IN')) setSection('gatein');
                  else if (cat.includes('POS')) setSection('tiket');
                  else if (cat.includes('LAPORAN')) setSection('laporan');
                  else setSection('log');
                  setLiveActivityBanner(null);
                }}
                className="h-9 px-3.5 rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
              >
                Lihat Detail →
              </button>
              <button
                type="button"
                onClick={() => setLiveActivityBanner(null)}
                className={`h-9 px-3 rounded-xl border text-xs font-semibold ${subCardBg}`}
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* Konfirmasi Visual Gerbang Hijau / Darurat */}
        {lastGateEvent && (
          <div className="relative max-w-3xl">
            <GateBarrierVisual
              status={lastGateEvent.status}
              title={lastGateEvent.label}
              subtitle={`${lastGateEvent.gate === 'in' ? 'Gerbang Masuk' : 'Gerbang Keluar'} · ${lastGateEvent.jenis || 'Kendaraan'} (${lastGateEvent.plat || 'Tanpa Plat'})`}
              kodeTiket={lastGateEvent.kodeTiket}
            />
            <button
              type="button"
              onClick={() => setLastGateEvent(null)}
              aria-label="Tutup banner gerbang"
              className="absolute top-2 right-2 p-1 rounded-lg bg-black/20 hover:bg-black/30 text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Notifikasi Wajib Verifikasi Gate-In (ANPR Gagal) — proporsional tidak memenuhi lebar layar */}
        {gateInWarnings.length > 0 && section !== 'gatein' && (
          <div className="max-w-3xl rounded-2xl border-2 border-red-500/60 bg-red-500/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-red-500 font-bold min-w-0">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                PERINGATAN POS GATE-IN: {gateInWarnings.length} kendaraan gagal terbaca sensor ANPR (Menunggu Verifikasi Pos).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSection('gatein')}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shrink-0"
            >
              Verifikasi Sekarang →
            </button>
          </div>
        )}

        {/* Notifikasi Wajib Konfirmasi Scan Pos Gate-Out dari HP Pengguna */}
        {posScanPending.length > 0 && (
          <div className="rounded-2xl border-2 border-amber-500/70 bg-amber-500/15 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-300 font-bold">
              <ScanLine className="w-5 h-5 shrink-0" />
              <span>
                KONFIRMASI POS GATE-OUT: {posScanPending.length} pengunjung ({posScanPending.map((p) => `${p.kode_tiket} [${p.identitas_pengguna}]`).join(', ')}) baru saja Scan QR / Tap Kartu di Pos Keluar dan menunggu persetujuan petugas!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPosVerifyModalTiket(posScanPending[0])}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#263746] font-bold text-xs shrink-0"
            >
              Konfirmasi Scan Pos →
            </button>
          </div>
        )}

        {section === 'ringkasan' && (
          <AdminDashboardTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            overview={overview}
            totalSisa={totalSisa}
            totalKap={totalKap}
            sisaMbl={sisaMbl}
            kapMbl={kapMbl}
            sisaMtr={sisaMtr}
            kapMtr={kapMtr}
            sisaSpd={sisaSpd}
            kapSpd={kapSpd}
            antreMasukCount={antreMasukCount}
            terparkirCount={terparkirCount}
            antreKeluarCount={antreKeluarCount}
            totalOmzetFiltered={totalOmzetFiltered}
            omzetFilteredList={omzetFilteredList}
            omzetFilter={omzetFilter}
            onOmzetFilterChange={setOmzetFilter}
            gateInWarnings={gateInWarnings}
            tiketAktifAll={tiketAktifAll}
            cctvPosMode={cctvPosMode}
            onCctvPosModeChange={setCctvPosMode}
            cctvPosKeluarCam={cctvPosKeluarCam}
            onCctvPosKeluarCamChange={setCctvPosKeluarCam}
            lastGateEvent={lastGateEvent}
            onNavigateSection={setSection}
            onOpenQrModal={setQrModalTiket}
            onOpenPosVerifyModal={setPosVerifyModalTiket}
            onOpenKasirModal={(id) => {
              setPosDarurat(false);
              setKasirModalTiketId(id);
            }}
          />
        )}

        {section === 'gatein' && (
          <AdminGateInTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            loading={loading}
            inKendaraan={inKendaraan}
            onInKendaraanChange={setInKendaraan}
            inPlat={inPlat}
            onInPlatChange={setInPlat}
            inPeran={inPeran}
            onInPeranChange={setInPeran}
            inSensorGagal={inSensorGagal}
            onInSensorGagalChange={setInSensorGagal}
            onSubmitGateIn={handlePosGateIn}
            gateInWarnings={gateInWarnings}
            verifPlatMap={verifPlatMap}
            onVerifPlatChange={(id, val) => setVerifPlatMap((p) => ({ ...p, [id]: val }))}
            onVerifikasiGateIn={handleVerifikasiGateIn}
            tiketAktifAll={tiketAktifAll}
            antreMasukCount={antreMasukCount}
            onOpenQrModal={setQrModalTiket}
          />
        )}

        {section === 'tiket' && (
          <AdminTiketKasirTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            mutedText={mutedText}
            tiketAktifFiltered={tiketAktifFiltered}
            tiketFilter={tiketFilter}
            onTiketFilterChange={setTiketFilter}
            onOpenQrModal={setQrModalTiket}
            onOpenPosVerifyModal={setPosVerifyModalTiket}
            onSimulasiJam={handleSimulasiJam}
            onOpenKasirModal={(id) => {
              setPosDarurat(false);
              setKasirModalTiketId(id);
            }}
          />
        )}

        {section === 'zona' && (
          <AdminDenahZonaTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            darkAdmin={darkAdmin}
            overview={overview}
            tiketAktifAll={tiketAktifAll}
            groupedFloors={groupedFloors}
            selectedFloorAdmin={selectedFloorAdmin}
            onSelectFloorAdmin={setSelectedFloorAdmin}
            zonaVehicleFilter={zonaVehicleFilter}
            onZonaVehicleFilterChange={setZonaVehicleFilter}
            selectedZonaId={selectedZonaId}
            onSelectZonaId={setSelectedZonaId}
            selectedZonaObj={selectedZonaObj}
            showAddZona={showAddZona}
            onToggleAddZona={() => setShowAddZona(!showAddZona)}
            newZonaForm={newZonaForm}
            onNewZonaFormChange={setNewZonaForm}
            onAddZona={handleAddZona}
            onRequestAdjustZona={requestAdjustZona}
            onUpdateZonaInfo={handleUpdateZonaInfo}
            onNavigateSection={setSection}
            loading={loading}
          />
        )}

        {section === 'cctv' && (
          <AdminCctvTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            cctvFilter={cctvFilter}
            onCctvFilterChange={setCctvFilter}
            cctvVehicles={cctvVehicles}
            tiketAktifAll={tiketAktifAll}
            zonaList={overview?.zona || []}
            lastGateEvent={lastGateEvent}
          />
        )}

        {section === 'laporan' && (
          <AdminLaporanTab
            cardBg={cardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            laporanList={overview?.laporan || []}
            replyMap={replyMap}
            onReplyChange={(id, val) => setReplyMap((p) => ({ ...p, [id]: val }))}
            onReplyLaporan={handleReplyLaporan}
          />
        )}

        {section === 'member' && (
          <AdminStaffMemberTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            overview={overview}
            loading={loading}
            staffForm={staffForm}
            onStaffFormChange={setStaffForm}
            onAddStaff={handleAddStaff}
            memberForm={memberForm}
            onMemberFormChange={setMemberForm}
            onAddPengguna={handleAddPengguna}
            onUpgradePengguna={handleUpgradePengguna}
            onEditPengguna={handleEditPengguna}
          />
        )}

        {section === 'pengaturan' && (
          <AdminPengaturanTab
            cardBg={cardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            tarifForm={tarifForm}
            onTarifFormChange={setTarifForm}
            loading={loading}
            onSaveTarif={handleSaveTarif}
          />
        )}

        {section === 'log' && (
          <AdminRiwayatLogTab
            cardBg={cardBg}
            subCardBg={subCardBg}
            inputBg={inputBg}
            mutedText={mutedText}
            historyRows={historyRows}
            filteredLogRows={filteredLogRows}
            histVehicleFilter={histVehicleFilter}
            onHistVehicleFilterChange={setHistVehicleFilter}
            histTierFilter={histTierFilter}
            onHistTierFilterChange={setHistTierFilter}
            histTimeFilter={histTimeFilter}
            onHistTimeFilterChange={setHistTimeFilter}
            histTipeKeluarFilter={histTipeKeluarFilter}
            onHistTipeKeluarFilterChange={setHistTipeKeluarFilter}
            logVehicleFilter={logVehicleFilter}
            onLogVehicleFilterChange={setLogVehicleFilter}
            logTierFilter={logTierFilter}
            onLogTierFilterChange={setLogTierFilter}
            logTimeFilter={logTimeFilter}
            onLogTimeFilterChange={setLogTimeFilter}
            logTipeFilter={logTipeFilter}
            onLogTipeFilterChange={setLogTipeFilter}
            onDownloadCsv={handleDownloadCsv}
            onOpenEditHist={(r) => {
              setEditHistTiket(r);
              setEditHistForm({
                plat_nomor: r.plat_nomor || '',
                jenis_kendaraan: r.jenis_kendaraan,
                kategori_pengunjung: r.kategori_pengunjung || r.peran_pengunjung || 'Umum',
                metode_bayar: r.metode_bayar,
                total_bayar: r.total_bayar,
              });
            }}
            onClearLog={handleClearLog}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      <AdminModals
        cardBg={cardBg}
        subCardBg={subCardBg}
        inputBg={inputBg}
        mutedText={mutedText}
        overview={overview}
        loading={loading}
        kasirTiket={kasirTiket}
        posDarurat={posDarurat}
        posMetode={posMetode}
        onPosMetodeChange={setPosMetode}
        posUangDiterima={posUangDiterima}
        onPosUangDiterimaChange={setPosUangDiterima}
        posCatatanDarurat={posCatatanDarurat}
        onPosCatatanDaruratChange={setPosCatatanDarurat}
        onCloseKasir={() => setKasirModalTiketId(null)}
        onSimulasiJam={handleSimulasiJam}
        onSubmitPosGateOut={handlePosGateOut}
        posVerifyModalTiket={posVerifyModalTiket}
        onClosePosVerify={() => setPosVerifyModalTiket(null)}
        onVerifikasiPos={handleVerifikasiPos}
        zoneConfirmModal={zoneConfirmModal}
        onCloseZoneConfirm={() => setZoneConfirmModal(null)}
        onConfirmZoneChange={() => {
          const { zona, field, nextVal } = zoneConfirmModal;
          setZoneConfirmModal(null);
          applyZonaChange(zona, field, nextVal, 'Konfirmasi penataan/penyesuaian manual');
        }}
        editHistTiket={editHistTiket}
        editHistForm={editHistForm}
        onEditHistFormChange={setEditHistForm}
        onCloseEditHist={() => setEditHistTiket(null)}
        onSaveEditHistory={handleSaveEditHistory}
        qrModalTiket={qrModalTiket}
        onCloseQrModal={() => setQrModalTiket(null)}
      />
    </div>
  );
}
