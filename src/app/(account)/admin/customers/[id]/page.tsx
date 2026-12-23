import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AccountHeader,
  CustomerActions,
  DeleteCustomerButton,
  EditCustomerForm,
  accountStyles as styles,
} from "@/features/accounts";
import { getCustomer } from "@/features/accounts/queries";
import { markSitePaid } from "@/features/payments/actions";
import { publicPath } from "@/features/studio";
import { createSiteFor } from "@/features/studio/actions";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Customer" };

const fmt = (d: Date | null) =>
  d ? d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Never";

/** Admin: everything about one customer, editable. */
export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const [admin, { id }] = await Promise.all([requireAdmin(), params]);
  const c = await getCustomer(id);
  if (!c) notFound();

  return (
    <div className={styles.page}>
      <AccountHeader user={admin} />
      <main className={styles.wrap}>
        <Link href="/admin" className={styles.backLink}>← All customers</Link>
        <div className={styles.head} style={{ paddingTop: ".5rem" }}>
          <h1>{c.name ?? c.username}</h1>
          <p>
            <span className={`${styles.status} ${c.isActive ? styles.on : styles.off}`}>{c.isActive ? "Active" : "Turned off"}</span>
            {c.mustChangePassword && " · Hasn't set their own password yet"}
          </p>
        </div>

        <div className={styles.grid}>
          <section className={styles.card} aria-labelledby="details">
            <h2 id="details">Details</h2>
            <EditCustomerForm customer={c} />
            <dl className={styles.dl}>
              <dt>Created</dt><dd>{fmt(c.createdAt)}</dd>
              <dt>Last sign-in</dt><dd>{fmt(c.lastLoginAt)}</dd>
            </dl>
          </section>

          <div className={styles.grid} style={{ gridTemplateColumns: "1fr" }}>
            <section className={styles.card} aria-labelledby="pages">
              <h2 id="pages">Websites &amp; invitations</h2>
              <p>You can edit these exactly as the customer does. Changes save to their account.</p>
              {c.sites.length === 0 ? (
                <p className={styles.empty}>Nothing created yet.</p>
              ) : (
                <ul className={styles.list}>
                  {c.sites.map((s) => (
                    <li key={s.id} className={styles.row}>
                      <div className={styles.rowTop}>
                        <b>{s.kind === "website" ? "Wedding website" : "Digital invitation"}</b>
                        <span className={`${styles.status} ${s.status === "published" ? styles.on : styles.off}`}>
                          {s.status === "published" ? "Live" : s.status === "expired" ? "Expired" : "Draft"}
                        </span>
                        <span className={`${styles.status} ${s.paidOrderId ? styles.on : styles.off}`}>{s.paidOrderId ? "Paid" : "Not paid"}</span>
                      </div>
                      <div className={styles.meta}>
                        <span className={styles.mono}>{s.status === "published" ? publicPath(s.kind, s.slug) : "Not published yet"}</span>
                        <span>Edited {fmt(s.updatedAt)}</span>
                      </div>
                      <div className={styles.rowActions}>
                        <Link className="btn btn-primary btn-sm" href={`/studio/${s.kind === "website" ? "website" : "invitation"}/${s.id}`}>Edit</Link>
                        {s.status === "published" && (
                          <a className="btn btn-ghost btn-sm" href={publicPath(s.kind, s.slug)} target="_blank" rel="noopener noreferrer">View ↗</a>
                        )}
                        {!s.paidOrderId && (
                          <form action={markSitePaid.bind(null, s.id)}>
                            <button type="submit" className="btn btn-ghost btn-sm" title="They paid you directly (cash or UPI)">Mark as paid</button>
                          </form>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div className={styles.actions}>
                <form action={createSiteFor.bind(null, c.id, "website")}>
                  <button type="submit" className={`btn btn-ghost btn-sm ${styles.full}`}>+ Website for them</button>
                </form>
                <form action={createSiteFor.bind(null, c.id, "digital_invite")}>
                  <button type="submit" className={`btn btn-ghost btn-sm ${styles.full}`}>+ Invitation for them</button>
                </form>
              </div>
            </section>

            <section className={styles.card} aria-labelledby="access">
              <h2 id="access">Login &amp; access</h2>
              <p>Reset gives them a new password to send on WhatsApp. Turning off signs them out everywhere.</p>
              <CustomerActions id={c.id} isActive={c.isActive} name={c.name ?? c.username} />
              <div className={styles.danger}>
                <DeleteCustomerButton id={c.id} username={c.username} />
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
