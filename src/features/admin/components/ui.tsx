// Small building blocks shared by the admin pages. Server components (no browser code).
import Form from "next/form";
import Link from "next/link";
import { AUDIT_GROUPS } from "@/lib/audit";
import type { EventRow } from "../queries";
import { ago, dateTime } from "../lib/format";
import { hrefWith } from "../lib/params";
import { RANGE_PRESETS, type ChartPoint, type Range } from "../lib/range";
import { remindLabel, waNumber } from "../lib/remind";
import { publicPath } from "@/features/studio";
import styles from "./admin.module.css";

export { styles as adminStyles };

export function PageHead({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={styles.pageHead}>
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className={styles.headActions}>{children}</div>}
    </div>
  );
}

const ICONS = {
  rupee: <><path d="M7 5h10M7 9h10M13 19 7 13h3a4 4 0 0 0 0-8" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></>,
  pages: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  live: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  percent: <><path d="m6 18 12-12" /><circle cx="7" cy="7" r="2.5" /><circle cx="17" cy="17" r="2.5" /></>,
  device: <><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M11 18h2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
} as const;
export type IconName = keyof typeof ICONS;

function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/** The change against the previous period, as a small coloured badge. */
function DeltaBadge({ delta, period, upIsBad }: { delta: number | null | undefined; period?: string; upIsBad?: boolean }) {
  if (delta === undefined) return null;
  if (delta === null) {
    return (
      <span className={styles.deltaWrap}>
        <span className={`${styles.delta} ${upIsBad ? styles.deltaDown : styles.deltaUp}`}>↑ from 0</span>
        {period && <span>{period}</span>}
      </span>
    );
  }
  const tone = delta === 0 ? styles.deltaFlat : (delta > 0) !== !!upIsBad ? styles.deltaUp : styles.deltaDown;
  return (
    <span className={styles.deltaWrap}>
      <span className={`${styles.delta} ${tone}`}>{delta > 0 ? "↑" : delta < 0 ? "↓" : "→"} {Math.abs(delta)}%</span>
      {period && <span>{period}</span>}
    </span>
  );
}

/** A headline number. delta: % change against the previous period (up is good unless upIsBad). */
export function StatTile({ label, value, delta, period = "vs previous 30 days", foot, href, upIsBad, icon }: {
  label: string;
  value: string;
  delta?: number | null;
  period?: string;
  foot?: React.ReactNode;
  href?: string;
  upIsBad?: boolean;
  icon?: IconName;
}) {
  const body = (
    <>
      <div className={styles.tileTop}>
        <div className={styles.tileLabel}>{label}</div>
        {icon && <span className={styles.tileIcon}><Icon name={icon} /></span>}
      </div>
      <div className={styles.tileValue}>{value}</div>
      <div className={styles.tileFoot}>
        {delta !== undefined && <DeltaBadge delta={delta} period={period} upIsBad={upIsBad} />}
        {foot}
      </div>
    </>
  );
  return href ? <Link href={href} className={styles.tile}>{body}</Link> : <div className={styles.tile}>{body}</div>;
}

/** All-time figures in one compact strip. */
export function Glance({ items }: { items: { label: string; value: string; foot?: string; href?: string; icon: IconName }[] }) {
  return (
    <section className={styles.glance} aria-label="All time">
      {items.map((x) => {
        const body = (
          <>
            <span className={styles.glanceIcon}><Icon name={x.icon} /></span>
            <span className={styles.glanceText}>
              <span className={styles.glanceLabel}>{x.label}</span>
              <b>{x.value}</b>
              {x.foot && <small>{x.foot}</small>}
            </span>
          </>
        );
        return x.href ? <Link key={x.label} href={x.href} className={styles.glanceItem}>{body}</Link> : <div key={x.label} className={styles.glanceItem}>{body}</div>;
      })}
    </section>
  );
}

/** Preset chips plus a custom from–to, all plain links and a GET form. */
export function RangePicker({ range, path }: { range: Range; path: string }) {
  return (
    <div className={styles.rangeBar}>
      <nav className={styles.chips} aria-label="Date range">
        {RANGE_PRESETS.map((p) => (
          <Link key={p.key} href={p.key === "30" ? path : `${path}?range=${p.key}`} className={styles.chip} aria-current={range.key === p.key ? "true" : undefined} scroll={false}>
            {p.label}
          </Link>
        ))}
      </nav>
      <details className={styles.custom} open={range.key === "custom" || undefined}>
        <summary className={styles.chip} aria-current={range.key === "custom" ? "true" : undefined}>
          <Icon name="calendar" />
          {range.key === "custom" ? range.label : "Custom"}
        </summary>
        <Form action={path} className={styles.customForm} scroll={false}>
          <input type="hidden" name="range" value="custom" />
          <label>From<input className={styles.field} type="date" name="from" defaultValue={range.from} required /></label>
          <label>To<input className={styles.field} type="date" name="to" defaultValue={range.to} required /></label>
          <button type="submit" className={`${styles.btnPlain} ${styles.btnDark}`}>Apply</button>
        </Form>
      </details>
    </div>
  );
}

/** Round initials for a person in a list. */
export function Avatar({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const text = ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 4;
  return <span className={styles.avatar} data-tone={h} aria-hidden="true">{text}</span>;
}

/** Opens WhatsApp with a ready-written reminder; the console logs that it was sent. */
export function RemindButton({ siteId, label = "Remind", remindedAt }: { siteId: string; label?: string; remindedAt?: Date | null }) {
  return (
    <span className={styles.remind}>
      <a className={styles.btnWa} href={`/admin/remind/${siteId}`} target="_blank" rel="noopener noreferrer" title="Open WhatsApp with a ready-written message">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
        {label}
      </a>
      {remindedAt && <small>Sent {ago(remindedAt)}</small>}
    </span>
  );
}

export type Tone = "good" | "warn" | "bad" | "info" | "neutral";
export function Pill({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={`${styles.pill} ${tone === "neutral" ? "" : styles[tone]}`}>{children}</span>;
}

export const STATE_PILL = {
  live: <Pill tone="good">Live</Pill>,
  draft: <Pill>Draft</Pill>,
  expired: <Pill tone="bad">Expired</Pill>,
} as const;

export const ORDER_PILL: Record<string, React.ReactNode> = {
  paid: <Pill tone="good">Paid</Pill>,
  created: <Pill tone="warn">Not finished</Pill>,
  failed: <Pill tone="bad">Failed</Pill>,
  refunded: <Pill tone="info">Refunded</Pill>,
};

/**
 * One series of weekly columns. Hover or focus a column for its value; the numbers are
 * also in a table under the chart for screen readers and exact reading.
 */
export function ColumnChart({ label, points, format, valueName, keyName = "Period", whole }: { label: string; points: ChartPoint[]; format: (v: number) => string; valueName: string; keyName?: string; whole?: boolean }) {
  const max = Math.max(...points.map((p) => p.value), 0);
  const nice = niceMax(max);
  // counts: an even top, so the middle line is a whole number too
  const top = whole && nice % 2 ? nice + 1 : nice;
  const ticks = [top, top / 2, 0];
  // at most about six labels under the bars, so they never collide
  const every = Math.max(1, Math.ceil(points.length / 6));
  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className={styles.plot} aria-hidden="true">
        {ticks.map((t) => (
          <div key={t} className={styles.grid} style={{ top: `${100 - (t / top) * 100}%` }}>
            <span className={styles.tick}>{format(t)}</span>
          </div>
        ))}
        <div className={styles.bars}>
          {points.map((p) => (
            <div key={p.key} className={styles.slot} tabIndex={0}>
              <div className={styles.bar} style={{ height: `${top ? (p.value / top) * 100 : 0}%` }} />
              <div className={styles.tip}>
                <b>{format(p.value)}</b>
                {p.tip}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.xAxis} aria-hidden="true">
        {Array.from({ length: Math.ceil(points.length / every) }, (_, c) => {
          const chunk = points.slice(c * every, c * every + every);
          // a short last group gets no label, so text never runs past the card
          const text = chunk.length * 2 >= every ? chunk[0].label : "";
          return <span key={chunk[0].key} style={{ flex: chunk.length, textAlign: every === 1 ? "center" : "left" }}>{text}</span>;
        })}
      </div>
      <figcaption className={styles.visuallyHidden}>{label}</figcaption>
      <details className={styles.tableToggle}>
        <summary>Show as table</summary>
        <table className={styles.miniTable}>
          <thead><tr><th>{keyName}</th><th>{valueName}</th></tr></thead>
          <tbody>{points.map((p) => <tr key={p.key}><td>{p.tip}</td><td>{format(p.value)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

/** A round axis top: 0 → 4, 7 → 8, 1234 → 1500, 59900 → 60000 */
function niceMax(v: number): number {
  if (v <= 0) return 4;
  const mag = 10 ** Math.floor(Math.log10(v));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((m) => m * mag >= v) ?? 10;
  const top = step * mag;
  return top < 4 ? 4 : top;
}

/** Horizontal share bars (e.g. revenue by product). */
export function Breakdown({ rows }: { rows: { label: string; value: number; text: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className={styles.empty}>Nothing yet.</p>;
  return (
    <ul className={styles.split}>
      {rows.map((r) => (
        <li key={r.label} className={styles.splitRow}>
          <span>{r.label}</span>
          <span>{r.text}</span>
          <div className={styles.splitTrack} aria-hidden="true"><div className={styles.splitFill} style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

const groupOf = (action: string) => Object.keys(AUDIT_GROUPS).find((k) => action.startsWith(AUDIT_GROUPS[k].prefix)) ?? "other";
const BAD = new Set(["auth.login_failed", "customer.deleted", "site.deleted", "customer.deactivated", "order.refunded", "session.signed_out_all"]);

/** Activity rows: a coloured dot by kind, the line, who and when. */
export function Feed({ events, linkTargets = true }: { events: EventRow[]; linkTargets?: boolean }) {
  if (!events.length) return <p className={styles.empty}>No activity yet. Actions show up here as they happen.</p>;
  return (
    <ul className={`${styles.list} ${styles.feed}`}>
      {events.map((ev) => {
        const href = linkTargets ? targetHref(ev) : null;
        return (
          <li key={ev.id} className={styles.item}>
            <span className={styles.dot} data-k={groupOf(ev.action)} data-bad={BAD.has(ev.action) ? "" : undefined} aria-hidden="true" />
            <div className={styles.itemMain}>
              <div className={styles.feedText}>{href ? <Link href={href} className={styles.strong} style={{ fontWeight: 600 }}>{ev.summary}</Link> : ev.summary}</div>
              <div className={styles.feedMeta}>
                <time dateTime={new Date(ev.createdAt).toISOString()} title={dateTime(ev.createdAt)}>{ago(ev.createdAt)}</time>
                {" · "}
                {ev.actorRole === "system" ? "System" : `${ev.actorLabel ?? "deleted user"}${ev.actorRole === "admin" ? " (admin)" : ""}`}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function targetHref(ev: EventRow): string | null {
  if (!ev.targetId) return null;
  if (ev.targetType === "user" && ev.action !== "customer.deleted") return `/admin/customers/${ev.targetId}`;
  if (ev.targetType === "order") return `/admin/orders?q=${encodeURIComponent(ev.targetId.slice(0, 8))}`;
  return null;
}

type Option = { value: string; label: string };

/** GET filter bar: search box and dropdowns. Works without JavaScript; with it, navigates in place. */
export function Filters({ action, q, placeholder, selects }: { action: string; q: string; placeholder: string; selects: { name: string; label: string; value: string; options: Option[] }[] }) {
  return (
    <Form action={action} className={styles.filters} role="search">
      <input className={`${styles.field} ${styles.search}`} type="search" name="q" defaultValue={q} placeholder={placeholder} aria-label="Search" maxLength={80} />
      {selects.map((s) => (
        <select key={s.name} className={styles.field} name={s.name} defaultValue={s.value} aria-label={s.label}>
          {s.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ))}
      <div className={styles.filterBtns}>
        <button type="submit" className={`${styles.btnPlain} ${styles.btnDark}`}>Apply</button>
        <Link href={action} className={styles.btnPlain}>Clear</Link>
      </div>
    </Form>
  );
}

export function Pager({ path, params, page, pages, total, noun }: { path: string; params: Record<string, string | number>; page: number; pages: number; total: number; noun: [string, string] }) {
  if (total === 0) return null;
  return (
    <nav className={styles.pager} aria-label="Pages">
      <Link className={styles.btnPlain} href={hrefWith(path, params, { page: page - 1 })} aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : undefined}>← Previous</Link>
      <span>Page {page} of {pages} · {total.toLocaleString("en-IN")} {total === 1 ? noun[0] : noun[1]}</span>
      <Link className={styles.btnPlain} href={hrefWith(path, params, { page: page + 1 })} aria-disabled={page >= pages} tabIndex={page >= pages ? -1 : undefined}>Next →</Link>
    </nav>
  );
}

export function ExportLink({ kind, label = "Export CSV" }: { kind: "customers" | "sites" | "orders" | "activity"; label?: string }) {
  return (
    <a className={styles.btnPlain} href={`/admin/export/${kind}`} download>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ marginRight: 6 }}>
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
      </svg>
      {label}
    </a>
  );
}

/**
 * The quick links on a page row: a WhatsApp reminder when one is due and the customer has a phone,
 * Edit in the builder, and View once it is live.
 */
export function SiteLinks({ site, phone, remindedAt, dark = false }: {
  site: { id: string; kind: "website" | "digital_invite"; slug: string; state: "live" | "draft" | "expired"; expiresAt: Date | null };
  phone: string | null;
  remindedAt?: Date | null;
  dark?: boolean;
}) {
  const remind = waNumber(phone) ? remindLabel(site.state, site.expiresAt) : null;
  return (
    <>
      {remind && <RemindButton siteId={site.id} label={remind} remindedAt={remindedAt} />}
      <Link className={`${styles.btnPlain} ${styles.btnSmall}${dark ? ` ${styles.btnDark}` : ""}`} href={`/studio/${site.kind === "website" ? "website" : "invitation"}/${site.id}`}>Edit</Link>
      {site.state === "live" && <a className={`${styles.btnPlain} ${styles.btnSmall}`} href={publicPath(site.kind, site.slug)} target="_blank" rel="noopener noreferrer">View ↗</a>}
    </>
  );
}
