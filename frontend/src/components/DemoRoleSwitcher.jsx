import {
  CheckCircle2,
  CreditCard,
  Monitor,
  ShieldCheck,
  Smartphone,
  Ticket,
} from "lucide-react";
const DEMO_ROLES = [
  {
    id: "guest",
    label: "Guest",
    detail: "Tanpa akun, langsung coba",
    icon: Smartphone,
    tone: "text-[#2F8F68]",
  },
  {
    id: "member",
    label: "Member",
    detail: "member_pvj · diskon 50%",
    icon: CheckCircle2,
    tone: "text-[#2F8F68]",
  },
  {
    id: "staff",
    label: "Staff",
    detail: "staffpvj01 · tarif khusus",
    icon: ShieldCheck,
    tone: "text-[#263746]",
  },
  {
    id: "emoney",
    label: "E-Money",
    detail: "FLAZZ-8801 · tap kartu",
    icon: CreditCard,
    tone: "text-[#2F8F68]",
  },
  {
    id: "tamu",
    label: "Tamu Aktif",
    detail: "demo2 · karcis berjalan",
    icon: Ticket,
    tone: "text-[#617181]",
  },
  {
    id: "admin",
    label: "Admin Pos",
    detail: "pvj · terminal kasir",
    icon: Monitor,
    tone: "text-[#263746]",
  },
];
export function DemoRoleSwitcher({
  onSelect,
  activeRole = null,
  busy = false,
  notice = "",
  compact = false,
}) {
  return (
    <div className="space-y-2">
      {" "}
      <div className="flex items-center justify-between gap-2">
        {" "}
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#617181]">
          {" "}
          Pilih Peran Demo · 1 Klik{" "}
        </span>{" "}
        <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-[#2F8F68]">
          {" "}
          <span className="w-1.5 h-1.5 rounded-full bg-[#2F8F68] " /> Siap
          Presentasi{" "}
        </span>{" "}
      </div>{" "}
      <div
        className={
          compact
            ? "flex gap-1.5 overflow-x-auto pb-1"
            : "grid grid-cols-2 sm:grid-cols-3 gap-2"
        }
      >
        {" "}
        {DEMO_ROLES.map((role) => {
          const Icon = role.icon;
          const selected = activeRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              disabled={busy}
              title={role.detail}
              onClick={() => onSelect?.(role.id)}
              className={`pa-card-hover rounded-xl border text-left flex items-center gap-2 transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${compact ? "shrink-0 px-2.5 py-1.5 min-h-[36px]" : "p-2.5 min-h-[54px]"} ${selected ? "bg-[#2F8F68] text-[#F7F5F0] border-[#2F8F68]" : "bg-[#F7F5F0] border-[#263746]/14 text-[#263746] hover:border-[#2F8F68]/50 hover:bg-[#2F8F68]/5"}`}
            >
              {" "}
              <Icon
                className={`w-4 h-4 shrink-0 ${selected ? "text-[#2F8F68]" : role.tone}`}
              />{" "}
              <span className="min-w-0">
                {" "}
                <span
                  className={`block font-bold leading-tight ${compact ? "text-[10px]" : "text-[11px]"}`}
                >
                  {" "}
                  {role.label}{" "}
                </span>{" "}
                {!compact && (
                  <span className="block text-[9px] opacity-70 truncate">
                    {role.detail}
                  </span>
                )}{" "}
              </span>{" "}
            </button>
          );
        })}{" "}
      </div>{" "}
      {notice && (
        <div className="pa-toast-in rounded-lg bg-[#F7F5F0] border border-[#2F8F68]/30 px-2.5 py-1.5 text-[10px] font-semibold text-[#263746]">
          {" "}
          {notice}{" "}
        </div>
      )}{" "}
    </div>
  );
}
