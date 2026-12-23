import type { Metadata } from "next";
import { AccountHeader, ChangePasswordForm, accountStyles as styles } from "@/features/accounts";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireVerifiedUser();
  return (
    <div className={styles.page}>
      <AccountHeader user={user} />
      <main className={styles.wrap} style={{ maxWidth: "32rem" }}>
        <div className={styles.head}>
          <h1>Account</h1>
          <p>Signed in as <b>{user.username}</b>.</p>
        </div>
        <section className={styles.card} aria-labelledby="pw">
          <h2 id="pw">Change password</h2>
          <p>Changing it signs you out on other devices.</p>
          <ChangePasswordForm />
        </section>
      </main>
    </div>
  );
}
