/**
 * The Overview's date range: presets (7, 30, 90 days, this month, this year) or a custom
 * from–to in Indian time. Pure, so it can be tested without a database.
 */

export const RANGE_PRESETS = [
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
] as const;

export type RangeKey = (typeof RANGE_PRESETS)[number]["key"] | "custom";
export type Bucket = "day" | "week" | "month";

export type Range = {
  key: RangeKey;
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  /** "Last 30 days", "This month", "1 Dec – 24 Dec 2026" */
  label: string;
  /** what the change arrow compares with: "vs previous 30 days" */
  compare: string;
  /** bar size for the charts */
  bucket: Bucket;
  /** the range as Indian dates, for the custom form */
  from: string;
  to: string;
};

const DAY = 86_400_000;
const IST = 5.5 * 3_600_000;
const MAX_DAYS = 3 * 366;
const YMD = /^\d{4}-\d{2}-\d{2}$/;

/** The calendar day in India, as YYYY-MM-DD. */
export const istDay = (d: Date) => new Date(d.getTime() + IST).toISOString().slice(0, 10);

/** Midnight in India at the start of a YYYY-MM-DD day. */
export function istMidnight(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) - IST);
}

function validDay(v: string | undefined): string | null {
  if (!v || !YMD.test(v)) return null;
  const t = istMidnight(v);
  return Number.isNaN(t.getTime()) || istDay(t) !== v ? null : v;
}

const fmt = (ymd: string, withYear: boolean) =>
  new Date(`${ymd}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: withYear ? "numeric" : undefined, timeZone: "UTC" });

const bucketFor = (days: number): Bucket => (days <= 35 ? "day" : days <= 200 ? "week" : "month");

export function resolveRange(raw: { range?: string; from?: string; to?: string }, now = new Date()): Range {
  const today = istDay(now);

  if (raw.range === "custom") {
    let from = validDay(raw.from);
    let to = validDay(raw.to);
    if (from && to) {
      if (from > to) [from, to] = [to, from];
      if (to > today) to = today;
      if (from > today) from = today;
      let start = istMidnight(from);
      const end = new Date(istMidnight(to).getTime() + DAY);
      if (end.getTime() - start.getTime() > MAX_DAYS * DAY) {
        start = new Date(end.getTime() - MAX_DAYS * DAY);
        from = istDay(start);
      }
      const span = end.getTime() - start.getTime();
      const days = Math.round(span / DAY);
      const sameYear = from.slice(0, 4) === to.slice(0, 4);
      return {
        key: "custom",
        start,
        end,
        prevStart: new Date(start.getTime() - span),
        prevEnd: start,
        label: from === to ? fmt(from, true) : `${fmt(from, !sameYear)} – ${fmt(to, true)}`,
        compare: `vs the ${days === 1 ? "day" : `${days} days`} before`,
        bucket: bucketFor(days),
        from,
        to,
      };
    }
    // a half-filled or broken custom range falls back to the default
  }

  if (raw.range === "month" || raw.range === "year") {
    const [y, m] = today.split("-").map(Number);
    const start = istMidnight(raw.range === "month" ? `${today.slice(0, 7)}-01` : `${y}-01-01`);
    const prevStart = raw.range === "month"
      ? istMidnight(m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, "0")}-01`)
      : istMidnight(`${y - 1}-01-01`);
    const prevEnd = new Date(Math.min(prevStart.getTime() + (now.getTime() - start.getTime()), start.getTime()));
    const days = Math.max(1, Math.ceil((now.getTime() - start.getTime()) / DAY));
    return {
      key: raw.range,
      start,
      end: now,
      prevStart,
      prevEnd,
      label: raw.range === "month" ? "This month" : "This year",
      compare: raw.range === "month" ? "vs same point last month" : "vs same point last year",
      bucket: raw.range === "month" ? "day" : bucketFor(Math.max(days, 201)),
      from: istDay(start),
      to: today,
    };
  }

  const n = raw.range === "7" ? 7 : raw.range === "90" ? 90 : 30;
  // whole days in India: today and the n - 1 days before it
  const start = istMidnight(istDay(new Date(now.getTime() - (n - 1) * DAY)));
  return {
    key: String(n) as RangeKey,
    start,
    end: now,
    prevStart: new Date(start.getTime() - n * DAY),
    prevEnd: start,
    label: `Last ${n} days`,
    compare: `vs previous ${n} days`,
    bucket: bucketFor(n),
    from: istDay(start),
    to: today,
  };
}

export type ChartPoint = { key: string; label: string; tip: string; value: number };

/** Axis labels and tooltips for chart buckets keyed by their first day (YYYY-MM-DD). */
export function labelBuckets(rows: { key: string; value: number }[], bucket: Bucket, now = new Date()): ChartPoint[] {
  const today = istDay(now);
  const years = new Set(rows.map((r) => r.key.slice(0, 4)));
  const d = (k: string) => new Date(`${k}T00:00:00Z`);
  const opt = (o: Intl.DateTimeFormatOptions) => (k: string) => d(k).toLocaleDateString("en-IN", { ...o, timeZone: "UTC" });
  const dayMonth = opt({ day: "numeric", month: "short" });
  const monthName = opt({ month: "short" });
  const monthYear = opt({ month: "long", year: "numeric" });
  return rows.map((r, i) => {
    const last = i === rows.length - 1;
    if (bucket === "day") {
      return { ...r, label: dayMonth(r.key), tip: r.key === today ? "Today" : opt({ weekday: "short", day: "numeric", month: "short" })(r.key) };
    }
    if (bucket === "week") {
      return { ...r, label: dayMonth(r.key), tip: last && today >= r.key ? "This week" : `Week of ${dayMonth(r.key)}` };
    }
    const yy = years.size > 1 ? ` ’${r.key.slice(2, 4)}` : "";
    return { ...r, label: `${monthName(r.key)}${yy}`, tip: monthYear(r.key) };
  });
}
