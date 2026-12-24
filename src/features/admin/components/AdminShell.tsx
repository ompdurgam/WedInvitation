import Image from "next/image";
import Link from "next/link";
import { logout } from "@/lib/auth/actions";
import type { CurrentUser } from "@/lib/auth/dal";
import styles from "./admin.module.css";
import { AdminNav } from "./AdminNav";

/** Admin console frame: sidebar on desktop, a top bar with scrolling tabs on phones. */
export function AdminShell({ user, counts, children }: { user: CurrentUser; counts?: Partial<Record<string, number>>; children: React.ReactNode }) {
  const brand = (
    <Link href="/admin" className={styles.brand} aria-label="Admin overview">
      <Image src="/brand/mark.png" alt="" width={191} height={179} />
      <b>WedInvitation</b>
      <small>Admin</small>
    </Link>
  );
  return (
    <div className={styles.shell}>
      <header className={styles.top}>
        <div className={styles.topRow}>
          {brand}
          <div className={styles.topEnd}>
            <Link href="/studio/account" className={styles.iconLink} aria-label="Your account" title="Your account">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </Link>
            <form action={logout}>
              <button type="submit" className={styles.signout}>Sign out</button>
            </form>
          </div>
        </div>
        <nav className={styles.tabs} aria-label="Admin sections">
          <AdminNav variant="tabs" counts={counts} />
        </nav>
      </header>

      <aside className={styles.side}>
        {brand}
        <nav aria-label="Admin sections" style={{ display: "contents" }}>
          <AdminNav variant="side" counts={counts} />
        </nav>
        <div className={styles.sideFoot}>
          Signed in as
          <b>{user.name ?? user.username}</b>
          <Link href="/studio/account" className={styles.navItem} style={{ padding: 0 }}>Your account &amp; password</Link>
          <form action={logout}>
            <button type="submit" className={styles.signout}>Sign out</button>
          </form>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.inner}>{children}</div>
      </main>
    </div>
  );
}
