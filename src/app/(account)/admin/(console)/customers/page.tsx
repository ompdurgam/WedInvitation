import type { Metadata } from "next";
import Link from "next/link";
import { CreateCustomerForm, accountStyles } from "@/features/accounts";
import {
  ExportLink,
  Filters,
  PageHead,
  Pager,
  Pill,
  adminStyles as styles,
  hrefWith,
  ago,
  date,
  num,
  pageNo,
  pick,
  rupees,
  str,
  type RawParams,
} from "@/features/admin";
import { listCustomersPage, type CustomerFilter } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Customers" };

const STATUSES = ["", "active", "off", "new", "paying", "idle", "pending"] as const;
const SORTS = ["new", "old", "name", "seen", "revenue"] as const;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const f: CustomerFilter = { q: str(sp, "q"), status: pick(sp, "status", STATUSES, ""), sort: pick(sp, "sort", SORTS, "new"), page: pageNo(sp) };
  const data = await listCustomersPage(f);
  const params = { q: f.q, status: f.status, sort: f.sort === "new" ? "" : f.sort };
  const openNew = str(sp, "new") === "1";

  return (
    <>
      <PageHead title="Customers" sub="Everyone with an account: find them, edit details, reset logins, see what they've made and paid.">
        <ExportLink kind="customers" />
        {!openNew && <Link href={hrefWith("/admin/customers", params, { new: 1 })} className={`${styles.btnPlain} ${styles.btnDark}`}>+ New customer</Link>}
      </PageHead>

      {/* the list takes the full width; the new-customer form opens beside it (above it on phones) */}
      <div className={openNew ? `${styles.cols} ${styles.colsSide}` : undefined}>
        <div style={{ minWidth: 0 }}>
          <Filters
            action="/admin/customers"
            q={f.q}
            placeholder="Search name, User ID, phone or email"
            selects={[
              {
                name: "status",
                label: "Show",
                value: f.status,
                options: [
                  { value: "", label: "Everyone" },
                  { value: "active", label: "Active" },
                  { value: "off", label: "Turned off" },
                  { value: "new", label: "Joined in 30 days" },
                  { value: "paying", label: "Have paid" },
                  { value: "idle", label: "Not seen in 30 days" },
                  { value: "pending", label: "Login not used yet" },
                ],
              },
              {
                name: "sort",
                label: "Sort",
                value: f.sort,
                options: [
                  { value: "new", label: "Newest first" },
                  { value: "old", label: "Oldest first" },
                  { value: "name", label: "Name A–Z" },
                  { value: "seen", label: "Last seen" },
                  { value: "revenue", label: "Most paid" },
                ],
              },
            ]}
          />
          <div className={styles.resultLine}>
            <span>{num(data.total)} {data.total === 1 ? "customer" : "customers"}{f.q || f.status ? " match" : ""}</span>
          </div>

          <div className={styles.tableWrap}>
            {data.rows.length === 0 ? (
              <p className={styles.empty}>{f.q || f.status ? "No customer matches these filters." : "No customers yet. Create the first one."}</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Status</th>
                    <th className={styles.num}>Pages</th>
                    <th className={styles.num}>Paid</th>
                    <th>Last seen</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((c) => (
                    <tr key={c.id} className={styles.clickRow}>
                      <td data-head>
                        <Link href={`/admin/customers/${c.id}`} className={`${styles.strong} ${styles.rowLink}`}>{c.name ?? c.username}</Link>
                        <div className={styles.muted}>
                          <span className={styles.mono}>{c.username}</span>
                          {c.phone ? ` · ${c.phone}` : ""}
                        </div>
                      </td>
                      <td data-label="Status">
                        {c.isActive ? (c.mustChangePassword ? <Pill tone="warn">Login not used</Pill> : <Pill tone="good">Active</Pill>) : <Pill tone="bad">Off</Pill>}
                      </td>
                      <td data-label="Pages" className={styles.num}>{c.sites}{c.live ? <span className={styles.muted}> · {c.live} live</span> : null}</td>
                      <td data-label="Paid" className={styles.num}>{c.revenue ? rupees(c.revenue) : "—"}</td>
                      <td data-label="Last seen">{ago(c.lastLoginAt)}</td>
                      <td data-label="Joined">{date(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <Pager path="/admin/customers" params={params} page={data.page} pages={data.pages} total={data.total} noun={["customer", "customers"]} />
        </div>

        {openNew && (
          <section className={`${styles.panel} ${styles.sidePanel}`} id="new" aria-labelledby="new-h">
            <div className={styles.panelHead}>
              <h2 id="new-h">New customer</h2>
              <Link href={hrefWith("/admin/customers", params, {})} aria-label="Close">Close ✕</Link>
            </div>
            <p className={styles.sub}>They sign in at /login and are asked to choose their own password. Send the login on WhatsApp.</p>
            <div className={accountStyles.stack}>
              <CreateCustomerForm />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
