import {
  AlertTriangle,
  Check,
  CreditCard,
  LogOut,
  MapPin,
  Navigation,
  Ticket,
} from "lucide-react"; /** * Stepper alur parkir untuk kebutuhan demo/UJT. * Membaca status asli tiket (status_parkir + peringatan_gatein) lalu * menampilkan progres: Gate In (via Remote Demo) → Tap In → Catatan/Navigasi → Tap Out → Bayar. * * Catatan: tetap jujur — tombol "Simulasi" dipakai karena ANPR/CCTV/pembayaran * di project ini berupa simulasi, bukan integrasi hardware/asli. */
const STEPS = [
  {
    id: "gatein",
    label: "Gate In",
    hint: "ID + QR",
    hintDemo: "ID + QR (Remote Demo)",
    icon: Ticket,
  },
  { id: "tapin", label: "Tap In", hint: "Pilih zona", icon: MapPin },
  { id: "findmy", label: "Catatan", hint: "Find My Car", icon: Navigation },
  { id: "tapout", label: "Tap Out", hint: "Keluar zona", icon: LogOut },
  { id: "bayar", label: "Bayar", hint: "Scan pos", icon: CreditCard },
];
function getProgress(tiket) {
  if (!tiket) return { done: 0, active: 0, warning: false, finished: false };
  const warning =
    tiket.status_parkir === "Menunggu Verifikasi Pos" ||
    Boolean(tiket.peringatan_gatein);
  switch (tiket.status_parkir) {
    case "Lunas":
    case "Darurat":
      return { done: STEPS.length, active: -1, warning, finished: true };
    case "Antre Keluar":
      return { done: 4, active: 4, warning, finished: false };
    case "Terparkir":
      return { done: 2, active: 2, warning, finished: false };
    case "Antre Masuk":
      return { done: 1, active: 1, warning, finished: false };
    case "Menunggu Verifikasi Pos":
      return { done: 0, active: 0, warning: true, finished: false };
    default:
      return { done: 0, active: 0, warning: false, finished: false };
  }
}
export function ParkingJourneyStepper({
  tiketAktif,
  dark = true,
  compact = false,
  onStepClick = null,
  demoChrome = true,
}) {
  const { done, active, warning, finished } = getProgress(tiketAktif);
  const persen = Math.round((done / STEPS.length) * 100);
  const cardCls = dark
    ? "bg-[#F7F5F0]/80 border-[#263746]/10"
    : "bg-[#F7F5F0] border-[#263746]/10";
  const teksCls = dark ? "text-[#263746]" : "text-[#263746]";
  const mutedCls = dark ? "text-[#617181]" : "text-[#617181]";
  const relCls = dark ? "bg-[#F7F5F0]/10" : "bg-[#263746]/10";
  const ringkas = !tiketAktif
    ? demoChrome
      ? "Belum ada karcis aktif. Gunakan Remote Demo untuk simulasi Gate-In."
      : "Belum ada karcis aktif. Masuk parkir dilakukan di gerbang (QR / tap kartu / ANPR)."
    : warning
      ? "Perlu verifikasi petugas di gerbang"
      : finished
        ? "Selesai · terima kasih sudah parkir!"
        : `Langkah ${Math.min(active + 1, STEPS.length)} dari ${STEPS.length}`;
  return (
    <section
      className={`rounded-2xl border p-3 space-y-2.5 pa-fade-up ${cardCls}`}
    >
      {" "}
      {/* Header + badge jujur "Simulasi" */}{" "}
      <div className="flex items-start justify-between gap-2">
        {" "}
        <div className="min-w-0">
          {" "}
          <div className={`text-[11px] font-bold ${teksCls}`}>
            Alur Parkir Kamu
          </div>{" "}
          <div className={`text-[10px] leading-tight ${mutedCls}`}>
            {ringkas}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-1.5 shrink-0">
          {" "}
          <span
            className={`text-[11px] font-mono font-bold ${finished ? "text-[#2F8F68]" : "text-[#2F8F68]"}`}
          >
            {" "}
            {persen}%{" "}
          </span>{" "}
          {demoChrome && (
            <span
              title="Fitur tersedia, tapi hardware/real-time-nya disimulasikan: ANPR, CCTV, e-money, dan pembayaran. Scan QR pakai kamera bisa nyata."
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wide border ${dark ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746]" : "bg-[#F7F5F0] border-[#263746]/14 text-[#263746]"}`}
            >
              {" "}
              <span className="w-1.5 h-1.5 rounded-full bg-[#F7F5F0] " />{" "}
              Simulasi{" "}
            </span>
          )}{" "}
        </div>{" "}
      </div>{" "}
      {/* Bar progres */}{" "}
      <div className={`h-1.5 rounded-full overflow-hidden ${relCls}`}>
        {" "}
        <div
          className="h-full rounded-full transition-colors duration-200 duration-200"
          style={{ width: `${persen}%` }}
        />{" "}
      </div>{" "}
      {/* 5 langkah */}{" "}
      <div className="flex items-start pt-0.5">
        {" "}
        {STEPS.map((step, i) => {
          const isDone = i < done;
          const isActive = i === active && !finished;
          const isWarning = isActive && warning;
          const Icon = isDone ? Check : step.icon;
          const bisaDiklik = Boolean(tiketAktif && onStepClick && !finished);
          return (
            <button
              key={step.id}
              type="button"
              disabled={!bisaDiklik}
              onClick={() => bisaDiklik && onStepClick(step.id)}
              title={bisaDiklik ? `Lanjut ke: ${step.label}` : step.label}
              className={`flex-1 min-w-0 flex flex-col items-center relative ${bisaDiklik ? "cursor-pointer" : "cursor-default"}`}
            >
              {" "}
              {/* Garis penghubung ke langkah berikutnya */}{" "}
              {i < STEPS.length - 1 && (
                <span
                  className={`absolute top-3.5 left-1/2 w-full h-0.5 ${i < done ? "bg-[#2F8F68]" : relCls}`}
                />
              )}{" "}
              <span
                className={`relative z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors duration-200 duration-200 ${isDone ? "bg-[#2F8F68] border-[#2F8F68] text-[#263746]" : isWarning ? "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] " : isActive ? "bg-[#2F8F68] border-[#2F8F68] text-[#263746]" : dark ? "bg-[#F7F5F0] border-[#263746]/15 text-[#263746]/40" : "bg-[#F7F5F0] border-[#263746]/15 text-[#617181]/50"}`}
              >
                {" "}
                <Icon className="w-3.5 h-3.5" />{" "}
              </span>{" "}
              <span
                className={`mt-1 w-full truncate text-center text-[9px] font-bold leading-tight ${isActive ? teksCls : mutedCls}`}
              >
                {" "}
                {step.label}{" "}
              </span>{" "}
              {!compact && (
                <span
                  className={`w-full truncate text-center text-[8px] leading-tight ${mutedCls}`}
                >
                  {" "}
                  {demoChrome && step.hintDemo ? step.hintDemo : step.hint}{" "}
                </span>
              )}{" "}
            </button>
          );
        })}{" "}
      </div>{" "}
      {/* Peringatan verifikasi */}{" "}
      {warning && (
        <div className="flex items-start gap-1.5 rounded-lg bg-[#F7F5F0] border border-[#263746]/14 px-2 py-1.5 text-[10px] text-[#263746]">
          {" "}
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />{" "}
          <span>
            ANPR belum membaca plat — tunggu verifikasi petugas di gerbang.
          </span>{" "}
        </div>
      )}{" "}
    </section>
  );
}
