import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { LoginForm, accountStyles as styles } from "@/features/accounts";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin sign in" };

/** Separate sign-in for the team. Customers who land here are told to use /login. */
export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect("/admin");
  const { next } = await searchParams;

  return (
    <main className={`${styles.loginPage} ${styles.adminLogin}`}>
      <div className={`${styles.card} ${styles.loginCard}`}>
        <div className={styles.logoRow}><Logo /></div>
        <p className={styles.stepNote}>Admin</p>
        <h1>Team sign in</h1>
        <p>Manage customers, their logins and their wedding pages.</p>
        <LoginForm scope="admin" next={typeof next === "string" && next.startsWith("/admin") ? next : undefined} />
        <p className={styles.hint} style={{ textAlign: "center", marginTop: "1rem" }}>
          Lost the admin password? Run <code>npm run admin:create -- --username admin --reset</code> on the server.
        </p>
      </div>
    </main>
  );
}
