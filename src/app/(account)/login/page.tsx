import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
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
        <p>Sign in with your User ID and password.</p>
        <LoginForm next={typeof next === "string" ? next : undefined} />
        <p className={styles.hint} style={{ textAlign: "center", marginTop: "1rem" }}>
          Forgot your password? <Link href="/contact">Contact us</Link> and we&apos;ll reset it.
        </p>
        <p className={styles.switch}>
          New here? <Link href="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
