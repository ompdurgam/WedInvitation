import { Logo } from "@/components/layout/Logo";
import { logout } from "@/lib/auth/actions";
import type { CurrentUser } from "@/lib/auth/dal";
import styles from "./accounts.module.css";

/** Slim header for signed-in pages: logo, who's signed in, sign out. */
export function AccountHeader({ user }: { user: CurrentUser }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Logo />
        <div className={styles.who}>
          <span className={styles.name}>{user.name ?? user.username}</span>
          {user.role === "admin" && <span className={styles.badge}>Admin</span>}
          <form action={logout}>
            <button type="submit" className="btn btn-ghost btn-sm">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
