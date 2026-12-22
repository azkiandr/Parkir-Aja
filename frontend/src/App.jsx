import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Columns2,
  Copy,
  Globe,
  Link2,
  Monitor,
  Radio,
  Smartphone,
} from "lucide-react";
import { apiFetch, readPublicLink } from "./api.js";
import { DraggableRemotePanel } from "./components/user/DraggableRemotePanel.jsx";
import { DemoRoleSwitcher } from "./components/DemoRoleSwitcher.jsx";
import { DesktopAdminMode } from "./components/DesktopAdminMode.jsx";
import { MobileUserMode } from "./components/MobileUserMode.jsx";
import { LandingPage } from "./components/landing/LandingPage.jsx";
import { Footer } from "./components/layout/Footer.jsx";
import { Header } from "./components/layout/Header.jsx";
import { DemoRemoteControl } from "./components/user/DemoRemoteControl.jsx";
import { TicketQrSvg } from "./components/VisualWidgets.jsx";
import { createSessionBus, getSessionIdFromLocation } from "./sessionSync.js";

function readRouteState(loc = window.location) {
  const params = new URLSearchParams(loc.search || "");
  const path = (loc.pathname || "/").replace(/\/+$/, "") || "/";
  const qr = readPublicLink();
  const remote = params.get("remote") === "1";
  const sessionId = getSessionIdFromLocation(loc);
  return { path, params, qr, remote, sessionId };
}
function modeFromPath(path) {
  if (path === "/" || path === "/app") return "pengguna";
  if (path === "/admin") return "admin";
  if (path === "/split") return "split";
  if (path === "/remote") return "remote";
  if (path === "/landing") return "landing";
  return "pengguna";
}
function pathFromMode(mode) {
  if (mode === "pengguna") return "/";
  if (mode === "admin") return "/admin";
  if (mode === "split") return "/split";
  if (mode === "remote") return "/remote";
  return "/landing";
}
export default function App() {
  const [route, setRoute] = useState(() => readRouteState());
  const [userSession, setUserSessionState] = useState(() => {
    try {
      const raw = localStorage.getItem("parkiraja_user_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [adminSession, setAdminSession] = useState(null);
  const [lokasiList, setLokasiList] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [launchRequest, setLaunchRequest] = useState(null);
  const [demoRole, setDemoRole] = useState(null);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoNotice, setDemoNotice] = useState("");
  const [showDemoRemote, setShowDemoRemote] = useState(false);
  const [copyNotice, setCopyNotice] = useState("");
  const busRef = useRef(null);
  const mode = modeFromPath(route.path);
  const isQrLink = Boolean(route.qr?.code);

  const isAppClean = mode === "pengguna";
  const showRemoteTrigger = isAppClean && route.remote && !isQrLink;
  const sessionId = route.sessionId;

  const appShareUrl = useMemo(() => {
    const u = new URL(window.location.origin + '/app');
    u.searchParams.set('session', sessionId);
    return u.toString();
  }, [sessionId]);

  const remoteShareUrl = useMemo(() => {
    const u = new URL(window.location.origin + '/remote');
    u.searchParams.set('session', sessionId);
    return u.toString();
  }, [sessionId]);

  function setUserSession(next) {
    setUserSessionState(next);
    try {
      if (next) localStorage.setItem('parkiraja_user_session', JSON.stringify(next));
      else localStorage.removeItem('parkiraja_user_session');
    } catch {
      // ignore storage errors
    }
  }

  function triggerRefresh() {
    setRefreshTrigger((n) => n + 1);
  }

  function navigate(to, { replace = false, preserveQuery = true } = {}) {
    const url = new URL(window.location.href);
    let nextPath = to;
    let nextParams = new URLSearchParams(preserveQuery ? url.search : '');
    if (typeof to === 'string' && to.startsWith('/')) {
      const parsed = new URL(to, window.location.origin);
      nextPath = parsed.pathname;
      if (!preserveQuery) nextParams = new URLSearchParams(parsed.search);
      else {
        parsed.searchParams.forEach((v, k) => nextParams.set(k, v));
      }
    } else {
      nextPath = pathFromMode(to);
    }
    if (!nextParams.get('session')) nextParams.set('session', sessionId);
    if (nextPath !== '/app') nextParams.delete('remote');
    const nextUrl = `${nextPath}${nextParams.toString() ? `?${nextParams.toString()}` : ''}`;
    if (replace) window.history.replaceState({}, '', nextUrl);
    else window.history.pushState({}, '', nextUrl);
    setRoute(readRouteState(window.location));
  }

  useEffect(() => {
    function onPop() { setRoute(readRouteState(window.location)); }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const bus = createSessionBus(sessionId);
    busRef.current = bus;
    const unsub = bus.subscribe((cmd) => {
      if (!cmd?.action) return;
      if (cmd.target === 'admin') {
        dispatchAdminAction(cmd.action, cmd.payload || null, { publish: false });
      } else {
        dispatchUserAction(cmd.action, cmd.payload || null, { publish: false });
      }
    });
    return () => {
      unsub();
      bus.close();
      if (busRef.current === bus) busRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useEffect(() => {
    const current = readRouteState(window.location);
    if (current.qr?.code) {
      const url = new URL(window.location.href);
      url.pathname = '/app';
      url.searchParams.delete('remote');
      if (!url.searchParams.get('session')) url.searchParams.set('session', sessionId);
      window.history.replaceState({}, '', `${url.pathname}?${url.searchParams.toString()}`);
      setRoute(readRouteState(window.location));
      return;
    }
    if (!new URLSearchParams(window.location.search).get('session')) {
      const url = new URL(window.location.href);
      url.searchParams.set('session', sessionId);
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      setRoute(readRouteState(window.location));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function changeMode(next) {
    setLaunchRequest(null);
    setShowDemoRemote(false);
    navigate(next);
  }

  useEffect(() => {
    apiFetch('/api/lokasi').then(setLokasiList).catch(() => {});
  }, [refreshTrigger]);

  function dispatchUserAction(action, payload = null, { publish = true } = {}) {
    setLaunchRequest({ action, payload, target: 'user', ts: Date.now() });
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    if (p !== '/app' && p !== '/remote' && p !== '/split') {
      navigate('/app');
    }
    if (publish) {
      busRef.current?.publish({ target: 'user', action, payload: payload || null }).catch(() => {});
    }
  }

  async function dispatchAdminAction(action, payload = null, { publish = true } = {}) {
    let nextAdmin = adminSession;
    if (!nextAdmin) {
      try {
        nextAdmin = await apiFetch('/api/auth/login-admin', {
          method: 'POST',
          body: JSON.stringify({ username: 'pvj', pin: '1111' }),
        });
        setAdminSession(nextAdmin);
      } catch (err) {
        showDemoNotice(`Gagal menyiapkan Admin Pos untuk Remote Demo: ${err.message}`);
        return;
      }
    }
    setLaunchRequest({ action, payload, target: 'admin', ts: Date.now() });
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    if (p !== '/admin' && p !== '/split' && p !== '/remote') {
      navigate('/admin');
    }
    if (publish) {
      busRef.current?.publish({ target: 'admin', action, payload: payload || null }).catch(() => {});
    }
  }

  function handleLaunchUserFlow(action, payload = null) {
    dispatchUserAction(action, payload, { publish: true });
  }

  async function handleLaunchAdminFlow(action, payload = null) {
    await dispatchAdminAction(action, payload, { publish: true });
  }

  useEffect(() => {
    const link = route.qr;
    if (!link?.code) return;
    if (link.kind === 'id') {
      dispatchUserAction('id_card_open', { id: link.code }, { publish: false });
    } else {
      dispatchUserAction('qr_login', { kode_tiket: link.code }, { publish: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.qr?.code, route.qr?.kind]);

  function handleUserSessionSuccess(sessionRes, targetTab = 'karcis') {
    setUserSession(sessionRes);
    dispatchUserAction('session_opened', { targetTab }, { publish: false });
  }

  function handleAdminSessionSuccess(adminRes) {
    setAdminSession(adminRes);
    navigate('/admin');
  }

  function showDemoNotice(text) {
    setDemoNotice(text);
    window.setTimeout(() => {
      setDemoNotice((current) => (current === text ? '' : current));
    }, 6000);
  }

  async function handleDemoRole(role) {
    if (demoBusy) return;
    showDemoNotice('');
    const idLokasi = lokasiList[0]?.id_lokasi || 1;
    const kendaraan = 'Mobil';
    if (role === 'guest') {
      setUserSession(null);
      setAdminSession(null);
      setDemoRole('guest');
      dispatchUserAction('guest', { id_lokasi: idLokasi, jenis_kendaraan: kendaraan }, { publish: true });
      showDemoNotice('Guest aktif: boleh parkir tanpa akun.');
      return;
    }
    if (role === 'emoney') {
      setUserSession(null);
      setAdminSession(null);
      setDemoRole('emoney');
      dispatchUserAction('gatein_emoney', { uid_money: 'FLAZZ-8801', id_lokasi: idLokasi, jenis_kendaraan: kendaraan }, { publish: true });
      showDemoNotice('Kartu FLAZZ-8801 siap: gunakan Remote Demo untuk simulasi Gate-In.');
      return;
    }
    const roleConfig = {
      member: { endpoint: '/api/auth/login-pengguna', body: { username: 'member_pvj', pin: '1234' }, label: 'Member', targetTab: 'karcis' },
      staff: { endpoint: '/api/auth/login-staff', body: { username: 'staffpvj01', pin: '1234' }, label: 'Staff', targetTab: 'karcis' },
      tamu: { endpoint: '/api/auth/login-tiket', body: { id_sementara: 'demo2', pin_sementara: '1234' }, label: 'Tamu Aktif', targetTab: 'karcis' },
      admin: { endpoint: '/api/auth/login-admin', body: { username: 'pvj', pin: '1111' }, label: 'Admin Pos' },
    };
    const config = roleConfig[role];
    if (!config) return;
    setDemoBusy(true);
    try {
      const res = await apiFetch(config.endpoint, { method: 'POST', body: JSON.stringify(config.body) });
      if (role === 'admin') {
        setUserSession(null);
        setAdminSession(res);
        setDemoRole(role);
        navigate('/admin');
      } else {
        setAdminSession(null);
        setUserSession(res);
        setDemoRole(role);
        dispatchUserAction('session_opened', { targetTab: config.targetTab }, { publish: true });
      }
      showDemoNotice(`${config.label} aktif. Siap lanjut alur demo.`);
    } catch (err) {
      showDemoNotice(`Gagal masuk sebagai ${config.label}: ${err.message}`);
    } finally {
      setDemoBusy(false);
    }
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyNotice(`${label} disalin.`);
    } catch {
      setCopyNotice(`Gagal menyalin ${label.toLowerCase()}.`);
    }
    window.setTimeout(() => setCopyNotice(''), 2500);
  }

  const showGlobalDemoBar = !isAppClean && mode !== 'landing' && mode !== 'remote';


  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#263746] flex flex-col">
      <Header mode={mode === 'remote' ? 'landing' : mode} onChangeMode={changeMode} />
      {showGlobalDemoBar && (
        <div className="bg-[#F7F5F0] border-b border-[#263746]/14 px-5 lg:px-10 py-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#263746]">Mode Simulasi Aktif. Pilih tampilan untuk menguji alur pengunjung dan petugas:</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => changeMode('landing')} className="min-h-[34px] px-3 rounded-xl text-xs font-semibold text-[#617181] hover:bg-[#263746]/5 hover:text-[#263746] flex items-center gap-1.5 transition-colors duration-150">
                <Globe className="w-3.5 h-3.5" /><span>Beranda Web</span>
              </button>
              <button type="button" onClick={() => changeMode('admin')} className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors duration-150 ${mode === 'admin' ? 'bg-[#263746] text-[#F7F5F0]' : 'text-[#617181] hover:bg-[#263746]/5 hover:text-[#263746]'}`}>
                <Monitor className="w-3.5 h-3.5" /><span>Admin Desktop</span>
              </button>
              <button type="button" onClick={() => changeMode('split')} className={`hidden xl:flex min-h-[34px] px-3 rounded-lg text-xs font-semibold items-center gap-1.5 transition-colors duration-150 ${mode === 'split' ? 'bg-[#2F8F68] text-[#F7F5F0]' : 'text-[#617181] hover:bg-[#263746]/5 hover:text-[#263746]'}`}>
                <Columns2 className="w-3.5 h-3.5" /><span>Split Terpisah</span>
              </button>
              <button type="button" onClick={() => changeMode('pengguna')} className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors duration-150 ${mode === 'pengguna' ? 'bg-[#2F8F68] text-[#F7F5F0]' : 'text-[#617181] hover:bg-[#263746]/5 hover:text-[#263746]'}`}>
                <Smartphone className="w-3.5 h-3.5" /><span>HP Pengguna</span>
              </button>
              <button type="button" onClick={() => navigate('/remote')} className="min-h-[34px] px-3 rounded-lg bg-[#2F8F68] text-[#F7F5F0] text-xs font-bold flex items-center gap-1.5 transition-colors duration-150 hover:bg-[#263746]">
                <Radio className="w-3.5 h-3.5" /><span>Remote Demo</span>
              </button>
            </div>
          </div>
          <DemoRoleSwitcher compact onSelect={handleDemoRole} activeRole={demoRole} busy={demoBusy} notice={demoNotice} />
        </div>
      )}

      <div className="flex-1 flex flex-col">
        {mode === 'landing' && (
          <LandingPage
            lokasiList={lokasiList}
            onChangeMode={changeMode}
            onLaunchUserFlow={handleLaunchUserFlow}
            onLaunchAdminFlow={handleLaunchAdminFlow}
            onUserSessionSuccess={handleUserSessionSuccess}
            onAdminSessionSuccess={handleAdminSessionSuccess}
            onDemoRole={handleDemoRole}
            demoRole={demoRole}
            demoBusy={demoBusy}
            demoNotice={demoNotice}
          />
        )}

        {mode === 'pengguna' && (
          <MobileUserMode
            session={userSession}
            onSessionChange={setUserSession}
            lokasiList={lokasiList}
            onDataMutated={triggerRefresh}
            refreshTrigger={refreshTrigger}
            launchRequest={launchRequest}
            onSwitchMode={changeMode}
            demoChrome={!isAppClean ? true : false}
            sessionId={sessionId}
          />
        )}

        {mode === 'admin' && (
          <DesktopAdminMode
            session={adminSession}
            onSessionChange={setAdminSession}
            lokasiList={lokasiList}
            onDataMutated={triggerRefresh}
            refreshTrigger={refreshTrigger}
            adminLaunchRequest={launchRequest}
          />
        )}

        {mode === 'remote' && (
          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 bg-[#F7F5F0]">
            <div className="max-w-6xl mx-auto space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs text-[#617181] hover:text-[#263746] mb-3 transition-colors duration-150">
                    <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Landing
                  </button>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2F8F68]/10 border border-[#2F8F68]/30 text-[10px] font-bold tracking-[0.14em] uppercase text-[#2F8F68]">
                    <Radio className="w-3.5 h-3.5" /> Remote Control Demo
                  </div>
                  <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#263746] tracking-tight">Kontrol Demo Terpisah</h1>
                  <p className="mt-2 text-sm text-[#617181] max-w-2xl">
                    Buka halaman ini di laptop/HP kontrol, lalu buka <span className="text-[#263746] font-semibold">/app</span> di perangkat lain. Semua perangkat dengan <span className="font-mono text-[#2F8F68]">session={sessionId}</span> akan sinkron.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-[11px] font-mono text-[#617181]">session: <span className="text-[#2F8F68]">{sessionId}</span></span>
                </div>
              </div>

              {(demoNotice || copyNotice) && (
                <div className="rounded-xl border border-[#2F8F68]/30 bg-[#2F8F68]/10 px-4 py-2 text-xs text-[#263746]">{copyNotice || demoNotice}</div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-5 items-start">
                <DemoRemoteControl
                  lokasiId={lokasiList[0]?.id_lokasi || 1}
                  kendaraan="Mobil"
                  onUserAction={(action, payload) => dispatchUserAction(action, payload, { publish: true })}
                  onAdminAction={(action, payload) => dispatchAdminAction(action, payload, { publish: true })}
                />
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#263746]/14 bg-[#F7F5F0] p-5">
                    <div className="flex items-center gap-2 text-[#263746] font-display font-bold tracking-tight">
                      <Smartphone className="w-4 h-4 text-[#2F8F68]" /> Buka Layar User di Perangkat Lain
                    </div>
                    <p className="mt-2 text-xs text-[#617181] leading-relaxed">
                      Scan QR ini dari HP asesor/pengunjung, atau salin link. Halaman <b>/app</b> ini bersih (tanpa tombol demo/gate-in).
                    </p>
                    <div className="mt-4 flex flex-col sm:flex-row gap-4 items-start">
                      <div className="rounded-2xl bg-[#F7F5F0] border border-[#263746]/14 p-3 shrink-0">
                        <TicketQrSvg value={appShareUrl} size={160} />
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-[#617181] mb-1">Link /app (user bersih)</div>
                          <div className="rounded-xl bg-[#F7F5F0] border border-[#263746]/14 px-3 py-2 text-[11px] text-[#617181] break-all font-mono">{appShareUrl}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => copyText(appShareUrl, 'Link /app')} className="min-h-[36px] px-3 rounded-xl bg-[#2F8F68] text-[#F7F5F0] text-xs font-bold inline-flex items-center gap-1.5 transition-colors duration-150 hover:bg-[#263746]">
                            <Copy className="w-3.5 h-3.5" /> Salin Link /app
                          </button>
                          <button type="button" onClick={() => window.open(appShareUrl, '_blank')} className="min-h-[36px] px-3 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] text-xs font-bold inline-flex items-center gap-1.5 transition-colors duration-150 hover:bg-[#263746]/5">
                            <Link2 className="w-3.5 h-3.5" /> Buka /app
                          </button>
                        </div>
                        <div className="pt-1 border-t border-[#263746]/10">
                          <div className="text-[10px] uppercase tracking-wider text-[#617181] mb-1">Link /remote (kontrol ini)</div>
                          <div className="flex gap-2">
                            <div className="rounded-xl bg-[#F7F5F0] border border-[#263746]/14 px-3 py-2 text-[11px] text-[#617181] break-all font-mono flex-1">{remoteShareUrl}</div>
                            <button type="button" onClick={() => copyText(remoteShareUrl, 'Link /remote')} className="min-h-[36px] px-3 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-[#263746] text-xs font-bold transition-colors duration-150 hover:bg-[#263746]/5">
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#263746]/14 bg-[#F7F5F0] p-5">
                    <div className="font-display font-bold text-[#263746] tracking-tight">Skenario demo (bisa ganti session)</div>
                    <p className="mt-2 text-xs text-[#617181] leading-relaxed">
                      Pakai session berbeda untuk memisahkan skenario. Contoh: <span className="font-mono text-[#263746]">demo-1</span> untuk pengunjung baru gate-in, <span className="font-mono text-[#263746]">demo-2</span> untuk pengunjung sudah punya karcis.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {['demo-1', 'demo-2', 'demo-3'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            const url = new URL(window.location.href);
                            url.searchParams.set('session', s);
                            window.history.pushState({}, '', `${url.pathname}?${url.searchParams.toString()}`);
                            setRoute(readRouteState(window.location));
                          }}
                          className={`min-h-[34px] px-3 rounded-xl border text-xs font-bold font-mono transition-colors duration-150 ${sessionId === s ? 'bg-[#2F8F68] border-[#2F8F68] text-[#F7F5F0]' : 'bg-[#F7F5F0] border-[#263746]/14 text-[#617181] hover:bg-[#263746]/5'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#263746]/14 bg-[#F7F5F0] p-4 text-xs text-[#617181] leading-relaxed">
                    <b className="text-[#263746]">Catatan demo lintas perangkat:</b> laptop dan HP harus buka alamat server yang sama (contoh <span className="font-mono">http://IP-LAPTOP:3001</span>). Aksi remote akan sinkron ke perangkat lain pada session yang sama.
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}

        {mode === 'split' && (
          <div className="grid grid-cols-[1fr_430px] gap-4 p-4 items-start">
            <div className="rounded-2xl overflow-hidden border border-[#263746]/14">
              <DesktopAdminMode session={adminSession} onSessionChange={setAdminSession} lokasiList={lokasiList} onDataMutated={triggerRefresh} refreshTrigger={refreshTrigger} adminLaunchRequest={launchRequest} compactSplit />
            </div>
            <div className="sticky top-20">
              <MobileUserMode session={userSession} onSessionChange={setUserSession} lokasiList={lokasiList} onDataMutated={triggerRefresh} refreshTrigger={refreshTrigger} launchRequest={launchRequest} compactSplit onSwitchMode={changeMode} demoChrome={true} sessionId={sessionId} />
            </div>
          </div>
        )}
      </div>

      {showRemoteTrigger && !showDemoRemote && (
        <button type="button" onClick={() => setShowDemoRemote(true)} className="fixed bottom-5 right-5 z-[70] h-11 px-4 rounded-full bg-[#2F8F68] text-[#F7F5F0] text-xs font-bold inline-flex items-center gap-2 transition-colors duration-150 hover:bg-[#263746]" title="Buka Remote Demo">
          <Radio className="w-4 h-4" /> Remote
        </button>
      )}

      {showDemoRemote && mode !== 'remote' && (
        <DraggableRemotePanel
          lokasiId={lokasiList[0]?.id_lokasi || 1}
          kendaraan="Mobil"
          onClose={() => setShowDemoRemote(false)}
          onUserAction={(action, payload) => dispatchUserAction(action, payload, { publish: true })}
          onAdminAction={(action, payload) => dispatchAdminAction(action, payload, { publish: true })}
        />
      )}

      {mode === 'landing' && <Footer onChangeMode={changeMode} />}
    </div>
  );
}
