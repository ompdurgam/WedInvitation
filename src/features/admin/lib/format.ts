// Number, money and date formatting for the admin console (Indian English).

/** 59900 paise → "₹599"; 12345600 → "₹1,23,456" */
export const rupees = (paise: number) => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;

/** Short money for tiles and axes: ₹950, ₹12.4K, ₹3.2L, ₹1.1Cr */
export function rupeesShort(paise: number): string {
  const r = paise / 100;
  if (r >= 1e7) return `₹${trim(r / 1e7)}Cr`;
  if (r >= 1e5) return `₹${trim(r / 1e5)}L`;
  if (r >= 1e3) return `₹${trim(r / 1e3)}K`;
  return `₹${Math.round(r)}`;
}
const trim = (v: number) => (v >= 100 ? Math.round(v).toString() : v.toFixed(1).replace(/\.0$/, ""));

export const num = (v: number) => v.toLocaleString("en-IN");

/** Change against the previous period, in whole percent; null when there's nothing to compare with. */
export function delta(now: number, before: number): number | null {
  if (before <= 0) return now > 0 ? null : 0;
  return Math.round(((now - before) / before) * 100);
}

export const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

const TZ = "Asia/Kolkata";

export const date = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }) : "—";

export const dateTime = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: TZ }) : "—";

/** "YYYY-MM-DD" wedding date → "14 Feb 2027" without time-zone shifts. */
export const day = (ymd: string | null | undefined) => {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "—";
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

/** "3 min ago", "5 h ago", "yesterday", then a date. */
export function ago(d: Date | string | null | undefined, now = Date.now()): string {
  if (!d) return "Never";
  const s = Math.max(0, Math.round((now - new Date(d).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 2 * 86400) return "yesterday";
  if (s < 30 * 86400) return `${Math.floor(s / 86400)} days ago`;
  return date(d);
}

/** Days from today until a date (negative when past). */
export const daysUntil = (d: Date | string, now = Date.now()) => Math.ceil((new Date(d).getTime() - now) / 86400000);

export const PRODUCT_LABEL: Record<string, string> = {
  website: "Website",
  digital_invite: "Digital invitation",
  combo: "Website + invitation",
  invitation_card: "Invitation card",
};
export const KIND_LABEL: Record<string, string> = { website: "Website", digital_invite: "Invitation" };

/** A browser's user-agent → "Chrome on Android" */
export function device(ua: string | null | undefined): string {
  if (!ua) return "Unknown device";
  const os = /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? "iPad" : "iPhone") : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return os ? `${browser} on ${os}` : browser;
}
