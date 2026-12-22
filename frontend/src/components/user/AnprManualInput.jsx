/** * Input manual untuk simulasi ANPR: plat nomor kendaraan yang "dibaca" manual. * Dipisah jadi file terpisah agar bisa diganti dengan ANPR via kamera nanti. */ // Mendukung plat lama 2 huruf belakang (D 1892 AB) dan baru 3 huruf (D 1892 ABC).
const PLAT_REGEX = /^[A-Z]{1,3}\s+\d{4}\s+[A-Z]{2,3}$/;
export function isValidPlatNomor(plat) {
  return PLAT_REGEX.test(String(plat || "").trim());
}
export function AnprManualInput({
  value,
  onChange,
  disabled = false,
  placeholder = "Plat Nomor (cth: D 1892 AB)",
  inputBg = "",
  required = false,
}) {
  // Saat disabled (simulasi sensor gagal), tampilkan kosong seperti sebelumnya. const display = disabled ? '' : (value ?? ''); const invalid = !disabled && display.trim() !== '' && !isValidPlatNomor(display); return ( <div className="space-y-1"> <input disabled={disabled} required={required && !disabled} value={display} onChange={(e) => onChange(e.target.value)} placeholder={disabled ? 'Simulasi: Sensor ANPR Gagal Baca' : placeholder} className={`w-full min-h-[42px] px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`} /> {invalid && ( <div className="text-[10px] text-[#263746]"> Format plat tidak valid. Contoh: D 1892 AB </div> )} </div> );
}
