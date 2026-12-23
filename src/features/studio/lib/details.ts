import type { InviteData } from "@/features/digital-invite/lib/types";
import type { SiteData } from "@/features/website-builder/lib/types";

/** One line of the "check your details" list shown before publishing; an empty value is flagged. */
export type Detail = { label: string; value: string };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "2027-02-14" → "Sunday, 14 February 2027" (no time zone shifts: the date is read as written). */
export function longDate(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd);
  if (!m) return "";
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const day = new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
  if (mo < 1 || mo > 12 || !Number.isFinite(day)) return "";
  return `${DAYS[day]}, ${d} ${MONTHS[mo - 1]} ${y}`;
}

/** "18:30" → "6:30 pm" */
function clock(hm: string): string {
  const m = /^(\d{2}):(\d{2})$/.exec(hm);
  if (!m) return "";
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "am" : "pm"}`;
}

const names = (a: string, b: string) => (a.trim() && b.trim() ? `${a.trim()} & ${b.trim()}` : "");

export function websiteDetails(d: SiteData): Detail[] {
  return [
    { label: "Couple", value: names(d.p1, d.p2) },
    { label: "Wedding date", value: longDate(d.date) },
    { label: "City", value: d.city.trim() },
    { label: "Venue", value: [d.venueName, d.venueAddress].map((s) => s.trim()).filter(Boolean).join(", ") },
  ];
}

export function inviteDetails(d: InviteData): Detail[] {
  const [date, time] = d.date.split("T");
  const when = longDate(date ?? "");
  return [
    { label: "Couple", value: names(d.one, d.two) },
    { label: "Date & time", value: when && time ? `${when}, ${clock(time)}` : when },
    ...(d.places.length
      ? d.places.map((p) => ({ label: p.title.trim() || "Venue", value: [p.name, p.address].map((s) => s.trim()).filter(Boolean).join(", ") }))
      : [{ label: "Venue", value: "" }]),
  ];
}
