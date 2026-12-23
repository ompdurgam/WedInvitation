import type { Metadata } from "next";
import Link from "next/link";
import { AccountHeader, ChangePasswordForm, accountStyles as styles } from "@/features/accounts";
import { listMySites } from "@/features/accounts/queries";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "My weddings" };

export default async function DashboardPage() {
  const user = await requireUser();
  const sites = await listMySites();

  return (
    <div className={styles.page}>
      <AccountHeader user={user} />
      <main className={styles.wrap}>
        <div className={styles.head}>
          <h1>Hello{user.name ? `, ${user.name}` : ""}</h1>
          <p>Your wedding website and invitations live here.</p>
        </div>

        {user.mustChangePassword && (
          <div className={styles.notice} role="status">
            <b>Please set your own password.</b> You&apos;re using the one we sent you. Change it below.
          </div>
        )}

        <div className={styles.grid}>
          <section className={styles.card} aria-labelledby="pw">
            <h2 id="pw">Password</h2>
            <p>Changing it signs you out on other devices.</p>
            <ChangePasswordForm />
          </section>

          <section className={styles.card} aria-labelledby="mine">
            <h2 id="mine">My websites</h2>
            {sites.length === 0 ? (
              <div className={styles.empty}>
                <p>No website yet.</p>
                <Link className="btn btn-primary" href="/websites/create">Start your wedding website</Link>
              </div>
            ) : (
              <ul className={styles.list}>
                {sites.map((s) => (
                  <li key={s.id} className={styles.row}>
                    <div className={styles.rowTop}>
                      <b>{s.slug}</b>
                      <span className={`${styles.status} ${s.status === "published" ? styles.on : styles.off}`}>{s.status}</span>
                    </div>
                    <div className={styles.meta}>
                      <span>{s.kind}</span>
                      {s.weddingDate && <span>Wedding {s.weddingDate}</span>}
                    </div>
                    <div className={styles.rowActions}>
                      <Link className="btn btn-ghost btn-sm" href={`/w/${s.slug}`}>Open</Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
