import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import type { CurrentUser } from "@/lib/auth/dal";
import styles from "./accounts.module.css";
import { SignOutButton } from "./SignOutButton";

/** Slim header for signed-in pages: logo, who's signed in, sign out. */
export function AccountHeader({ user }: { user: CurrentUser }) {
  return (
    <header className={styles.header} data-admin={user.role === "admin" ? "" : undefined}>
      <div className={styles.headerInner}>
        <Logo />
        <div className={styles.who}>
          <nav className={styles.nav} aria-label="Account">
            <Link href="/studio">Studio</Link>
            {user.role === "admin" && <Link href="/admin">Admin</Link>}
            {user.role === "admin" && <Link href="/admin/pricing">Pricing</Link>}
            <Link href="/studio/account">Account</Link>
          </nav>
          <span className={styles.name}>{user.name ?? user.username}</span>
          {user.role === "admin" && <span className={styles.badge}>Admin</span>}
          <SignOutButton className="btn btn-ghost btn-sm" />
        </div>
      </div>
    </header>
  );
}
