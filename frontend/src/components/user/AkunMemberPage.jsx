import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { formatRupiah } from "../../api.js";
export function AkunMemberPage({
  cardBg,
  inputBg,
  mutedText,
  hasUserSession,
  session,
  paketList,
  lokasiList,
  loading,
  purchaseSuccess = null,
  onBack,
  onBeliPaket,
}) {
  const [metodeMember, setMetodeMember] = useState("QRIS");
  return (
    <div className="space-y-3">
      {" "}
      <button
        type="button"
        onClick={onBack}
        className="text-xs font-semibold text-[#2F8F68] flex items-center gap-1"
      >
        {" "}
        <ArrowLeft className="w-3.5 h-3.5" />{" "}
        <span>Kembali ke Halaman Utama</span>{" "}
      </button>{" "}
      {purchaseSuccess && (
        <div className="rounded-2xl p-3.5 border border-[#2F8F68] bg-[#2F8F68]/15 space-y-1 text-xs">
          {" "}
          <div className="font-bold text-[#2F8F68]">
            Pembayaran Paket Member Berhasil!
          </div>{" "}
          <div>
            {" "}
            Paket <strong>{purchaseSuccess.statusAkun}</strong> aktif via{" "}
            <strong>{purchaseSuccess.metodeMember}</strong> · Diskon{" "}
            <strong className="font-mono">
              {purchaseSuccess.diskonPersen}%
            </strong>{" "}
            {purchaseSuccess.berlakuSampai
              ? ` (s.d. ${purchaseSuccess.berlakuSampai})`
              : ""}
            .{" "}
          </div>{" "}
        </div>
      )}{" "}
      {hasUserSession && session?.pengguna && (
        <div className={`rounded-2xl p-4 border space-y-1.5 ${cardBg}`}>
          {" "}
          <div className="text-[11px] font-bold text-[#2F8F68] uppercase">
            Status Akun Terdaftar
          </div>{" "}
          <div className="font-display text-base font-bold">
            {session.pengguna.nama_lengkap}
          </div>{" "}
          <div className="text-xs text-[#2F8F68] font-semibold">
            {" "}
            {session.pengguna.status_akun} · Diskon{" "}
            {session.pengguna.diskon_persen}%{" "}
          </div>{" "}
          <div className={`text-[11px] font-mono ${mutedText}`}>
            {" "}
            Plat: {session.pengguna.plat_nomor_kendaraan} · E-Money:{" "}
            {session.pengguna.uid_money}{" "}
          </div>{" "}
          {session.pengguna.berlaku_sampai && (
            <div className={`text-[11px] ${mutedText}`}>
              {" "}
              Berlaku s.d. {session.pengguna.berlaku_sampai}{" "}
            </div>
          )}{" "}
        </div>
      )}{" "}
      <div className={`rounded-2xl p-4 border space-y-3 ${cardBg}`}>
        {" "}
        <div>
          {" "}
          <div className="font-display text-sm font-bold">
            Paket Langganan Parkir (Diskon 50%)
          </div>{" "}
          <p className={`text-[11px] mt-0.5 ${mutedText}`}>
            {" "}
            Pilih metode pembayaran lalu aktifkan paket di lokasi pilihan
            Anda.{" "}
          </p>{" "}
        </div>{" "}
        <div className="grid grid-cols-3 gap-1.5">
          {" "}
          {[
            "QRIS",
            "DANA",
            "OVO",
            "GoPay",
            "Kartu E-Money / Flazz",
            "Kartu Kredit",
          ].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetodeMember(m)}
              className={`min-h-[32px] px-1.5 rounded-lg text-[10px] font-semibold border truncate ${metodeMember === m ? "bg-[#2F8F68] text-[#263746] border-[#2F8F68]" : inputBg}`}
            >
              {" "}
              {m}{" "}
            </button>
          ))}{" "}
        </div>{" "}
        {paketList.map((p) => {
          const lok = lokasiList.find((l) => l.id_lokasi === p.id_lokasi);
          return (
            <div
              key={p.id_paket}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${inputBg}`}
            >
              {" "}
              <div className="min-w-0">
                {" "}
                <div className="text-xs font-bold">{p.nama_paket}</div>{" "}
                <div className={`text-[11px] truncate ${mutedText}`}>
                  {" "}
                  {lok?.nama_lokasi} · {p.durasi_hari} Hari{" "}
                </div>{" "}
                <div className="font-mono text-xs font-bold text-[#2F8F68] mt-0.5">
                  {" "}
                  {formatRupiah(p.harga_paket)}{" "}
                </div>{" "}
              </div>{" "}
              <button
                type="button"
                onClick={() => onBeliPaket(p.id_paket, metodeMember)}
                disabled={loading}
                className="min-h-[36px] px-3 rounded-lg bg-[#2F8F68] text-[#263746] text-xs font-semibold shrink-0"
              >
                {" "}
                Aktifkan{" "}
              </button>{" "}
            </div>
          );
        })}{" "}
      </div>{" "}
    </div>
  );
}
