import type { Metadata } from "next";
import { AccountHeader, accountStyles as styles } from "@/features/accounts";
import { StudioHome } from "@/features/studio";
import { listMySites } from "@/features/studio/queries";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Studio" };

export default async function StudioPage() {
  const user = await requireVerifiedUser();
  const sites = await listMySites();

  return (
    <div className={styles.page}>
      <AccountHeader user={user} />
      <main className={styles.wrap}>
        <div className={styles.head}>
          <h1>Hello{user.name ? `, ${user.name}` : ""}</h1>
          <p>Create and edit your wedding website and digital invitation. Everything saves as you type.</p>
        </div>
        <StudioHome sites={sites} />
      </main>
    </div>
  );
}
