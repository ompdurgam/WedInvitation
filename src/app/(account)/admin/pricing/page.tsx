import type { Metadata } from "next";
import { AccountHeader, accountStyles as styles } from "@/features/accounts";
import { PricingForm } from "@/features/pricing";
import { getPricingStrict } from "@/features/pricing/lib/store";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Pricing" };

export default async function AdminPricingPage() {
  const admin = await requireAdmin();
  const pricing = await getPricingStrict();
  return (
    <div className={styles.page}>
      <AccountHeader user={admin} />
      <main className={styles.wrap} style={{ maxWidth: "40rem" }}>
        <div className={styles.head}>
          <h1>Pricing</h1>
          <p>Set the actual price and the discount. The site shows the actual price struck through and charges the discounted price. Invitation cards are always free.</p>
        </div>
        <PricingForm initial={pricing} />
      </main>
    </div>
  );
}
