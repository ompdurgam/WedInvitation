/** User ID rules. No Node imports, so client forms can use them too. */
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,31}$/;

/** Suggests a User ID from a name: "Ananya & Kabir" → "ananya.kabir". */
export function suggestUsername(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&|\band\b/g, " ")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 28);
  return base.length >= 3 ? base : `${base || "guest"}.${Math.floor(100 + Math.random() * 900)}`;
}
