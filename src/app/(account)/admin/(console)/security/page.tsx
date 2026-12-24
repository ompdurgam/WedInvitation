import type { Metadata } from "next";
import Link from "next/link";
import {
  ActionButton,
  PageHead,
  Pill,
  StatTile,
  adminStyles as styles,
  ago,
  device,
  num,
} from "@/features/admin";
import { adminRevokeSession, adminSignOutAllCustomers } from "@/features/admin/actions";
import { listSessions } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Security" };

/** Who's signed in where, failed sign-ins, admin accounts, and the emergency sign-out. */
export default async function SecurityPage() {
  const me = await requireAdmin();
  const { sessions, failed, admins } = await listSessions();
  const customers = sessions.filter((x) => x.role === "customer");

  return (
    <>
      <PageHead title="Security" sub="Signed-in devices, failed sign-ins and admin accounts." />

      <div className={styles.tiles}>
        <StatTile label="Signed-in devices" value={num(sessions.length)} foot={<span>{num(customers.length)} customer · {num(sessions.length - customers.length)} admin</span>} />
        <StatTile label="Wrong passwords, 24 h" value={num(failed.day)} href="/admin/activity?group=auth&range=1" foot={<span>on existing accounts</span>} />
        <StatTile label="Wrong passwords, 7 days" value={num(failed.week)} href="/admin/activity?group=auth&range=7" />
        <StatTile label="Admin accounts" value={num(admins.length)} />
      </div>

      <div className={`${styles.cols} ${styles.colsSide}`}>
        <section className={styles.panel} aria-labelledby="dev-h">
          <div className={styles.panelHead}>
            <h2 id="dev-h">Signed-in devices</h2>
          </div>
          {sessions.length === 0 ? (
            <p className={styles.empty}>Nobody is signed in.</p>
          ) : (
            <ul className={styles.list}>
              {sessions.map((x) => (
                <li key={x.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    {x.role === "customer" ? <Link href={`/admin/customers/${x.userId}`}>{x.name ?? x.username}</Link> : <b>{x.name ?? x.username} <Pill tone="info">Admin</Pill></b>}
                    <small>{device(x.userAgent)} · signed in {ago(x.createdAt)}</small>
                  </div>
                  {x.userId !== me.id && <ActionButton action={adminRevokeSession.bind(null, x.id)} label="Sign out" confirm={`Sign ${x.name ?? x.username} out on this device? They can sign in again with their password.`} />}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className={styles.stackGap}>
          <section className={styles.panel} aria-labelledby="adm-h">
            <div className={styles.panelHead}><h2 id="adm-h">Admin accounts</h2></div>
            <ul className={styles.list}>
              {admins.map((a) => (
                <li key={a.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    <b>{a.name ?? a.username}{a.id === me.id ? " (you)" : ""}</b>
                    <small><span className={styles.mono}>{a.username}</span> · last sign-in {ago(a.lastLoginAt)}</small>
                  </div>
                  {a.isActive ? <Pill tone="good">Active</Pill> : <Pill tone="bad">Off</Pill>}
                </li>
              ))}
            </ul>
            <p className={styles.note}>New admins are added from the server with <span className={styles.mono}>npm run admin:create</span>, so nobody can make one from a browser. Change your own password under <Link href="/studio/account">Account</Link>.</p>
          </section>

          <section className={`${styles.panel} ${styles.dangerZone}`} aria-labelledby="all-h">
            <div className={styles.panelHead}><h2 id="all-h">Sign out every customer</h2></div>
            <p className={styles.sub}>For emergencies, like a leaked password list. Customers keep their passwords and simply sign in again. Admins stay signed in.</p>
            <div style={{ marginTop: 10 }}>
              <ActionButton
                action={adminSignOutAllCustomers}
                label={`Sign out ${num(customers.length)} customer ${customers.length === 1 ? "device" : "devices"}`}
                tone="danger"
                small={false}
                confirm="Sign every customer out on every device now?"
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
