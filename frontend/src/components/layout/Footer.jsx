import { Mail, MapPin, MessageCircle, User } from "lucide-react";
import { ParkirAjaLogo } from "../ParkirAjaLogo.jsx";

const WA_URL =
  "https://wa.me/6281223975312?text=Halo%20Tim%20ParkirAja%2C%20saya%20ingin%20bertanya%20tentang%20sistem%20dan%20kemitraan%20ParkirAja.";
const EMAIL_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=zknadira@gmail.com&su=Pertanyaan%20ParkirAja";

export function Footer({ onChangeMode }) {
  function jumpToSection(id) {
    onChangeMode?.("landing");
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 90);
  }

  return (
    <footer className="bg-[#F7F5F0] text-[#263746] border-t border-[#263746]/14 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Kolom 1: Identitas Brand */}
        <div className="md:col-span-5 flex items-center">
          <ParkirAjaLogo size="xl" showTagline />
        </div>
        {/* Kolom 2: Akses Platform */}
        <div className="md:col-span-3 space-y-3 text-sm">
          <div className="font-semibold">Akses Platform</div>
          <ul className="space-y-2.5 text-[#617181]">
            <li>
              <button
                type="button"
                onClick={() => jumpToSection("hero-portal")}
                className="hover:text-[#2F8F68] transition-colors duration-150"
              >
                Beranda
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onChangeMode?.("pengguna")}
                className="hover:text-[#2F8F68] transition-colors duration-150"
              >
                Mode Guest & HP Pengunjung
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onChangeMode?.("admin")}
                className="hover:text-[#2F8F68] transition-colors duration-150"
              >
                Terminal Pos Admin Desktop
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onChangeMode?.("split")}
                className="hover:text-[#2F8F68] transition-colors duration-150"
              >
                Tampilan Split Admin & HP
              </button>
            </li>
          </ul>
        </div>
        {/* Kolom 3: Kontak Tim & Kemitraan */}
        <div className="md:col-span-4 space-y-3 text-sm">
          <div className="font-semibold">Kontak Tim & Kemitraan</div>
          <div className="space-y-2.5 text-[#617181]">
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-[#2F8F68] shrink-0" />
              <span className="font-medium text-[#263746]">Tim ParkirAja</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-[#2F8F68] shrink-0" />
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2F8F68] underline underline-offset-4 transition-colors duration-150"
              >
                Chat WhatsApp
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#2F8F68] shrink-0" />
              <a
                href={EMAIL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#2F8F68] underline underline-offset-4 transition-colors duration-150"
              >
                Kirim Pesan Email
              </a>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#2F8F68] shrink-0 mt-0.5" />
              <span>Bandung, Jawa Barat</span>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-[#263746]/14 px-6 lg:px-10 py-5 max-w-7xl mx-auto text-[11px] text-[#617181]">
        <span>
          {" "}
          {new Date().getFullYear()} ParkirAja · Sistem Manajemen Parkir
        </span>
      </div>
    </footer>
  );
}
