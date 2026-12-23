/**
 * Public addresses. Client-safe.
 *
 *   website     /website/meerawedsarjun14022027
 *   invitation  /invitation/meerawedsarjun14022027
 *
 * Built from both first names and the wedding date (DDMMYYYY). If another couple already
 * has it, "-2", "-3"… is added.
 */
export const COUPLE_SLUG = /^[a-z]{1,20}weds[a-z]{1,20}\d{8}(-\d{1,3})?$/;

/** Lowercase, hyphenated, ASCII only: "Ananya & Kabir" → "ananya-kabir" (draft placeholders). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&|\band\b/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** First name as plain letters: "Meera Kapoor" → "meera", "Zoë" → "zoe". */
const firstName = (name: string) =>
  (name.trim().split(/\s+/)[0] ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]/g, "")
    .slice(0, 20);

export type CoupleSlug = { slug: string; error?: undefined } | { slug?: undefined; error: string };

/** ("Meera", "Arjun", "2027-02-14") → "meerawedsarjun14022027" */
export function coupleSlug(one: string, two: string, date: string): CoupleSlug {
  const a = firstName(one);
  const b = firstName(two);
  if (!a || !b) return { error: "Add both first names in English letters: they make up your web address." };
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!m) return { error: "Add your wedding date: it's part of your web address." };
  return { slug: `${a}weds${b}${m[3]}${m[2]}${m[1]}` };
}

/** "meerawedsarjun14022027-2" → "meerawedsarjun14022027" */
export const baseOf = (slug: string) => slug.replace(/-\d+$/, "");

export const publicPath = (kind: "website" | "digital_invite", slug: string) =>
  kind === "website" ? `/website/${slug}` : `/invitation/${slug}`;
