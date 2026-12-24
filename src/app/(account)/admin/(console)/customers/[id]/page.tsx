import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerActions, DeleteCustomerButton, EditCustomerForm } from "@/features/accounts";
import {
  ActionButton,
  Feed,
  KIND_LABEL,
  ORDER_PILL,
  PRODUCT_LABEL,
  PageHead,
  Pill,
  RemindButton,
  STATE_PILL,
  adminStyles as styles,
  ago,
  date,
  dateTime,
  day,
  device,
  rupees,
} from "@/features/admin";
import { adminDeleteSite, adminExtend, adminRevokeSession, adminSignOutUser, adminUnpublish } from "@/features/admin/actions";
import { remindLabel, waNumber } from "@/features/admin/lib/remind";
import { getCustomerFull, lastReminders } from "@/features/admin/queries";
import { markSitePaid } from "@/features/payments/actions";
import { publicPath } from "@/features/studio";
import { createSiteFor } from "@/features/studio/actions";
import { VisitSummary } from "@/features/visits/components/VisitSummary";
import { visitStats } from "@/features/visits/server";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Customer" };

/** Admin: everything about one customer, with every control. */
export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const [, { id }] = await Promise.all([requireAdmin(), params]);
  const c = await getCustomerFull(id);
  if (!c) notFound();
  const [reminded, visits] = await Promise.all([lastReminders(c.sites.map((x) => x.id)), visitStats(c.sites.map((x) => x.id))]);
  const name = c.name ?? c.username;

  return (
    <>
      <Link href="/admin/customers" className={styles.crumb}>← Customers</Link>
      <PageHead
        title={name}
        sub={
          <>
            {c.isActive ? (c.mustChangePassword ? <Pill tone="warn">Login not used yet</Pill> : <Pill tone="good">Active</Pill>) : <Pill tone="bad">Turned off</Pill>}{" "}
            <span className={styles.mono}>{c.username}</span> · joined {date(c.createdAt)} · last seen {ago(c.lastLoginAt)}
          </>
        }
      >
        {c.phone && (
          <a className={styles.btnPlain} href={`https://wa.me/${waNumber(c.phone) ?? c.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        )}
      </PageHead>

      <div className={styles.tiles}>
        <div className={styles.tile}><div className={styles.tileLabel}>Pages</div><div className={styles.tileValue}>{c.sites.length}</div><div className={styles.tileFoot}>{c.sites.filter((x) => x.state === "live").length} live</div></div>
        <div className={styles.tile}><div className={styles.tileLabel}>Paid in all</div><div className={styles.tileValue}>{rupees(c.revenue)}</div><div className={styles.tileFoot}>{(() => { const k = c.orders.filter((o) => o.status === "paid").length; return `${k} paid ${k === 1 ? "order" : "orders"}`; })()}</div></div>
        <div className={styles.tile}><div className={styles.tileLabel}>Signed in on</div><div className={styles.tileValue}>{c.sessions.length}</div><div className={styles.tileFoot}>{c.sessions.length === 1 ? "device" : "devices"}</div></div>
        <div className={styles.tile}><div className={styles.tileLabel}>Wedding</div><div className={styles.tileValue} style={{ fontSize: "1.2rem" }}>{day(c.sites.find((x) => x.weddingDate)?.weddingDate)}</div></div>
      </div>

      <div className={`${styles.cols} ${styles.colsSide}`}>
        <div className={styles.stackGap}>
          <section className={styles.panel} aria-labelledby="pages-h">
            <div className={styles.panelHead}>
              <div>
                <h2 id="pages-h">Websites &amp; invitations</h2>
                <p className={styles.sub}>Edit them exactly as the customer does. Changes save to their account.</p>
              </div>
            </div>
            {c.sites.length === 0 ? (
              <p className={styles.empty}>Nothing made yet.</p>
            ) : (
              <ul className={styles.list}>
                {c.sites.map((s) => (
                  <li key={s.id} className={styles.item} style={{ flexWrap: "wrap" }}>
                    <div className={styles.itemMain} style={{ flexBasis: 220 }}>
                      <b>{KIND_LABEL[s.kind]} {STATE_PILL[s.state]} {s.paidOrderId ? <Pill tone="good">Paid</Pill> : <Pill tone="warn">Not paid</Pill>}</b>
                      <small>
                        {s.state === "draft" ? "Not published" : publicPath(s.kind, s.slug)}
                        {s.expiresAt && s.state !== "draft" ? ` · online until ${date(s.expiresAt)}` : ""} · edited {ago(s.updatedAt)}
                      </small>
                      {s.state !== "draft" && <small><VisitSummary stats={visits.get(s.id)} live={s.state === "live"} compact /></small>}
                    </div>
                    <div className={styles.rowActions}>
                      {waNumber(c.phone) && remindLabel(s.state, s.expiresAt) && <RemindButton siteId={s.id} label={remindLabel(s.state, s.expiresAt)!} remindedAt={reminded.get(s.id)} />}
                      <Link className={`${styles.btnPlain} ${styles.btnSmall} ${styles.btnDark}`} href={`/studio/${s.kind === "website" ? "website" : "invitation"}/${s.id}`}>Edit</Link>
                      {s.state === "live" && <a className={`${styles.btnPlain} ${styles.btnSmall}`} href={publicPath(s.kind, s.slug)} target="_blank" rel="noopener noreferrer">View ↗</a>}
                      {!s.paidOrderId && (
                        <ActionButton action={markSitePaid.bind(null, s.id)} label="Mark paid" confirm="Record that they paid you directly (cash or UPI)? This unlocks publishing." />
                      )}
                      {s.state !== "draft" && <ActionButton action={adminExtend.bind(null, s.id)} label="+12 months" busy="Extending…" />}
                      {s.state === "live" && <ActionButton action={adminUnpublish.bind(null, s.id)} label="Take offline" confirm="Take this page offline? Guests will no longer see it. The content is kept." />}
                      <ActionButton action={adminDeleteSite.bind(null, s.id)} label="Delete" tone="danger" confirm={`Delete this ${KIND_LABEL[s.kind].toLowerCase()} for good? This can't be undone. Payment records are kept.`} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className={styles.rowActions} style={{ justifyContent: "flex-start", marginTop: 12 }}>
              <form action={createSiteFor.bind(null, c.id, "website")}><button type="submit" className={styles.btnPlain}>+ Website for them</button></form>
              <form action={createSiteFor.bind(null, c.id, "digital_invite")}><button type="submit" className={styles.btnPlain}>+ Invitation for them</button></form>
            </div>
          </section>

          <section className={styles.panel} aria-labelledby="pay-h">
            <div className={styles.panelHead}><h2 id="pay-h">Payments</h2><Link href={`/admin/orders?q=${encodeURIComponent(c.username)}`}>In payments</Link></div>
            {c.orders.length === 0 ? (
              <p className={styles.empty}>No orders.</p>
            ) : (
              <ul className={styles.list}>
                {c.orders.map((o) => (
                  <li key={o.id} className={styles.item} style={{ flexWrap: "wrap" }}>
                    <div className={styles.itemMain} style={{ flexBasis: 200 }}>
                      <b>{rupees(o.amountPaise)} · {PRODUCT_LABEL[o.product]} {ORDER_PILL[o.status]}</b>
                      <small>{dateTime(o.paidAt ?? o.createdAt)} · {o.markedPaidBy ? "cash/UPI, recorded by admin" : o.razorpayOrderId ? `Razorpay ${o.razorpayOrderId}` : "—"}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={styles.panel} aria-labelledby="act-h">
            <div className={styles.panelHead}><h2 id="act-h">Activity</h2><Link href={`/admin/activity?q=${encodeURIComponent(c.username)}`}>Full log</Link></div>
            <Feed events={c.activity} linkTargets={false} />
          </section>
        </div>

        <div className={styles.stackGap}>
          <section className={styles.panel} aria-labelledby="det-h">
            <div className={styles.panelHead}><h2 id="det-h">Details</h2></div>
            <EditCustomerForm customer={c} />
          </section>

          <section className={styles.panel} aria-labelledby="acc-h">
            <div className={styles.panelHead}><h2 id="acc-h">Login &amp; access</h2></div>
            <p className={styles.sub}>Reset gives them a new password to send on WhatsApp. Turning off signs them out everywhere.</p>
            <CustomerActions id={c.id} isActive={c.isActive} name={name} />
          </section>

          <section className={styles.panel} aria-labelledby="dev-h">
            <div className={styles.panelHead}>
              <h2 id="dev-h">Signed-in devices</h2>
              {c.sessions.length > 1 && <ActionButton action={adminSignOutUser.bind(null, c.id)} label="Sign out all" confirm={`Sign ${name} out on every device?`} />}
            </div>
            {c.sessions.length === 0 ? (
              <p className={styles.empty}>Not signed in anywhere.</p>
            ) : (
              <ul className={styles.list}>
                {c.sessions.map((x) => (
                  <li key={x.id} className={styles.item}>
                    <div className={styles.itemMain}>
                      <b>{device(x.userAgent)}</b>
                      <small>Signed in {ago(x.createdAt)}</small>
                    </div>
                    <ActionButton action={adminRevokeSession.bind(null, x.id)} label="Sign out" confirm={`Sign ${name} out on ${device(x.userAgent)}? They can sign in again with their password.`} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${styles.panel} ${styles.dangerZone}`} aria-labelledby="del-h">
            <div className={styles.panelHead}><h2 id="del-h">Delete account</h2></div>
            <p className={styles.sub}>Removes the login and every page they made. Payment records are kept for your accounts.</p>
            <div style={{ marginTop: 10 }}><DeleteCustomerButton id={c.id} username={c.username} /></div>
          </section>
        </div>
      </div>
    </>
  );
}
