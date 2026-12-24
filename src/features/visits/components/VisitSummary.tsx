import type { VisitStats } from "../server";
import styles from "./visits.module.css";

const n = (v: number) => v.toLocaleString("en-IN");
const dayName = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/**
 * How many guests opened a page: visitors, views, this week, and the last 14 days as small bars.
 * compact: one line, for admin lists.
 */
export function VisitSummary({ stats, live, compact }: { stats: VisitStats | undefined; live: boolean; compact?: boolean }) {
  const s = stats ?? { views: 0, visitors: 0, visitors7: 0, today: 0, days: [] };
  if (compact) {
    return (
      <span className={styles.line}>
        <Eye /> {s.visitors ? `${n(s.visitors)} ${s.visitors === 1 ? "visitor" : "visitors"} · ${n(s.views)} ${s.views === 1 ? "view" : "views"} · ${n(s.visitors7)} this week` : "No visitors yet"}
      </span>
    );
  }
  if (!s.visitors) {
    return (
      <div className={styles.box}>
        <p className={styles.empty}>
          <Eye /> {live ? "No visitors yet. Share your link with family and friends, and you'll see here how many open it." : "Visitors show here once it's published."}
        </p>
      </div>
    );
  }
  const max = Math.max(...s.days.map((d) => d.visitors), 1);
  return (
    <div className={styles.box}>
      <dl className={styles.nums}>
        <div><dt>Visitors</dt><dd>{n(s.visitors)}</dd></div>
        <div><dt>Views</dt><dd>{n(s.views)}</dd></div>
        <div><dt>This week</dt><dd>{n(s.visitors7)}</dd></div>
        <div><dt>Today</dt><dd>{n(s.today)}</dd></div>
      </dl>
      <figure className={styles.spark} aria-label={`Visitors in the last 14 days: ${s.days.map((d) => d.visitors).join(", ")}`}>
        <div className={styles.bars} aria-hidden="true">
          {s.days.map((d) => (
            <span key={d.day} className={styles.slot} title={`${dayName(d.day)}: ${n(d.visitors)} ${d.visitors === 1 ? "visitor" : "visitors"}`}>
              <span className={styles.bar} style={{ height: d.visitors ? `${Math.max(8, (d.visitors / max) * 100)}%` : 0 }} />
            </span>
          ))}
        </div>
        <figcaption>Last 14 days</figcaption>
      </figure>
      <p className={styles.note}>Each person counts once a day. Your own visits aren&apos;t counted.</p>
    </div>
  );
}

function Eye() {
  return (
    <svg className={styles.eye} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
