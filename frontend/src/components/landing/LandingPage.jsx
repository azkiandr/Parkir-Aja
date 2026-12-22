import { useState } from "react";
import CarAnimation from "../CarAnimation.jsx";
import { ArrowRight, Building2, CarFront, CreditCard, MapPin, QrCode, ScanLine, ShieldCheck, Smartphone, Ticket } from "lucide-react";

const STEPS = [
  { id: "gatein", label: "Gate-In", detail: "Pengendara masuk dengan QR, e-money, atau input ANPR. Sistem mencatat waktu masuk dan membuat sesi parkir.", action: "gatein" },
  { id: "tap", label: "Tap Zona", detail: "Pengendara memindai QR zona untuk menyimpan lokasi kendaraan. Langkah ini opsional.", action: "tap_in" },
  { id: "pos", label: "Scan Pos", detail: "Petugas memindai karcis atau kartu untuk memuat tarif dan durasi parkir.", action: "scan_pos" },
  { id: "bayar", label: "Bayar", detail: "Pembayaran diproses melalui QRIS atau e-money. Status sesi berubah menjadi lunas.", action: "bayar" },
  { id: "gateout", label: "Gate-Out", detail: "Setelah lunas, gate keluar terbuka dan sesi parkir selesai.", action: "gateout_view" },
];

const MODES = [
  { id: "app", title: "Mode Pengguna", desc: "Simulasi tampilan HP untuk masuk, tap zona, lihat karcis, dan keluar.", mode: "pengguna" },
  { id: "admin", title: "Mode Admin", desc: "Pantau gate, transaksi, denah zona, dan laporan operasional.", mode: "admin" },
  { id: "remote", title: "Remote Demo", desc: "Kendalikan skenario demo dari perangkat terpisah dengan session yang sama.", mode: "remote" },
];

const FEATURES = [
  { icon: QrCode, title: "Masuk dengan QR", desc: "Gate-in cepat memakai kode QR atau tiket tamu." },
  { icon: CreditCard, title: "Pembayaran tercatat", desc: "QRIS dan e-money tercatat langsung pada transaksi." },
  { icon: MapPin, title: "Lokasi kendaraan", desc: "Tap zona membantu pengguna menemukan kendaraan kembali." },
  { icon: ShieldCheck, title: "Kontrol petugas", desc: "Admin memantau sesi aktif, pembayaran, dan gate." },
];

const MITRA = [
  { name: "Paris Van Java", city: "Bandung", spots: "320 slot", status: "Aktif" },
  { name: "Grand Indonesia", city: "Jakarta", spots: "540 slot", status: "Aktif" },
  { name: "Tunjungan Plaza", city: "Surabaya", spots: "410 slot", status: "Aktif" },
];

export function LandingPage({
  onChangeMode,
  onLaunchUserFlow,
  onLaunchAdminFlow,
  onDemoRole,
  demoBusy,
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [activeMitra, setActiveMitra] = useState(0);
  const step = STEPS[activeStep];

  function runStep(s, idx) {
    setActiveStep(idx);
    if (s.action === "gatein" || s.action === "tap_in") onLaunchUserFlow?.(s.action);
    else onLaunchAdminFlow?.(s.action);
  }

  return (
    <main className="bg-[#F7F5F0] text-[#263746]">
      <section id="hero-portal" className="border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-5">Sistem manajemen parkir</p>
            <h1 className="font-display font-bold tracking-tight text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-[#263746] max-w-3xl">
              Kelola masuk, bayar, dan keluar parkir dalam satu alur.
            </h1>
            <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#617181] max-w-2xl">
              ParkirAja mencatat sesi parkir dari gate masuk sampai gate keluar. Pengguna bisa memindai QR, menyimpan lokasi kendaraan, dan menyelesaikan pembayaran dengan langkah yang jelas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onChangeMode?.("pengguna")}
                className="min-h-[44px] px-6 rounded-lg bg-[#2F8F68] text-[#F7F5F0] text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 hover:bg-[#263746]"
              >
                Buka Mode Pengguna <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeMode?.("admin")}
                className="min-h-[44px] px-6 rounded-lg border border-[#263746]/20 text-[#263746] text-sm font-semibold transition-colors duration-150 hover:bg-[#263746]/5"
              >
                Buka Mode Admin
              </button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
              {[{ v: "5", l: "Langkah alur" }, { v: "2", l: "Metode bayar" }, { v: "1", l: "Dashboard kontrol" }].map((s) => (
                <div key={s.l} className="border-t border-[#263746]/15 pt-3">
                  <div className="font-display text-2xl font-bold tracking-tight text-[#263746]">{s.v}</div>
                  <div className="mt-1 text-xs text-[#617181]">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#263746]/14 bg-[#F7F5F0] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#617181]">Coba alur demo</p>
              <span className="text-[11px] font-mono text-[#2F8F68]">Langkah {activeStep + 1}/5</span>
            </div>
            <div className="flex gap-1.5 mb-5">
              {STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => runStep(s, i)}
                  aria-label={s.label}
                  className={`h-2 flex-1 rounded-full transition-colors duration-150 ${i <= activeStep ? "bg-[#2F8F68]" : "bg-[#263746]/15 hover:bg-[#263746]/30"}`}
                />
              ))}
            </div>
            <div className="border border-[#263746]/10 p-4 min-h-[148px]">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#2F8F68]/10 border border-[#2F8F68]/25 text-[#2F8F68] text-xs font-bold">{activeStep + 1}</span>
                <h3 className="font-display font-semibold tracking-tight text-lg text-[#263746]">{step.label}</h3>
              </div>
              <p className="text-sm leading-relaxed text-[#617181]">{step.detail}</p>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveStep((v) => Math.max(0, v - 1))}
                className="min-h-[40px] px-4 rounded-lg border border-[#263746]/15 text-sm text-[#617181] transition-colors duration-150 hover:bg-[#263746]/5 hover:text-[#263746]"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(STEPS.length - 1, activeStep + 1);
                  runStep(STEPS[next], next);
                }}
                className="min-h-[40px] px-4 rounded-lg bg-[#263746] text-[#F7F5F0] text-sm font-semibold transition-colors duration-150 hover:bg-[#2F8F68]"
              >
                Jalankan langkah
              </button>
            </div>
            <div className="mt-5 pt-4 border-t border-[#263746]/10">
              <p className="text-[11px] text-[#617181] mb-2">Masuk cepat sebagai peran demo:</p>
              <div className="flex flex-wrap gap-2">
                {[{k:'guest',l:'Guest'},{k:'member',l:'Member'},{k:'admin',l:'Admin'}].map((r) => (
                  <button
                    key={r.k}
                    type="button"
                    disabled={demoBusy}
                    onClick={() => onDemoRole?.(r.k)}
                    className="min-h-[34px] px-3 rounded-lg border border-[#263746]/14 text-xs font-medium text-[#263746] transition-colors duration-150 hover:border-[#2F8F68]/50 hover:bg-[#2F8F68]/5 disabled:opacity-60"
                  >
                    {r.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Simulasi visual</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Lihat pergerakan kendaraan.</h2>
            </div>
            <p className="text-sm text-[#617181] max-w-sm leading-relaxed">Atur kecepatan, tahan rem, dan ganti suasana siang/malam.</p>
          </div>
          <CarAnimation />
        </div>
      </section>

      <section id="jelajah" className="py-20 border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Jelajah</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Pilih tampilan sesuai peran.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#617181]">Setiap mode menampilkan fungsi yang berbeda, dari simulasi pengguna sampai kontrol admin.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeMode?.(m.mode)}
                className="text-left border border-[#263746]/14 p-6 bg-[#F7F5F0] transition-colors duration-150 hover:border-[#2F8F68]/50 hover:bg-[#2F8F68]/[0.04]"
              >
                <div className="w-10 h-10 rounded-lg border border-[#263746]/14 flex items-center justify-center text-[#2F8F68] mb-4">
                  {m.mode === 'pengguna' ? <Smartphone className="w-5 h-5" /> : m.mode === 'admin' ? <Building2 className="w-5 h-5" /> : <CarFront className="w-5 h-5" />}
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-[#263746]">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#617181]">{m.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#2F8F68]">Buka <ArrowRight className="w-4 h-4" /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="keunggulan" className="py-20 border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Keunggulan</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Fungsi inti yang dipakai sehari-hari.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#617181]">Bukan fitur hiasan. Setiap bagian mendukung alur parkir yang nyata.</p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="border border-[#263746]/14 p-5 transition-colors duration-150 hover:border-[#2F8F68]/40">
                  <Icon className="w-5 h-5 text-[#2F8F68] mb-3" />
                  <h3 className="font-display text-base font-semibold tracking-tight text-[#263746]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#617181]">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="mitra-aktif" className="py-20 border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Mitra aktif</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Lokasi yang menggunakan ParkirAja.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#617181]">Pilih lokasi untuk melihat ringkasan kapasitas dan status.</p>
            <div className="mt-6 border border-[#263746]/14 p-5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#617181]">Lokasi dipilih</p>
              <p className="mt-2 font-display text-2xl font-bold tracking-tight text-[#263746]">{MITRA[activeMitra].name}</p>
              <p className="mt-1 text-sm text-[#617181]">{MITRA[activeMitra].city} · {MITRA[activeMitra].spots}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#2F8F68]"><span className="w-2 h-2 rounded-full bg-[#2F8F68]" />{MITRA[activeMitra].status}</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="border border-[#263746]/14 divide-y divide-[#263746]/10">
              {MITRA.map((m, i) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setActiveMitra(i)}
                  className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors duration-150 ${i === activeMitra ? "bg-[#2F8F68]/[0.06]" : "bg-[#F7F5F0] hover:bg-[#263746]/[0.03]"}`}
                >
                  <div>
                    <p className="font-display font-semibold tracking-tight text-[#263746]">{m.name}</p>
                    <p className="text-sm text-[#617181] mt-0.5">{m.city}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-[#263746]">{m.spots}</p>
                    <p className="text-xs text-[#2F8F68] mt-0.5">{m.status}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="tentang-parkiraja" className="py-20 border-b border-[#263746]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Tentang ParkirAja</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Dibuat untuk operasional parkir yang rapi.</h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-base leading-relaxed text-[#617181]">
              ParkirAja membantu pengelola memantau kapasitas, mencatat transaksi, dan menangani proses masuk-keluar dengan alur yang konsisten. Pengguna mendapat pengalaman yang jelas: masuk, simpan lokasi, bayar, lalu keluar.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#263746]/14 p-4">
                <Ticket className="w-5 h-5 text-[#2F8F68] mb-2" />
                <p className="font-display font-semibold tracking-tight text-[#263746]">Sesi tercatat</p>
                <p className="mt-1 text-sm text-[#617181] leading-relaxed">Setiap tiket punya status dan waktu yang bisa dilacak.</p>
              </div>
              <div className="border border-[#263746]/14 p-4">
                <ScanLine className="w-5 h-5 text-[#2F8F68] mb-2" />
                <p className="font-display font-semibold tracking-tight text-[#263746]">Scan di pos</p>
                <p className="mt-1 text-sm text-[#617181] leading-relaxed">Petugas cukup memindai kode untuk memuat data parkir.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="kontak-kami" className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#617181] mb-3">Kontak</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263746]">Coba alurnya langsung.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#617181] max-w-xl">Gunakan mode demo untuk melihat alur pengguna dan admin. Tidak perlu penyiapan tambahan.</p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap gap-3 lg:justify-end">
            <button type="button" onClick={() => onChangeMode?.("pengguna")} className="min-h-[44px] px-6 rounded-lg bg-[#2F8F68] text-[#F7F5F0] text-sm font-semibold transition-colors duration-150 hover:bg-[#263746]">
              Mulai demo pengguna
            </button>
            <button type="button" onClick={() => onChangeMode?.("remote")} className="min-h-[44px] px-6 rounded-lg border border-[#263746]/20 text-[#263746] text-sm font-semibold transition-colors duration-150 hover:bg-[#263746]/5">
              Buka remote
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
