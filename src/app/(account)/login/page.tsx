import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { LoginForm, accountStyles as styles } from "@/features/accounts";
import { getCurrentUser, homeFor } from "@/lib/auth/dal";
import { safeNext } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const next = safeNext(params.next) ?? undefined;
  if (user) redirect(next ?? homeFor(user.role));

  return (
    <main className={styles.loginPage}>
      <div className={`${styles.card} ${styles.loginCard}`}>
        <div className={styles.logoRow}><Logo /></div>
        <h1>Welcome back</h1>
        <p>Sign in with your User ID and password.</p>
        <LoginForm next={next} />
        <p className={styles.hint} style={{ textAlign: "center", marginTop: "1rem" }}>
          Forgot your password? <Link href="/contact">Contact us</Link> and we&apos;ll reset it.
        </p>
        <p className={styles.switch}>
          New here? <Link href={next ? `/signup?next=${encodeURIComponent(next.includes("?") ? `${next}&welcome=1` : `${next}?welcome=1`)}` : "/signup"}>Create an account</Link>
        </p>
      </div>
    </main>
  );
}
