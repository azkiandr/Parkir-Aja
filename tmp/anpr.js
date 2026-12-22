import { jsx, jsxs } from "react/jsx-runtime";
const PLAT_REGEX = /^[A-Z]{1,3}\s+\d{4}\s+[A-Z]{3}$/;
export function isValidPlatNomor(plat) {
  return PLAT_REGEX.test(String(plat || "").trim());
}
export function AnprManualInput({
  value,
  onChange,
  disabled = false,
  placeholder = "Plat Nomor (cth: D 1892 AB)",
  inputBg = "",
  required = false
}) {
  const display = disabled ? "" : value ?? "";
  const invalid = !disabled && display.trim() !== "" && !isValidPlatNomor(display);
  return /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        disabled,
        required: required && !disabled,
        value: display,
        onChange: (e) => onChange(e.target.value),
        placeholder: disabled ? "Simulasi: Sensor ANPR Gagal Baca" : placeholder,
        className: `w-full min-h-[42px] px-3 rounded-xl border text-xs font-mono uppercase ${inputBg}`
      }
    ),
    invalid && /* @__PURE__ */ jsx("div", { className: "text-[10px] text-red-500", children: "Format plat tidak valid. Contoh: D 1892 AB" })
  ] });
}
