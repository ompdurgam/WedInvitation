import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";
import { priceLabel, salePrices } from "@/features/pricing";
import { getPricing } from "@/features/pricing/lib/store";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description: `When and how ${siteConfig.name} refunds wedding invitations and websites, and how to ask for a refund.`,
  path: "/refund-policy",
});

const UPDATED = "23 December 2026";

export default async function RefundPage() {
  const { email } = siteConfig;
  const prices = salePrices(await getPricing());
  return (
    <ProsePage eyebrow="Policies" title="Refund Policy" meta={`Last updated ${UPDATED}`}>
      <p>
        Our products are digital and made for you. This policy explains when we refund, and how to ask.
      </p>

      <table>
        <thead>
          <tr><th>Product</th><th>Price</th><th>Full refund if…</th></tr>
        </thead>
        <tbody>
          <tr><td>Invitation card</td><td>Free</td><td>nothing to refund</td></tr>
          <tr><td>Digital invitation</td><td>{priceLabel(prices.invitation)}</td><td>you ask within 7 days of paying and have not published it</td></tr>
          <tr><td>Wedding website</td><td>{priceLabel(prices.website)}</td><td>you ask within 7 days of paying and have not published it</td></tr>
          <tr><td>Website + invitation combo</td><td>{priceLabel(prices.combo)}</td><td>you ask within 7 days of paying and have published neither</td></tr>
        </tbody>
      </table>

      <h2>After publishing</h2>
      <p>
        Once a page is published, the product has been delivered, so we don&apos;t normally refund
        it. You can keep editing and republishing your page at no extra cost.
      </p>

      <h2>If something is wrong on our side</h2>
      <p>
        If a page or download doesn&apos;t work because of a fault on our side and we can&apos;t fix it within 3 working days
        of you telling us, we refund you in full, whenever you bought it. Paid twice by mistake? We refund the duplicate.
      </p>

      <h2>How to ask</h2>
      <ol>
        <li>Write to <a href={`mailto:${email}`}>{email}</a> or <Link href="/contact">contact us</Link>.</li>
        <li>Include your User ID, the product, and the payment date and amount.</li>
        <li>We reply within 2 working days.</li>
      </ol>
      <p>
        Approved refunds go back to the original payment method within 5–7 working days; your bank may take a little
        longer to show it.
      </p>
    </ProsePage>
  );
}
