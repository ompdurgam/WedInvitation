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

      <div className={styles.dashRow}>
        <section className={styles.panel} aria-labelledby="follow-h">
          <div className={styles.panelHead}>
            <div>
              <h2 id="follow-h">Follow up</h2>
              <p className={styles.sub}>Working on a page but haven&apos;t paid</p>
            </div>
            <Link href="/admin/sites?state=draft&paid=no">See all</Link>
          </div>
          {d.unpaid.length === 0 ? (
            <p className={styles.empty}>Nobody right now.</p>
          ) : (
            <ul className={styles.list}>
              {d.unpaid.map((x) => (
                <li key={x.id} className={`${styles.item} ${styles.clickRow}`}>
                  <Avatar name={x.owner ?? x.username} />
                  <div className={styles.itemMain}>
                    <Link href={`/admin/customers/${x.ownerId}`} className={styles.rowLink}>{x.owner ?? x.username}</Link>
                    <small>{KIND_LABEL[x.kind]} · edited {ago(x.updatedAt)}</small>
                  </div>
                  {waNumber(x.phone) ? <RemindButton siteId={x.id} label="Nudge" remindedAt={x.remindedAt} /> : <span className={styles.noPhone}>No phone</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className={styles.stack}>
          <section className={styles.panel} aria-labelledby="exp-h">
            <div className={styles.panelHead}>
              <div>
                <h2 id="exp-h">Going offline soon</h2>
                <p className={styles.sub}>Live pages ending in the next 30 days</p>
              </div>
              <Link href="/admin/sites?state=expiring&sort=expiry">See all</Link>
            </div>
            {d.expiring.length === 0 ? (
              <p className={styles.empty}>No live page runs out in the next 30 days.</p>
            ) : (
              <ul className={styles.list}>
                {d.expiring.map((x) => (
                  <li key={x.id} className={`${styles.item} ${styles.clickRow}`}>
                    <Avatar name={x.owner ?? x.username} />
                    <div className={styles.itemMain}>
                      <Link href={`/admin/customers/${x.ownerId}`} className={styles.rowLink}>{x.owner ?? x.username}</Link>
                      <small>{KIND_LABEL[x.kind]} · ends in {daysUntil(x.expiresAt!)} days</small>
                    </div>
                    {waNumber(x.phone) ? <RemindButton siteId={x.id} remindedAt={x.remindedAt} /> : <span className={styles.noPhone}>No phone</span>}
                  </li>
                ))}
              </ul>
            )}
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
          <div className={styles.panelHead}>
            <div>
              <h2 id="wed-h">Weddings coming up</h2>
              <p className={styles.sub}>Next 45 days</p>
            </div>
            <Link href="/admin/sites?sort=wedding">See all</Link>
          </div>
          {d.upcoming.length === 0 ? (
            <p className={styles.empty}>No weddings in the next 45 days.</p>
          ) : (
            <ul className={styles.list}>
              {d.upcoming.map((x) => (
                <li key={x.id} className={`${styles.item} ${styles.clickRow}`}>
                  <Avatar name={x.owner ?? x.username} />
                  <div className={styles.itemMain}>
                    <Link href={`/admin/customers/${x.ownerId}`} className={styles.rowLink}>{x.owner ?? x.username}</Link>
                    <small>{KIND_LABEL[x.kind]} · {x.slug}</small>
                  </div>
                  <div className={styles.itemEnd}>{day(x.weddingDate)}</div>
                </li>
              ))}
            </ul>
          )}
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
