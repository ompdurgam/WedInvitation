import type { Metadata } from "next";
import Link from "next/link";
import {
  ActionButton,
  ExportLink,
  Filters,
  KIND_LABEL,
  MoreMenu,
  PageHead,
  Pager,
  Pill,
  RemindButton,
  STATE_PILL,
  adminStyles as styles,
  ago,
  date,
  day,
  num,
  pageNo,
  pick,
  str,
  type RawParams,
} from "@/features/admin";
import { adminDeleteSite, adminExtend, adminUnpublish } from "@/features/admin/actions";
import { remindLabel, waNumber } from "@/features/admin/lib/remind";
import { lastReminders, listSitesPage, type SiteFilter } from "@/features/admin/queries";
import { markSitePaid } from "@/features/payments/actions";
import { publicPath } from "@/features/studio";
import { visitStats } from "@/features/visits/server";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Websites & invitations" };

const KINDS = ["", "website", "digital_invite"] as const;
const STATES = ["", "live", "draft", "expired", "expiring"] as const;
const PAID = ["", "yes", "no"] as const;
const SORTS = ["edited", "new", "wedding", "expiry"] as const;

export default async function SitesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const f: SiteFilter = {
    q: str(sp, "q"),
    kind: pick(sp, "kind", KINDS, ""),
    state: pick(sp, "state", STATES, ""),
    paid: pick(sp, "paid", PAID, ""),
    sort: pick(sp, "sort", SORTS, "edited"),
    page: pageNo(sp),
  };
  const data = await listSitesPage(f);
  const [reminded, visits] = await Promise.all([lastReminders(data.rows.map((x) => x.id)), visitStats(data.rows.map((x) => x.id))]);
  const params = { q: f.q, kind: f.kind, state: f.state, paid: f.paid, sort: f.sort === "edited" ? "" : f.sort };
  const filtered = f.q || f.kind || f.state || f.paid;

  return (
    <>
      <PageHead title="Websites & invitations" sub="Every page customers have made. Publish status, payment, expiry and wedding date, with controls.">
        <ExportLink kind="sites" />
      </PageHead>

      <Filters
        action="/admin/sites"
        q={f.q}
        placeholder="Search address, customer or phone"
        selects={[
          { name: "kind", label: "Type", value: f.kind, options: [{ value: "", label: "All types" }, { value: "website", label: "Websites" }, { value: "digital_invite", label: "Invitations" }] },
          {
            name: "state",
            label: "Status",
            value: f.state,
            options: [
              { value: "", label: "Any status" },
              { value: "live", label: "Live" },
              { value: "draft", label: "Draft" },
              { value: "expiring", label: "Going offline in 30 days" },
              { value: "expired", label: "Expired" },
            ],
          },
          { name: "paid", label: "Payment", value: f.paid, options: [{ value: "", label: "Paid or not" }, { value: "yes", label: "Paid" }, { value: "no", label: "Not paid" }] },
          {
            name: "sort",
            label: "Sort",
            value: f.sort,
            options: [
              { value: "edited", label: "Last edited" },
              { value: "new", label: "Newest" },
              { value: "wedding", label: "Wedding date" },
              { value: "expiry", label: "Goes offline first" },
            ],
          },
        ]}
      />
      <div className={styles.resultLine}><span>{num(data.total)} {data.total === 1 ? "page" : "pages"}{filtered ? " match" : ""}</span></div>

      <div className={styles.tableWrap}>
        {data.rows.length === 0 ? (
          <p className={styles.empty}>{filtered ? "Nothing matches these filters." : "No pages yet."}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Page</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Dates</th>
                <th className={styles.num}>Visitors</th>
                <th>Edited</th>
                <th><span className={styles.visuallyHidden}>Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((s) => (
                <tr key={s.id}>
                  <td data-head>
                    <b>{KIND_LABEL[s.kind]}</b>
                    {s.design && <span className={styles.muted}> · {s.design}</span>}
                    <div className={`${styles.mono} ${styles.addr}`} title={s.state === "draft" ? s.slug : publicPath(s.kind, s.slug)}>{s.state === "draft" ? s.slug : publicPath(s.kind, s.slug)}</div>
                  </td>
                  <td data-label="Customer"><Link href={`/admin/customers/${s.ownerId}`} className={styles.strong}>{s.owner ?? s.username}</Link></td>
                  <td data-label="Status"><span className={styles.pills}>{STATE_PILL[s.state]}{s.paidOrderId ? <Pill tone="good">Paid</Pill> : <Pill tone="warn">Not paid</Pill>}</span></td>
                  <td data-label="Wedding">
                    {day(s.weddingDate)}
                    {s.state !== "draft" && <div className={styles.muted}>online until {date(s.expiresAt)}</div>}
                  </td>
                  <td data-label="Visitors" className={styles.num}>
                    {s.state === "draft" ? "—" : (() => { const v = visits.get(s.id); return v?.visitors ? <>{num(v.visitors)}<div className={styles.muted}>{num(v.visitors7)} this week</div></> : "0"; })()}
                  </td>
                  <td data-label="Edited">{ago(s.updatedAt)}</td>
                  <td data-actions>
                    <div className={styles.rowActions}>
                      {waNumber(s.phone) && remindLabel(s.state, s.expiresAt) && <RemindButton siteId={s.id} label={remindLabel(s.state, s.expiresAt)!} remindedAt={reminded.get(s.id)} />}
                      <Link className={`${styles.btnPlain} ${styles.btnSmall}`} href={`/studio/${s.kind === "website" ? "website" : "invitation"}/${s.id}`}>Edit</Link>
                      {s.state === "live" && <a className={`${styles.btnPlain} ${styles.btnSmall}`} href={publicPath(s.kind, s.slug)} target="_blank" rel="noopener noreferrer">View ↗</a>}
                      <MoreMenu>
                        {!s.paidOrderId && <ActionButton menu action={markSitePaid.bind(null, s.id)} label="Mark paid (cash / UPI)" confirm="Record that they paid you directly (cash or UPI)? This unlocks publishing." />}
                        {s.state !== "draft" && <ActionButton menu action={adminExtend.bind(null, s.id)} label="Add 12 months online" busy="Extending…" />}
                        {s.state === "live" && <ActionButton menu action={adminUnpublish.bind(null, s.id)} label="Take offline" confirm="Take this page offline? Guests will no longer see it. The content is kept." />}
                        <ActionButton menu action={adminDeleteSite.bind(null, s.id)} label="Delete page" tone="danger" confirm="Delete this page for good? This can't be undone. Payment records are kept." />
                      </MoreMenu>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager path="/admin/sites" params={params} page={data.page} pages={data.pages} total={data.total} noun={["page", "pages"]} />
    </>
  );
}
