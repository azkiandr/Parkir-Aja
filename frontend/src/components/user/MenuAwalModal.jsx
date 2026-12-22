import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  KeyRound,
  X,
} from "lucide-react";
import { ParkirAjaLogo } from "../ParkirAjaLogo.jsx";
export function MenuAwalModal({
  open,
  darkPhone,
  inputBg,
  mutedText,
  loading,
  modalAlert = null,
  loginUser,
  loginPin,
  onLoginUserChange,
  onLoginPinChange,
  onLoginSubmit,
  onEnterGuest,
  onOpenQrUpload,
  onOpenRegister,
  onOpenLupaAkun,
  showDemoPicker,
  onToggleDemoPicker,
  onQuickDemoLogin,
  demoChrome = true,
  onOpenLanding = null,
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 bg-[#263746]/35 -md flex items-center justify-center p-4">
      {" "}
      <div
        className={`w-full rounded-[28px] border p-5 space-y-3.5 max-h-[92%] overflow-y-auto ${darkPhone ? "bg-[#F7F5F0] border-[#263746]/10 text-[#263746]" : " border-[#F7F5F0] text-[#263746]"}`}
      >
        {" "}
        <div className="mx-auto w-12 h-1.5 rounded-full bg-[#F7F5F0]/20" />{" "}
        <div className="flex items-center justify-between">
          {" "}
          <button
            type="button"
            onClick={onEnterGuest}
            className={`text-xs flex items-center gap-1 ${mutedText}`}
          >
            {" "}
            <ArrowLeft className="w-3.5 h-3.5" /> <span>Guest Mode</span>{" "}
          </button>{" "}
          <button
            type="button"
            onClick={onEnterGuest}
            className="p-1 rounded-lg hover:bg-[#F7F5F0]/10"
            aria-label="Tutup Menu Awal"
          >
            {" "}
            <X className="w-4 h-4" />{" "}
          </button>{" "}
        </div>{" "}
        <div className="text-center space-y-1.5">
          {" "}
          <div className="flex justify-center">
            {" "}
            <ParkirAjaLogo size="md" showTagline darkText={!darkPhone} />{" "}
          </div>{" "}
          <h2 className="font-display text-base font-bold pt-0.5 tracking-tight">
            Selamat Datang di ParkirAja
          </h2>{" "}
          <p className={`text-[11px] ${mutedText}`}>
            Masuk untuk melihat karcis, scan QR, bayar, dan kelola akun parkir
            Anda.
          </p>{" "}
        </div>{" "}
        {modalAlert && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${modalAlert.type === "ok" ? "bg-[#F7F5F0] border-[#2F8F68]/50 text-[#263746]" : "bg-[#F7F5F0] border-[#263746]/14 text-[#263746]"}`}
          >
            {" "}
            {modalAlert.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#2F8F68] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#263746] shrink-0 mt-0.5" />
            )}{" "}
            <span>{modalAlert.text}</span>{" "}
          </div>
        )}{" "}
        <div className="space-y-2">
          {" "}
          <button
            type="button"
            onClick={onEnterGuest}
            className={`w-full min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 hover:border-[#2F8F68] ${inputBg}`}
          >
            {" "}
            <Eye className="w-4 h-4 text-[#2F8F68]" />{" "}
            <span>Lihat Ketersediaan Parkir (Guest)</span>{" "}
          </button>{" "}
          <button
            type="button"
            onClick={onOpenQrUpload}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#2F8F68] text-[#263746] text-xs font-bold flex items-center justify-center gap-2"
          >
            {" "}
            <Camera className="w-4 h-4 text-[#263746]" />{" "}
            <span>Scan QR / Unggah Foto QR</span>{" "}
          </button>{" "}
          <p className={`text-[10px] leading-relaxed ${mutedText}`}>
            {" "}
            {demoChrome
              ? "Punya karcis? Scan pakai kamera atau unggah foto QR dari file untuk buka dan bayar. Simulasi gate-in/ANPR ada di panel Remote Demo (bukan di layar ini)."
              : "Punya karcis? Scan pakai kamera atau unggah foto QR dari file untuk buka dan bayar. Untuk masuk baru, ikuti petunjuk di gerbang/lokasi."}{" "}
          </p>{" "}
        </div>{" "}
        {/* Form Login ID Terdaftar */}{" "}
        <form
          onSubmit={onLoginSubmit}
          className="rounded-2xl p-3.5 border border-[#2F8F68]/45 bg-[#2F8F68]/10 space-y-2.5"
        >
          {" "}
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F8F68]">
            {" "}
            <KeyRound className="w-3.5 h-3.5" />{" "}
            <span>Masukkan ID Terdaftar</span>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-2">
            {" "}
            <input
              required
              value={loginUser}
              onChange={(e) => onLoginUserChange(e.target.value)}
              placeholder="ID Terdaftar"
              autoComplete="off"
              className={`min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
            />{" "}
            <input
              required
              type="password"
              value={loginPin}
              onChange={(e) => onLoginPinChange(e.target.value)}
              placeholder="PIN"
              autoComplete="off"
              className={`min-h-[40px] px-3 rounded-xl border text-xs ${inputBg}`}
            />{" "}
          </div>{" "}
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[40px] rounded-xl bg-[#F7F5F0] hover:bg-[#F7F5F0] text-[#263746] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            {" "}
            <span>Buka Karcis Saya</span>{" "}
          </button>{" "}
          <div className="flex items-center justify-between text-[11px] pt-0.5">
            {" "}
            <button
              type="button"
              onClick={onOpenRegister}
              className="text-[#2F8F68] font-semibold hover:underline"
            >
              {" "}
              + Daftar Akun Baru{" "}
            </button>{" "}
            <button
              type="button"
              onClick={onOpenLupaAkun}
              className="text-[#2F8F68] font-semibold hover:underline"
            >
              {" "}
              Lupa Akun / ID?{" "}
            </button>{" "}
          </div>{" "}
        </form>{" "}
        {/* Pemilih Akun Simulasi Demo (disembunyikan di /app bersih) */}{" "}
        {demoChrome && (
          <div className="pt-1">
            {" "}
            <button
              type="button"
              onClick={onToggleDemoPicker}
              className={`w-full text-[11px] font-semibold flex items-center justify-center gap-1 ${mutedText}`}
            >
              {" "}
              <span>
                {" "}
                {showDemoPicker
                  ? "Tutup Akun Simulasi Demo ▲"
                  : "Mode Simulasi Demo (Pilih Akun Cepat) ▼"}{" "}
              </span>{" "}
            </button>{" "}
            {showDemoPicker && (
              <div className="grid grid-cols-2 gap-1.5 mt-2 text-[10px]">
                {" "}
                <button
                  type="button"
                  onClick={() =>
                    onQuickDemoLogin("pengguna", "member_pvj", "1234")
                  }
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold text-[#2F8F68]">
                    Member PVJ
                  </div>{" "}
                  <div className="font-mono">member_pvj · 1234</div>{" "}
                </button>{" "}
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin("staff", "dosen01", "1234")}
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold text-[#2F8F68]">Dosen ITB</div>{" "}
                  <div className="font-mono">dosen01 · 1234</div>{" "}
                </button>{" "}
                <button
                  type="button"
                  onClick={() =>
                    onQuickDemoLogin("pengguna", "user_biasa", "1234")
                  }
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold">User Biasa</div>{" "}
                  <div className="font-mono">user_biasa · 1234</div>{" "}
                </button>{" "}
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin("tiket", "demo1", "1234")}
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold">Demo 1 (#PA-2026)</div>{" "}
                  <div className="font-mono">demo1 · 1234 (Antre)</div>{" "}
                </button>{" "}
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin("tiket", "demo2", "1234")}
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold">Demo 2 (#PA-2027)</div>{" "}
                  <div className="font-mono">demo2 · 1234 (Parkir)</div>{" "}
                </button>{" "}
                <button
                  type="button"
                  onClick={() => onQuickDemoLogin("tiket", "demo3", "1234")}
                  className={`p-2 rounded-xl border text-left ${inputBg}`}
                >
                  {" "}
                  <div className="font-bold">Demo 3 (#PA-2028)</div>{" "}
                  <div className="font-mono">demo3 · 1234 (Keluar)</div>{" "}
                </button>{" "}
              </div>
            )}{" "}
          </div>
        )}{" "}
        {onOpenLanding && (
          <div className="pt-2 border-t border-[#263746]/10 text-center">
            {" "}
            <button
              type="button"
              onClick={onOpenLanding}
              className={`text-[11px] font-semibold hover:underline ${mutedText}`}
            >
              {" "}
              Lihat Landing Page ParkirAja{" "}
            </button>{" "}
          </div>
        )}{" "}
      </div>{" "}
    </div>
  );
}
