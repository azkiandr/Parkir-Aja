export function ParkirAjaLogo({
  size = "md",
  showTagline = false,
  darkText = true,
  tagline = "Scan, Parkir, Pulang.",
}) {
  const iconSize =
    size === "sm" ? 30 : size === "lg" ? 44 : size === "xl" ? 68 : 36;
  const textClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
        ? "text-2xl"
        : size === "xl"
          ? "text-3xl sm:text-4xl"
          : "text-xl";
  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Base parking ring */}
        <path
          d="M18 53C14.5 54.3 12 56.1 12 58C12 59.8 15.8 61.5 22 62.3"
          stroke="#617181"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M27 62.8C30.3 63.1 33.7 63.1 37 62.8"
          stroke="#617181"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M42 62.3C48.2 61.5 52 59.8 52 58C52 56.1 49.5 54.3 46 53"
          stroke="#617181"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Pin body */}
        <path
          d="M32 4C18.745 4 8 14.745 8 28C8 40.5 24.5 51.5 32 56C39.5 51.5 56 40.5 56 28C56 14.745 45.255 4 32 4Z"
          fill="#263746"
        />
        {/* Opening / P arc */}
        <path
          d="M26 39V26C26 20.477 30.477 16 36 16C41.523 16 46 20.477 46 26C46 31.523 41.523 36 36 36H30"
          stroke="#2F8F68"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M25.75 26V41"
          stroke="#263746"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="35.5" cy="26" r="3.2" fill="#2F8F68" />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-display font-extrabold tracking-tight whitespace-nowrap ${textClass}`}
        >
          <span className={darkText ? "text-[#263746]" : "text-[#263746]"}>
            Parkir
          </span>
          <span className="text-[#2F8F68]">Aja</span>
        </div>
        {showTagline && (
          <div
            className={`font-semibold whitespace-nowrap ${darkText ? "text-[#263746]" : "text-[#263746]/75"} ${size === "xl" ? "text-[11px] mt-1" : size === "lg" ? "text-[10px] mt-0.5" : "text-[9px] mt-0.5"}`}
          >
            {tagline}
          </div>
        )}
      </div>
    </div>
  );
}
