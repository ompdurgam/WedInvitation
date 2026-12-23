import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { ChangePasswordForm, accountStyles as styles } from "@/features/accounts";
import { homeFor, requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Verify your account" };

/** First sign-in: replace the password the admin sent with the couple's own. */
export default async function VerifyPage() {
  const user = await requireUser();
  if (!user.mustChangePassword) redirect(homeFor(user.role));

  return (
    <main className={styles.loginPage}>
      <div className={`${styles.card} ${styles.loginCard}`}>
        <div className={styles.logoRow}><Logo /></div>
        <p className={styles.stepNote}>One last step · Verify</p>
        <h1>Set your password</h1>
        <p>
          Welcome{user.name ? `, ${user.name}` : ""}! To keep your wedding pages safe, replace the password we sent you
          with one only you know.
        </p>
        <ChangePasswordForm redirectTo={homeFor(user.role)} currentLabel="Password we sent you" submitLabel={user.role === "admin" ? "Save and continue" : "Save and open studio"} />
      </div>
    </main>
  );
}
