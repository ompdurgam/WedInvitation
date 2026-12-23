import type { SiteData } from "../types";

export const escapeHtml = (s: string) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Only http(s) links are allowed out of user input. */
export const safeUrl = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : "#");

/** Image sources may be http(s), a data URL from an upload, or a site-relative path. */
export const safeImage = (u: string, baseUrl = "") => {
  const v = u.trim();
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(v)) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("/") && !v.startsWith("//")) return `${baseUrl}${v}`;
  return "";
};

const asDate = (s: string) => new Date(`${s}T00:00`);

export const formatDate = (s: string) =>
  s ? asDate(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "";

export const formatDay = (s: string) =>
  s ? asDate(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";

export const formatTime = (t: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const d = new Date(2000, 0, 1, h, m);
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
};

/** "12 – 14 February 2027", from the first and last event dates. */
export function dateRange(s: SiteData) {
  const dates = s.events.map((e) => e.date).filter(Boolean).sort();
  const first = dates[0] ?? s.date;
  const last = dates[dates.length - 1] ?? s.date;
  if (!first) return "";
  const a = asDate(first);
  const b = asDate(last);
  const month = (d: Date) => d.toLocaleDateString("en-IN", { month: "long" });
  if (first === last) return `${a.getDate()} ${month(a)} ${a.getFullYear()}`;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
  return `${a.getDate()} ${month(a)} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
}

export const calendarLink = (title: string, date: string, time: string, place: string) => {
  const start = `${date.replaceAll("-", "")}T${(time || "00:00").replace(":", "")}00`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${start}&location=${encodeURIComponent(place)}`;
};

export const mapsLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const directionsLink = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
export const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

/** Turns a YouTube or Vimeo link into an embeddable player URL; anything else returns "". */
export function videoEmbed(url: string) {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vimeo = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return "";
}

export const initials = (s: SiteData) => `${(s.p1 || "?").trim()[0] ?? ""}${(s.p2 || "?").trim()[0] ?? ""}`.toUpperCase();

/** JSON that is safe to drop inside a <script> tag. */
export const scriptJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
