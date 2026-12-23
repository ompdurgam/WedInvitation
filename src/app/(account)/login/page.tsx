import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { siteConfig } from "@/config/site";
import { LoginForm, accountStyles as styles } from "@/features/accounts";
import { getCurrentUser, homeFor } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  const { next } = await searchParams;

  return (
    <main className={styles.loginPage}>
      <div className={`${styles.card} ${styles.loginCard}`}>
        <div className={styles.logoRow}><Logo /></div>
        <h1>Welcome back</h1>
        <p>Sign in with the User ID and password {siteConfig.name} sent you.</p>
        <LoginForm next={typeof next === "string" ? next : undefined} />
        <p className={styles.hint} style={{ textAlign: "center", marginTop: "1rem" }}>
          Forgot your password? Message us on WhatsApp and we&apos;ll reset it.
        </p>
      </div>
    </main>
  );
}
