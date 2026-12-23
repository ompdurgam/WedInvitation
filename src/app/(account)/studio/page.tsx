import type { Metadata } from "next";
import { AccountHeader, accountStyles as styles } from "@/features/accounts";
import { StudioHome } from "@/features/studio";
import { listMySites } from "@/features/studio/queries";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Studio" };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await requireVerifiedUser();
  const { welcome } = await searchParams;
  const sites = await listMySites();

  return (
    <div className={styles.page}>
      <AccountHeader user={user} />
      <main className={styles.wrap}>
        <div className={styles.head}>
          <h1>Hello{user.name ? `, ${user.name}` : ""}</h1>
          <p>Create and edit your wedding website and digital invitation. Everything saves as you type.</p>
        </div>
        {welcome && (
          <div className={styles.notice} role="status">
            <b>Welcome! Your User ID is <span className={styles.mono}>{user.username}</span></b>
            <p className={styles.hint} style={{ marginTop: ".35rem" }}>Use it with your password to sign in. You can also find it under Account.</p>
          </div>
        )}
        <StudioHome sites={sites} />
      </main>
    </div>
  );
}
