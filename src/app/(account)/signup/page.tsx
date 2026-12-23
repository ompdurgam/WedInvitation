import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { SignupForm, accountStyles as styles } from "@/features/accounts";
import { getCurrentUser, homeFor } from "@/lib/auth/dal";
import { safeNext } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  const next = safeNext(params.next) ?? undefined;
  if (user) redirect(next ?? homeFor(user.role));

  return (
    <main className={styles.loginPage}>
      <div className={`${styles.card} ${styles.loginCard}`}>
        <div className={styles.logoRow}><Logo /></div>
        <h1>Create your account</h1>
        <p>Free to sign up. Start designing straight away.</p>
        <SignupForm next={next} />
        <p className={styles.switch}>
          Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next.replace(/[?&]welcome=1/, ""))}` : "/login"}>Sign in</Link>
        </p>
      </div>
    </main>
  );
}
