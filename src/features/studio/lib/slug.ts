/**
 * Public addresses. Client-safe.
 *
 *   website     /website/meera-weds-arjun
 *   invitation  /invitation/meera-weds-arjun
 *
 * Built from both first names. If another couple already has it, the wedding date is added
 * (meera-weds-arjun-14022027), then "-2", "-3"… Pages published before this format
 * (meerawedsarjun14022027) keep working at their old address.
 */
const NEW_FORMAT = /^[a-z]{1,20}-weds-[a-z]{1,20}(-\d{8})?(-\d{1,3})?$/;
const OLD_FORMAT = /^[a-z]{1,20}weds[a-z]{1,20}\d{8}(-\d{1,3})?$/;
export const COUPLE_SLUG = { test: (s: string) => NEW_FORMAT.test(s) || OLD_FORMAT.test(s) };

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

export type CoupleSlug =
  | {
      /** first choice: "meera-weds-arjun" */
      slug: string;
      /** with the wedding date, used when the first choice is taken: "meera-weds-arjun-14022027" */
      dated?: string;
      /** the address format used before: "meerawedsarjun14022027" (still valid for pages published then) */
      legacy?: string;
      error?: undefined;
    }
  | { slug?: undefined; dated?: undefined; legacy?: undefined; error: string };

/** ("Meera", "Arjun", "2027-02-14") → { slug: "meera-weds-arjun", dated: "meera-weds-arjun-14022027", … } */
export function coupleSlug(one: string, two: string, date: string): CoupleSlug {
  const a = firstName(one);
  const b = firstName(two);
  if (!a || !b) return { error: "Add both first names in English letters: they make up your web address." };
  const slug = `${a}-weds-${b}`;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!m) return { slug };
  const ddmmyyyy = `${m[3]}${m[2]}${m[1]}`;
  return { slug, dated: `${slug}-${ddmmyyyy}`, legacy: `${a}weds${b}${ddmmyyyy}` };
}

/** Addresses to try, in order: first choice, then with the date, then numbered. */
export function* slugCandidates(c: { slug: string; dated?: string }): Generator<string> {
  yield c.slug;
  if (c.dated) yield c.dated;
  const base = c.dated ?? c.slug;
  for (let n = 2; n < 1000; n++) yield `${base}-${n}`;
}

/**
 * Whether a page's current address still fits these names and date (any of its forms),
 * so a live page keeps its address when it's published again.
 */
export function slugFits(address: string, c: { slug: string; dated?: string; legacy?: string }): boolean {
  return [c.slug, c.dated, c.legacy].some(
    (base) => !!base && (address === base || (address.startsWith(`${base}-`) && /^\d{1,3}$/.test(address.slice(base.length + 1)))),
  );
}

export const publicPath = (kind: "website" | "digital_invite", slug: string) =>
  kind === "website" ? `/website/${slug}` : `/invitation/${slug}`;
