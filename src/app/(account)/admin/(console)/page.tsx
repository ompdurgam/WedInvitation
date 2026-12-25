import type { Metadata } from "next";
import Link from "next/link";
import {
  Avatar,
  Breakdown,
  ColumnChart,
  Feed,
  Glance,
  KIND_LABEL,
  PRODUCT_LABEL,
  PageHead,
  RangePicker,
  RemindButton,
  StatTile,
  adminStyles as styles,
  ago,
  day,
  daysUntil,
  delta,
  num,
  pct,
  rupees,
  rupeesShort,
  str,
  type RawParams,
} from "@/features/admin";
import { labelBuckets, resolveRange } from "@/features/admin/lib/range";
import { waNumber } from "@/features/admin/lib/remind";
import { getOverview } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Overview" };

const BAR = { day: "day", week: "week", month: "month" } as const;

/** The admin's home: business numbers for a chosen range, what needs attention, latest activity. */
export default async function AdminOverview({ searchParams }: { searchParams: Promise<RawParams> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const range = resolveRange({ range: str(sp, "range"), from: str(sp, "from"), to: str(sp, "to") });
  const d = await getOverview(range);
  const hour = Number(new Date().toLocaleString("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const avgOrder = d.money.paidOrders ? d.money.revenue / d.money.paidOrders : 0;
  const revenue = labelBuckets(d.revenueSeries, range.bucket);
  const signups = labelBuckets(d.signupSeries, range.bucket);
  const visitors = labelBuckets(d.visitorSeries, range.bucket);
  const per = BAR[range.bucket];
  const lower = range.label.charAt(0).toLowerCase() + range.label.slice(1);

  return (
    <>
      <PageHead title="Overview" sub={`${hello}, ${admin.name?.split(" ")[0] ?? admin.username}. Here's how the business is doing.`}>
        <Link href="/admin/customers?new=1" className={`${styles.btnPlain} ${styles.btnDark}`}>+ New customer</Link>
      </PageHead>

      <RangePicker range={range} path="/admin" />

      {(d.expiring.length > 0 || d.money.abandoned30 > 0 || d.people.neverChanged > 0) && (
        <div className={styles.alerts}>
          {d.expiring.length > 0 && (
            <Link href="/admin/sites?state=expiring&sort=expiry" className={`${styles.alert} ${styles.alertWarn}`}>
              <b>{d.expiring.length}</b> live {d.expiring.length === 1 ? "page goes" : "pages go"} offline within 30 days →
            </Link>
          )}
          {d.money.abandoned30 > 0 && (
            <Link href="/admin/orders?status=created&range=30" className={`${styles.alert} ${styles.alertBad}`}>
              <b>{d.money.abandoned30}</b> {d.money.abandoned30 === 1 ? "checkout" : "checkouts"} started but not paid (30 days) →
            </Link>
          )}
          {d.people.neverChanged > 0 && (
            <Link href="/admin/customers?status=pending" className={`${styles.alert} ${styles.alertInfo}`}>
              <b>{d.people.neverChanged}</b> {d.people.neverChanged === 1 ? "customer hasn't" : "customers haven't"} signed in with their new login yet →
            </Link>
          )}
        </div>
      )}

      <div className={styles.tiles}>
        <StatTile icon="rupee" label="Revenue" value={rupeesShort(d.money.revenueR)} delta={delta(d.money.revenueR, d.money.revenuePrevR)} period={range.compare} href="/admin/orders?status=paid" />
        <StatTile icon="receipt" label="Paid orders" value={num(d.money.paidR)} delta={delta(d.money.paidR, d.money.paidPrevR)} period={range.compare} href="/admin/orders?status=paid" />
        <StatTile icon="users" label="New customers" value={num(d.people.newR)} delta={delta(d.people.newR, d.people.prevR)} period={range.compare} href="/admin/customers?sort=new" />
        <StatTile icon="pages" label="Pages made" value={num(d.pages.newR)} delta={delta(d.pages.newR, d.pages.prevR)} period={range.compare} href="/admin/sites?sort=new" />
      </div>

      <Glance
        items={[
          { icon: "rupee", label: "Revenue, all time", value: rupees(d.money.revenue), foot: `${num(d.money.paidOrders)} orders · avg ${rupees(avgOrder)}`, href: "/admin/orders?status=paid" },
          { icon: "users", label: "Customers", value: num(d.people.total), foot: `${num(d.people.seen7)} seen this week`, href: "/admin/customers" },
          { icon: "live", label: "Pages live now", value: num(d.pages.live), foot: `of ${num(d.pages.total)} made`, href: "/admin/sites?state=live" },
          { icon: "percent", label: "Pages paid for", value: `${pct(d.pages.paid, d.pages.total)}%`, foot: `${num(d.pages.paid)} of ${num(d.pages.total)}`, href: "/admin/sites?paid=no" },
          { icon: "eye", label: "Guest visitors", value: num(d.visits.total), foot: `${num(d.visits.today)} today`, href: "/admin/sites?state=live&sort=visitors" },
          { icon: "device", label: "Signed in now", value: num(d.sessions), foot: "open sessions", href: "/admin/security" },
        ]}
      />

      <div className={`${styles.cols} ${styles.cols2}`}>
        <section className={styles.panel} aria-labelledby="rev-h">
          <div className={styles.panelHead}>
            <div>
              <h2 id="rev-h">Revenue per {per}</h2>
              <p className={styles.sub}>Paid orders, {lower}</p>
              <span className={styles.chartTotal}>{rupees(d.money.revenueR)}</span>
            </div>
            <Link href="/admin/orders?status=paid">All payments</Link>
          </div>
          <ColumnChart label={`Revenue per ${per}, ${lower}`} points={revenue} format={rupeesShort} valueName="Revenue" keyName={per[0].toUpperCase() + per.slice(1)} />
        </section>
        <section className={styles.panel} aria-labelledby="sign-h">
          <div className={styles.panelHead}>
            <div>
              <h2 id="sign-h">New customers per {per}</h2>
              <p className={styles.sub}>Sign-ups and accounts you made, {lower}</p>
              <span className={styles.chartTotal}>{num(d.people.newR)}</span>
            </div>
            <Link href="/admin/customers?sort=new">All customers</Link>
          </div>
          <ColumnChart label={`New customers per ${per}, ${lower}`} points={signups} format={num} whole valueName="New customers" keyName={per[0].toUpperCase() + per.slice(1)} />
        </section>
      </div>

      <div className={`${styles.cols} ${styles.cols2}`}>
        <section className={styles.panel} aria-labelledby="vis-h">
          <div className={styles.panelHead}>
            <div>
              <h2 id="vis-h">Guest visitors per {per}</h2>
              <p className={styles.sub}>People opening couples&apos; websites and invitations, {lower}</p>
              <span className={styles.chartTotal}>{num(d.visits.visitorsR)}</span>
              <span className={styles.chartDelta}>{visitDelta(d.visits.visitorsR, d.visits.prevR, range.compare)}</span>
            </div>
            <Link href="/admin/sites?state=live&sort=visitors">By page</Link>
          </div>
          <ColumnChart label={`Guest visitors per ${per}, ${lower}`} points={visitors} format={num} whole valueName="Visitors" keyName={per[0].toUpperCase() + per.slice(1)} />
          <p className={styles.note}>{num(d.visits.viewsR)} views across {num(d.visits.pagesR)} {d.visits.pagesR === 1 ? "page" : "pages"}. Each person counts once a day per page; couples and admins aren&apos;t counted.</p>
        </section>
        <section className={styles.panel} aria-labelledby="top-h">
          <PanelHead id="top-h" title="Most visited pages" sub={range.label} href="/admin/sites?state=live&sort=visitors" />
          <PeopleList
            rows={d.topPages}
            empty="No guest visits in this range yet."
            detail={(x) => `${KIND_LABEL[x.kind]} · ${x.slug}`}
            end={(x) => <div className={styles.itemEnd}><b>{num(x.visitors)}</b> <span className={styles.muted}>{x.visitors === 1 ? "visitor" : "visitors"}</span></div>}
          />
        </section>
      </div>

      <div className={styles.dashRow}>
        <section className={styles.panel} aria-labelledby="follow-h">
          <PanelHead id="follow-h" title="Follow up" sub="Working on a page but haven't paid" href="/admin/sites?state=draft&paid=no" />
          <PeopleList rows={d.unpaid} empty="Nobody right now." detail={(x) => `${KIND_LABEL[x.kind]} · edited ${ago(x.updatedAt)}`} end={(x) => <Remind x={x} label="Nudge" />} />
        </section>
        <div className={styles.stack}>
          <section className={styles.panel} aria-labelledby="exp-h">
            <PanelHead id="exp-h" title="Going offline soon" sub="Live pages ending in the next 30 days" href="/admin/sites?state=expiring&sort=expiry" />
            <PeopleList rows={d.expiring} empty="No live page runs out in the next 30 days." detail={(x) => `${KIND_LABEL[x.kind]} · ends in ${daysUntil(x.expiresAt!)} days`} end={(x) => <Remind x={x} />} />
          </section>
          <section className={styles.panel} aria-labelledby="prod-h">
            <div className={styles.panelHead}>
              <div>
                <h2 id="prod-h">Revenue by product</h2>
                <p className={styles.sub}>{range.label}</p>
              </div>
            </div>
            <Breakdown rows={d.byProduct.map((r) => ({ label: PRODUCT_LABEL[r.product] ?? r.product, value: r.amount, text: `${rupees(r.amount)} · ${r.orders} ${r.orders === 1 ? "order" : "orders"}` }))} />
            {d.money.manual > 0 && <p className={styles.note}>{d.money.manual} of these {d.money.manual === 1 ? "was" : "were"} cash or direct UPI that you recorded by hand.</p>}
          </section>
        </div>
        <section className={styles.panel} aria-labelledby="wed-h">
          <PanelHead id="wed-h" title="Weddings coming up" sub="Next 45 days" href="/admin/sites?sort=wedding" />
          <PeopleList rows={d.upcoming} empty="No weddings in the next 45 days." detail={(x) => `${KIND_LABEL[x.kind]} · ${x.slug}`} end={(x) => <div className={styles.itemEnd}>{day(x.weddingDate)}</div>} />
        </section>
      </div>

      <div className={styles.feedWide}>
        <section className={styles.panel} aria-labelledby="act-h">
          <div className={styles.panelHead}>
            <h2 id="act-h">Latest activity</h2>
            <Link href="/admin/activity">Full log</Link>
          </div>
          <Feed events={d.recent} />
        </section>
      </div>
    </>
  );
}

/** "+12% vs previous 30 days", or nothing when there's nothing to compare. */
function visitDelta(now: number, before: number, period: string) {
  if (!before) return now ? `New ${period.replace(/^vs /, "since ")}` : "";
  const change = Math.round(((now - before) / before) * 100);
  return `${change > 0 ? "+" : ""}${change}% ${period}`;
}

/** The heading row of an overview panel, with its "See all" link. */
function PanelHead({ id, title, sub, href }: { id: string; title: string; sub: string; href: string }) {
  return (
    <div className={styles.panelHead}>
      <div>
        <h2 id={id}>{title}</h2>
        <p className={styles.sub}>{sub}</p>
      </div>
      <Link href={href}>See all</Link>
    </div>
  );
}

type Person = { id: string; ownerId: string; owner: string | null; username: string };

/** A list of customers; tapping a row opens that customer. */
function PeopleList<T extends Person>({ rows, empty, detail, end }: { rows: T[]; empty: string; detail: (x: T) => string; end: (x: T) => React.ReactNode }) {
  if (rows.length === 0) return <p className={styles.empty}>{empty}</p>;
  return (
    <ul className={styles.list}>
      {rows.map((x) => (
        <li key={x.id} className={`${styles.item} ${styles.clickRow}`}>
          <Avatar name={x.owner ?? x.username} />
          <div className={styles.itemMain}>
            <Link href={`/admin/customers/${x.ownerId}`} className={styles.rowLink}>{x.owner ?? x.username}</Link>
            <small>{detail(x)}</small>
          </div>
          {end(x)}
        </li>
      ))}
    </ul>
  );
}

/** WhatsApp reminder button, or a note when the customer has no phone number. */
function Remind({ x, label }: { x: { id: string; phone: string | null; remindedAt: React.ComponentProps<typeof RemindButton>["remindedAt"] }; label?: string }) {
  return waNumber(x.phone) ? <RemindButton siteId={x.id} label={label} remindedAt={x.remindedAt} /> : <span className={styles.noPhone}>No phone</span>;
}
