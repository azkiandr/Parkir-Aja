const NODES = [
  { id: "gatein", label: "Gate-In", sub: "QR / E-Money / ANPR" },
  { id: "zona", label: "Tap Zona", sub: "Opsional (Find My Vehicle)" },
  { id: "pos", label: "Scan Pos", sub: "QR tiket / Tap e-money" },
  { id: "bayar", label: "Bayar", sub: "QRIS / E-Money" },
  { id: "gateout", label: "Gate-Out", sub: "Palang terbuka" },
];

export function FlowMapBoard({
  activeStep = 0,
  onSelectStep,
  onAction,
  sessionId = "demo-1",
}) {
  const activeIndex = Math.min(activeStep, NODES.length - 1);
  const actionFor = (id) => {
    if (id === "gatein") onAction?.("gatein");
    else if (id === "zona") onAction?.("tap_in");
    else if (id === "pos") onAction?.("scan_pos");
    else if (id === "bayar") onAction?.("bayar");
    else if (id === "gateout") onAction?.("gateout_view");
    onSelectStep?.(id);
  };

  return (
    <div className="border border-[#263746]/14 p-4 sm:p-5 bg-[#F7F5F0]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#2F8F68] mb-1">
            Peta Alur Interaktif
          </p>
          <p className="text-xs text-[#263746]/70">
            Klik node untuk menjalankan simulasi. Kendaraan bergerak mengikuti
            alur nyata ParkirAja.
          </p>
        </div>
        <span className="px-2 py-1 rounded-lg bg-[#2F8F68]/15 border border-[#2F8F68]/30 text-[10px] font-mono text-[#2F8F68]">
          {sessionId}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {NODES.map((node, i) => {
          const active = i === activeIndex;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => actionFor(node.id)}
              className={`rounded-xl border p-2 text-left transition-colors duration-200 ${active ? "bg-[#2F8F68]/20 border-[#2F8F68]/60 text-[#263746]" : "bg-[#F7F5F0] border-[#263746]/14 text-[#263746]/70"}`}
            >
              <div className="text-[11px] font-bold">{node.label}</div>
              <div className="mt-1 text-[9px] text-[#617181]">{node.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
