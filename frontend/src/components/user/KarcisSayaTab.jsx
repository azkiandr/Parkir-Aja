import { useState } from 'react';
import { Clock, CreditCard, Download, Lock, QrCode, Receipt, UserCheck } from 'lucide-react';
import { formatRupiah, formatWaktu } from '../../api.js';
import { downloadTicketStrukPng } from '../TicketStrukModal.jsx';
import { AnprCameraCard, GateBarrierVisual, TicketQrSvg, VehicleTypeIcon, formatLiveDuration } from '../VisualWidgets.jsx';

export function KarcisSayaTab({
  cardBg,
  inputBg,
  mutedText,
  tiketAktif,
  riwayatTiket,
  lokasiList,
  lokasiAktif,
  session,
  userRoleBadge,
  tapInZonaId,
  arahkanZonaId,
  rekomendasiZona,
  metodeBayar,
  onMetodeBayarChange,
  loading,
  onOpenCreateTempId,
  onTapIn,
  onTapOut,
  onScanPos,
  onAttemptPay,
  onOpenGateIn,
  onOpenStruk,
  onLogout,
}) {
  const [cardUidInput, setCardUidInput] = useState(
    tiketAktif?.uid_money || session?.pengguna?.uid_money || 'FLAZZ-8801'
  );

  const waitingGateInVerif = Boolean(
    tiketAktif && (tiketAktif.status_parkir === 'Menunggu Verifikasi Pos' || tiketAktif.peringatan_gatein)
  );
  const posScanState = Number(tiketAktif?.sudah_scan_pos || 0); // 0 = belum, 1 = terverifikasi admin, 2 = menunggu konfirmasi admin
  const sudahScanPos = posScanState === 1;
  const menungguKonfirmasiPos = posScanState === 2;
  const totalTagihan = tiketAktif?.estimasi?.totalBayar || 0;

  return (
    <div className="space-y-3.5">
      {tiketAktif ? (
        <div className={`rounded-2xl p-4 border space-y-3.5 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold">Karcis Saya</span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                waitingGateInVerif
                  ? 'bg-red-500/20 text-red-500'
                  : tiketAktif.status_parkir === 'Antre Masuk'
                    ? 'bg-[#D9A928]/20 text-[#D9A928]'
                    : tiketAktif.status_parkir === 'Antre Keluar'
                      ? 'bg-sky-500/20 text-sky-400'
                      : 'bg-[#2F8F68]/20 text-[#2F8F68]'
              }`}
            >
              {tiketAktif.status_parkir.toUpperCase()}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className={`font-semibold ${mutedText}`}>
                Tangkapan Kamera Gate-In & Status Gerbang
              </span>
              <span className={waitingGateInVerif ? 'text-red-400 font-bold' : 'text-[#2F8F68] font-bold'}>
                {waitingGateInVerif ? 'Palang Ditahan' : 'Gerbang Terbuka'}
              </span>
            </div>
            <AnprCameraCard
              jenis={tiketAktif.jenis_kendaraan}
              plat={tiketAktif.plat_nomor}
              camLabel={lokasiAktif?.username_admin === 'itb' ? 'CAM-ITB-GATE01' : 'CAM-PVJ-GATE01'}
              waktu={tiketAktif.waktu_masuk_gatein}
              sensorWarning={waitingGateInVerif}
              gateStatus={waitingGateInVerif ? 'warning' : 'open'}
              gateSuccessLabel={waitingGateInVerif ? '' : `GERBANG MASUK HIJAU · ${tiketAktif.plat_nomor || 'SEPEDA'}`}
              compact
            />
          </div>

          {/* Detail Karcis */}
          <div className={`rounded-xl p-3.5 border space-y-2 text-xs ${inputBg}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className={`text-[10px] ${mutedText}`}>Lokasi Parkir</div>
                <div className="font-bold text-[#2F8F68]">
                  {lokasiList.find((l) => l.id_lokasi === tiketAktif.id_lokasi)?.nama_lokasi}
                </div>
                <div className="font-bold uppercase mt-0.5">
                  {tiketAktif.jenis_kendaraan} · {tiketAktif.plat_nomor || 'Menunggu Verif Pos'}
                </div>
                <div className={`font-mono text-[11px] ${waitingGateInVerif ? 'text-red-400 font-bold' : 'text-[#D9A928]'}`}>
                  Kode Karcis:{' '}
                  {waitingGateInVerif
                    ? 'PENDING (Menunggu Verif Pos)'
                    : `${tiketAktif.kode_tiket} (${tiketAktif.kategori_pengunjung})`}
                </div>
                {tiketAktif.uid_money && (
                  <div className="font-mono text-sky-400 text-[10px] mt-0.5">
                    Kartu: {tiketAktif.uid_money}
                  </div>
                )}
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#2F8F68]/15 text-[#2F8F68] flex items-center justify-center shrink-0">
                <VehicleTypeIcon jenis={tiketAktif.jenis_kendaraan} className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/10">
              <div className="flex justify-between">
                <span className={mutedText}>Waktu Masuk Gate In</span>
                <span className="font-mono font-semibold">{formatWaktu(tiketAktif.waktu_masuk_gatein)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={mutedText}>ID Sementara</span>
                {waitingGateInVerif ? (
                  <span className="text-red-400 font-semibold text-[11px]">
                    Terkunci (Menunggu Verif Pos)
                  </span>
                ) : tiketAktif.id_sementara ? (
                  <span className="font-mono font-bold text-[#D9A928]">
                    {tiketAktif.id_sementara} ({tiketAktif.pin_sementara})
                  </span>
                ) : !tiketAktif.id_pengguna && tiketAktif.peran_pengunjung === 'Umum' ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#D9A928]">Belum dibuat</span>
                    <button
                      type="button"
                      onClick={onOpenCreateTempId}
                      className="px-2 py-0.5 rounded bg-[#2F8F68]/20 text-[#2F8F68] font-bold text-[10px]"
                    >
                      Buat ID
                    </button>
                  </div>
                ) : (
                  <span className="text-[#2F8F68] font-semibold">Akun Terdaftar</span>
                )}
              </div>
              <div className="flex justify-between">
                <span className={mutedText}>Status Pos Keluar</span>
                <span
                  className={`font-bold ${
                    sudahScanPos
                      ? 'text-[#2F8F68]'
                      : menungguKonfirmasiPos
                        ? 'text-sky-400'
                        : 'text-amber-400'
                  }`}
                >
                  {sudahScanPos
                    ? 'Terverifikasi Petugas Pos ✓'
                    : menungguKonfirmasiPos
                      ? 'Menunggu Konfirmasi Petugas...'
                      : 'Belum Scan Pos Keluar'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={mutedText}>Tarif per Jam</span>
                <span className="font-mono font-semibold">
                  {formatRupiah(tiketAktif.estimasi?.tarifPerJam || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={mutedText}>Durasi Live</span>
                <span className="font-mono font-semibold text-[#2F8F68]">
                  {formatLiveDuration(tiketAktif.waktu_masuk_gatein)}
                </span>
              </div>
              {tiketAktif.estimasi?.diskonPersen > 0 && (
                <div className="flex justify-between">
                  <span className={mutedText}>Diskon Akun</span>
                  <span className="font-mono font-bold text-[#2F8F68]">
                    -{tiketAktif.estimasi.diskonPersen}%
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold pt-1 border-t border-white/10">
                <span>Total Pembayaran</span>
                <span className="font-mono text-[#2F8F68]">{formatRupiah(totalTagihan)}</span>
              </div>
            </div>

            {waitingGateInVerif ? (
              <div className="pt-2 space-y-2">
                <GateBarrierVisual
                  status="warning"
                  title="QR, Kode Karcis & Palang Ditahan"
                  subtitle="Menunggu petugas Admin memverifikasi plat nomor secara manual di Pos Gate-In."
                />
                <div className="p-3 rounded-xl border border-dashed border-red-400/50 bg-red-500/10 text-center space-y-1 text-[11px]">
                  <Lock className="w-5 h-5 text-red-400 mx-auto" />
                  <div className="font-bold text-red-400">Karcis & Akses Parkir Belum Terbit</div>
                  <div className={mutedText}>
                    Kode karcis, QR, ID Sementara, dan akses navigasi hanya akan terbuka otomatis setelah petugas Pos Gate-In menekan Verifikasi.
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-2 flex flex-col items-center gap-2.5">
                <TicketQrSvg code={tiketAktif.kode_tiket} size={96} />
                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => onOpenStruk?.(tiketAktif)}
                    className="min-h-[36px] px-2.5 rounded-xl bg-[#263746] hover:bg-[#1b2833] text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
                  >
                    <Receipt className="w-3.5 h-3.5 text-[#D9A928]" />
                    <span>Lihat Struk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTicketStrukPng({
                        tiket: tiketAktif,
                        lokasiNama: lokasiList.find((l) => l.id_lokasi === tiketAktif.id_lokasi)?.nama_lokasi,
                      })
                    }
                    className="min-h-[36px] px-2.5 rounded-xl bg-[#2F8F68]/15 hover:bg-[#2F8F68]/25 border border-[#2F8F68]/40 text-[#2F8F68] text-[11px] font-bold flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Struk</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Aksi Opsional Tap Zona & Scan Pos Gate-Out (Terkunci jika masih Menunggu Verifikasi Gate-In) */}
          {!waitingGateInVerif && (
            <div className="space-y-2">
              {tiketAktif.status_parkir === 'Antre Masuk' && (
                <button
                  type="button"
                  onClick={() => onTapIn(tapInZonaId || arahkanZonaId || rekomendasiZona?.id_zona)}
                  disabled={loading}
                  className="w-full min-h-[38px] rounded-xl bg-sky-600/20 border border-sky-500/40 text-sky-400 text-xs font-bold"
                >
                  Opsional: Tap-In Zona Sekarang (0/2 → 1/2)
                </button>
              )}

              {tiketAktif.status_parkir === 'Terparkir' && (
                <button
                  type="button"
                  onClick={onTapOut}
                  disabled={loading}
                  className="w-full min-h-[38px] rounded-xl bg-[#D9A928]/20 border border-[#D9A928]/45 text-[#D9A928] text-xs font-bold"
                >
                  Opsional: Tap-Out Zona Sekarang (1/2 → 2/2)
                </button>
              )}

              {posScanState === 0 && (
                <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/40 space-y-2 text-xs">
                  <div className="font-bold text-sky-400">
                    Pos Gate-Out: Scan QR atau Tap Kartu sebelum Bayar
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onScanPos(false)}
                      disabled={loading}
                      className="min-h-[38px] px-2 rounded-lg bg-sky-600 text-white font-bold flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Scan QR Pos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onScanPos(true, cardUidInput)}
                      disabled={loading}
                      className="min-h-[38px] px-2 rounded-lg bg-[#263746] text-white border border-sky-400/40 font-bold flex items-center justify-center gap-1.5"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-[#D9A928]" />
                      <span>Tap Kartu Pos</span>
                    </button>
                  </div>
                </div>
              )}

              {menungguKonfirmasiPos && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/45 space-y-1.5 text-xs">
                  <div className="font-bold text-amber-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Menunggu Persetujuan Petugas Pos Gate-Out</span>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                    Scan QR / Tap Kartu Anda sudah dikirim ke dashboard Admin. Pembayaran akan terbuka setelah petugas menekan <strong>Konfirmasi Pos Gate-Out</strong>.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pilihan Pembayaran */}
          <div className={`pt-2 border-t border-white/10 space-y-3 ${waitingGateInVerif ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase text-[#2F8F68]">
                  Pembayaran Digital & Tunai
                </span>
                <span
                  className={
                    sudahScanPos
                      ? 'text-[#2F8F68] font-bold'
                      : menungguKonfirmasiPos
                        ? 'text-sky-400 font-semibold'
                        : 'text-amber-400 font-semibold'
                  }
                >
                  {sudahScanPos ? 'Pos Siap ✓' : menungguKonfirmasiPos ? 'Menunggu Petugas Pos' : 'Wajib Scan Pos'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {['QRIS', 'DANA', 'OVO', 'GoPay', 'Kartu Kredit', 'Tunai Pos'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onMetodeBayarChange(m)}
                    className={`min-h-[36px] rounded-lg text-[11px] font-semibold border ${
                      metodeBayar === m
                        ? 'bg-[#2F8F68] text-white border-[#2F8F68]'
                        : inputBg
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onAttemptPay(metodeBayar)}
                disabled={loading || waitingGateInVerif}
                className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
              >
                Bayar Sekarang via {metodeBayar} ({formatRupiah(totalTagihan)})
              </button>
            </div>

            {/* Pilihan Pembayaran Terpisah: Kartu E-Money / Flazz */}
            <div className={`p-3 rounded-xl border border-[#D9A928]/45 space-y-2 ${inputBg}`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#D9A928] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Bayar Pakai Kartu E-Money / Flazz</span>
                </span>
                <span className="text-[10px] font-mono text-[#D9A928]">Tap Reader</span>
              </div>
              <input
                value={cardUidInput}
                onChange={(e) => setCardUidInput(e.target.value)}
                placeholder="UID Kartu (cth: FLAZZ-8801)"
                className={`w-full min-h-[36px] px-3 rounded-lg border text-xs font-mono uppercase ${cardBg}`}
              />
              <button
                type="button"
                disabled={loading || waitingGateInVerif}
                onClick={() => onAttemptPay('Kartu E-Money / Flazz', cardUidInput)}
                className="w-full min-h-[40px] rounded-xl bg-[#D9A928] text-[#263746] text-xs font-bold flex items-center justify-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Tap & Bayar E-Money / Flazz ({formatRupiah(totalTagihan)})</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={`rounded-2xl p-5 border text-center space-y-3 ${cardBg}`}>
          <UserCheck className="w-8 h-8 text-[#2F8F68] mx-auto" />
          <div className="text-sm font-bold">
            {session?.pengguna?.nama_lengkap || session?.staff?.nama_pemilik || 'Akun Aktif'}
          </div>
          <div className="text-xs text-[#2F8F68] font-semibold">{userRoleBadge}</div>
          <p className={`text-xs ${mutedText}`}>
            Belum ada karcis parkir aktif. Klik Gate-In untuk masuk gerbang parkir.
          </p>
          <button
            type="button"
            onClick={onOpenGateIn}
            className="w-full min-h-[42px] rounded-xl bg-[#2F8F68] text-white text-xs font-bold"
          >
            Masuk Gate-In Sekarang
          </button>
        </div>
      )}

      {riwayatTiket.length > 0 && (
        <div className={`rounded-2xl p-3.5 border space-y-2 ${cardBg}`}>
          <div className="text-xs font-bold">Riwayat Karcis Akun ({riwayatTiket.length})</div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {riwayatTiket.map((r) => (
              <div key={r.id_tiket} className="flex items-center justify-between gap-2 text-[11px] py-1.5 border-b border-white/5 last:border-0">
                <div className="min-w-0">
                  <span className="font-mono font-bold">{r.kode_tiket}</span> · {r.jenis_kendaraan}
                  <div className={mutedText}>{formatWaktu(r.waktu_keluar_gateout)}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right font-mono font-bold text-[#2F8F68]">
                    {formatRupiah(r.total_bayar)}
                    <div className="text-[10px] font-normal">{r.metode_bayar}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenStruk?.(r)}
                    title="Lihat / Unduh Struk Karcis"
                    className="p-1.5 rounded-lg bg-[#2F8F68]/15 text-[#2F8F68] hover:bg-[#2F8F68]/25"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onLogout}
        className={`w-full min-h-[38px] rounded-xl border text-xs font-semibold ${inputBg}`}
      >
        Ganti Akun / Kembali ke Menu Awal
      </button>
    </div>
  );
}
