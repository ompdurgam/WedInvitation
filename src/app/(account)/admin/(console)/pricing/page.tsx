import type { Metadata } from "next";
import { PageHead } from "@/features/admin";
import { PricingForm } from "@/features/pricing";
import { getPricingStrict } from "@/features/pricing/lib/store";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Pricing" };

export default async function AdminPricingPage() {
  await requireAdmin();
  const pricing = await getPricingStrict();
  return (
    <div style={{ maxWidth: "40rem" }}>
      <PageHead
        title="Pricing"
        sub="Set the actual price and the discount. The site shows the actual price struck through and charges the discounted price. Invitation cards are always free. Every change is in the activity log."
      />
      <PricingForm initial={pricing} />
    </div>
  );
}
