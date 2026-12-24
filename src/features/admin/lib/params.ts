// Reading the admin pages' filters from the URL. Plain functions, safe on the server and in tests.

export const PAGE_SIZE = 25;

export type Page<T> = { rows: T[]; total: number; page: number; pages: number };

export type RawParams = { [key: string]: string | string[] | undefined };

/** First value of a search param, trimmed and capped. */
export function str(sp: RawParams, key: string, max = 80): string {
  const v = sp[key];
  const first = Array.isArray(v) ? v[0] : v;
  return (first ?? "").trim().slice(0, max);
}

/** A value from a fixed list, or the fallback. */
export function pick<T extends string>(sp: RawParams, key: string, allowed: readonly T[], fallback: T): T {
  const v = str(sp, key);
  return (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

/** Page number: 1 … 10 000. */
export function pageNo(sp: RawParams): number {
  const v = Number.parseInt(str(sp, "page", 6), 10);
  return Number.isFinite(v) && v >= 1 ? Math.min(v, 10000) : 1;
}

/** The same URL with some params changed; empty values are dropped and page resets unless given. */
export function hrefWith(path: string, current: Record<string, string | number>, change: Record<string, string | number>): string {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...current, page: "", ...change })) {
    const s = String(v ?? "");
    if (s && !(k === "page" && s === "1")) next[k] = s;
  }
  const q = new URLSearchParams(next).toString();
  return q ? `${path}?${q}` : path;
}
