import { useEffect, useState } from "react";
import { ParkirAjaLogo } from "../ParkirAjaLogo.jsx";

const NAV_ITEMS = [
  { id: "hero-portal", label: "Beranda" },
  { id: "jelajah", label: "Jelajah" },
  { id: "keunggulan", label: "Keunggulan" },
  { id: "mitra-aktif", label: "Mitra Aktif" },
  { id: "tentang-parkiraja", label: "Tentang ParkirAja" },
  { id: "kontak-kami", label: "Kontak" },
];

export function Header({ mode, onChangeMode }) {
  const [activeSection, setActiveSection] = useState("hero-portal");

  // Scroll-spy: nav mengikuti bagian yang sedang dilihat
  useEffect(() => {
    if (mode !== "landing") return undefined;
    function updateActive() {
      let current = NAV_ITEMS[0].id;
      NAV_ITEMS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      });
      setActiveSection(current);
    }
    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, [mode]);

  function scrollToSection(id) {
    if (mode !== "landing") {
      onChangeMode("landing");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 90);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <header className="sticky top-0 z-40 h-16 px-5 lg:px-10 bg-[#F7F5F0]/95 border-b border-[#263746]/14 flex items-center justify-between gap-8 shrink-0">
      {/* Zona Kiri: Wordmark & Ikon Brand */}
      <button
        type="button"
        onClick={() => onChangeMode("landing")}
        className="text-left focus:outline-none shrink-0"
        title="Kembali ke Beranda ParkirAja"
      >
        <ParkirAjaLogo size="sm" />
      </button>
      {/* Zona Tengah: Tautan Navigasi Satu Baris */}
      <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToSection(item.id)}
            className={`whitespace-nowrap pb-1 border-b-2 transition-colors duration-150 ${mode === "landing" && activeSection === item.id ? "text-[#263746] font-semibold border-[#2F8F68]" : "text-[#263746] border-transparent hover:text-[#263746]"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {/* Zona Kanan: Satu Tombol Aksi Utama */}
      <div className="flex items-center shrink-0">
        {mode === "landing" ? (
          <button
            type="button"
            onClick={() => scrollToSection("kemitraan")}
            className="min-h-[40px] px-5 rounded-lg bg-[#2F8F68] hover:bg-[#F7F5F0] text-[#263746] text-xs font-semibold whitespace-nowrap transition-colors duration-150"
          >
            Bermitra Sekarang
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeMode("landing")}
            className="min-h-[40px] px-5 rounded-lg bg-[#263746] hover:bg-[#263746]/85 text-[#F7F5F0] text-xs font-semibold whitespace-nowrap transition-colors duration-150"
          >
            Kembali ke Beranda
          </button>
        )}
      </div>
    </header>
  );
}
