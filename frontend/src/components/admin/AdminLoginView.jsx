import { Moon, Sun } from "lucide-react";
import { ParkirAjaLogo } from "../ParkirAjaLogo.jsx";
export function AdminLoginView({
  pageBg,
  cardBg,
  inputBg,
  mutedText,
  darkAdmin,
  onToggleDark,
  pesan,
  adminUser,
  adminPin,
  onAdminUserChange,
  onAdminPinChange,
  loading,
  onLogin,
}) {
  return (
    <div
      className={`min-h-[calc(100vh-64px)] transition-colors ${darkAdmin ? " text-[#263746]" : " text-[#263746]"}`}
    >
      {" "}
      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {" "}
        <div className="space-y-5">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <ParkirAjaLogo size="lg" showTagline darkText={!darkAdmin} />{" "}
            <button
              type="button"
              onClick={onToggleDark}
              className={`h-10 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${cardBg}`}
            >
              {" "}
              {darkAdmin ? (
                <Sun className="w-4 h-4 text-[#2F8F68]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}{" "}
              <span>{darkAdmin ? "Terang" : "Gelap"}</span>{" "}
            </button>{" "}
          </div>{" "}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2F8F68]/12 border border-[#2F8F68]/30 text-[#2F8F68] text-[11px] font-bold">
            {" "}
            <span className="w-1.5 h-1.5 rounded-full bg-[#2F8F68] " /> Terminal
            Operasional ParkirAja{" "}
          </div>{" "}
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
            {" "}
            Satu konsol untuk{" "}
            <span className="text-[#2F8F68]">gate, kasir, dan zona.</span>{" "}
          </h1>{" "}
          <p className={`text-sm leading-relaxed ${mutedText}`}>
            {" "}
            Kelola Pos Gate-In & ANPR, Pos Gate-Out Kasir, denah zona real-time,
            CCTV terintegrasi, transaksi membership, dan laporan layanan
            pengunjung.{" "}
          </p>{" "}
          <div className="grid grid-cols-2 gap-3 pt-2">
            {" "}
            <button
              type="button"
              onClick={() => onLogin("pvj", "1111")}
              className={`p-3.5 rounded-xl border hover:border-[#2F8F68] text-left ${cardBg}`}
            >
              {" "}
              <div className="text-xs font-bold">Mall PVJ Bandung</div>{" "}
              <div className="font-mono text-xs text-[#2F8F68] mt-1">
                user: pvj · pin: 1111
              </div>{" "}
            </button>{" "}
            <button
              type="button"
              onClick={() => onLogin("itb", "2222")}
              className={`p-3.5 rounded-xl border hover:border-[#2F8F68] text-left ${cardBg}`}
            >
              {" "}
              <div className="text-xs font-bold">Kampus ITB Ganesha</div>{" "}
              <div className="font-mono text-xs text-[#2F8F68] mt-1">
                user: itb · pin: 2222
              </div>{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLogin(adminUser, adminPin);
          }}
          className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${cardBg}`}
        >
          {" "}
          <div>
            {" "}
            <h2 className="font-display text-xl font-extrabold tracking-tight">
              Login Petugas Admin
            </h2>{" "}
            <p className={`text-xs mt-1 ${mutedText}`}>
              Masuk untuk demo pos gate-in, kasir, dan monitoring zona.
            </p>{" "}
          </div>{" "}
          {pesan && (
            <div className="p-3 rounded-xl bg-[#F7F5F0] border border-[#263746]/14 text-xs text-[#263746]">
              {pesan.text}
            </div>
          )}{" "}
          <input
            required
            value={adminUser}
            onChange={(e) => onAdminUserChange(e.target.value)}
            placeholder="Username Admin (pvj / itb)"
            className={`w-full h-11 px-3.5 rounded-xl border text-sm ${inputBg}`}
          />{" "}
          <input
            required
            type="password"
            value={adminPin}
            onChange={(e) => onAdminPinChange(e.target.value)}
            placeholder="PIN Admin"
            className={`w-full h-11 px-3.5 rounded-xl border text-sm font-mono ${inputBg}`}
          />{" "}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#2F8F68] text-[#263746] text-sm font-semibold"
          >
            {" "}
            Masuk ke Terminal Admin{" "}
          </button>{" "}
        </form>{" "}
      </div>{" "}
    </div>
  );
}
