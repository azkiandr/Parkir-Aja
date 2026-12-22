const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

// QR ParkirAja selalu berisi URL web, bukan sekadar kode teks.
// Kamera HP biasa akan membuka link ini langsung ke browser.
// Set VITE_PUBLIC_URL ke IP/domain yang bisa diakses HP (contoh: http://192.168.1.5:3001)
// kalau demo tidak dijalankan di localhost yang sama.
export function buildQrLink(code, kind = "tiket") {
  const raw = String(code || "").trim();
  if (!raw || /^https?:\/\//i.test(raw)) return raw;
  const base = (
    import.meta.env.VITE_PUBLIC_URL ||
    (typeof window !== "undefined" ? window.location.origin : "")
  ).replace(/\/$/, "");
  if (!base) return raw;
  const param = kind === "id" ? "id" : "qr";
  return `${base}/?${param}=${encodeURIComponent(raw)}`;
}

// Terima baik QR lama (teks kode) maupun QR baru (URL).
export function parseQrText(text) {
  const raw = String(text || "").trim();
  if (!raw) return { kind: "tiket", code: "" };
  const isHttpUrl = /^https?:\/\//i.test(raw);
  try {
    const url = new URL(
      raw,
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost",
    );
    const qr = url.searchParams.get("qr");
    if (qr) return { kind: "tiket", code: decodeURIComponent(qr).trim() };
    const id = url.searchParams.get("id");
    if (id) return { kind: "id", code: decodeURIComponent(id).trim() };
    // URL web biasa (bukan link QR ParkirAja) jangan diperlakukan sebagai kode tiket.
    if (isHttpUrl) return { kind: "tiket", code: "" };
  } catch {
    // bukan URL — perlakukan sebagai kode lama
  }
  // Jangan pernah menganggap URL http(s) biasa sebagai kode tiket.
  if (isHttpUrl) return { kind: "tiket", code: "" };
  return { kind: "tiket", code: raw };
}

// QR Zona untuk Tap In / Tap Out: "PARKIRAJA-ZONA:<id>" atau URL "?zona=<id>".
export function parseZonaQr(text) {
  const raw = String(text || "").trim();
  const m = raw.match(/^PARKIRAJA-ZONA:(\d+)$/i);
  if (m) return Number(m[1]);
  try {
    const url = new URL(
      raw,
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost",
    );
    const z = url.searchParams.get("zona");
    if (z && /^\d+$/.test(z)) return Number(z);
  } catch {
    // bukan URL
  }
  return null;
}

// Dipakai saat halaman dibuka dari QR yang discan kamera HP.
export function readPublicLink() {
  if (typeof window === "undefined") return null;
  return parseQrText(window.location.href);
}

export async function apiFetch(url, options = {}, token) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const targetUrl = url.startsWith("http") ? url : `${API_BASE}${url}`;
  const res = await fetch(targetUrl, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Terjadi kesalahan (${res.status})`);
  }
  return data;
}

export function formatRupiah(nominal) {
  return `Rp ${Number(nominal || 0).toLocaleString("id-ID")}`;
}

export function formatWaktu(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
