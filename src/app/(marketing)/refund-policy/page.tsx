import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description: `${siteConfig.name} does not offer refunds on wedding invitations and websites. Try everything free before you pay.`,
  path: "/refund-policy",
});

const UPDATED = "24 December 2026";

export default function RefundPage() {
  const { email } = siteConfig;
  return (
    <ProsePage eyebrow="Policies" title="Refund Policy" meta={`Last updated ${UPDATED}`}>
      <p>
        <strong>All sales are final. We don&apos;t offer refunds</strong> on digital invitations, wedding websites or
        the website + invitation combo, once you have paid.
      </p>

      <h2>Try before you pay</h2>
      <p>
        You can design your whole invitation or website for free, with every design, colour and section, and see it in
        the live preview before paying anything. Payment only unlocks publishing, so please check names, dates, venues
        and photos carefully first. Invitation cards are free, so there is nothing to pay for.
      </p>

      <h2>After you pay</h2>
      <p>
        You can keep editing and republishing your page at no extra cost while it is online, so mistakes can always be
        fixed. Cancelling, changing your mind or not using the page does not make it refundable.
      </p>

      <h2>Payment problems</h2>
      <p>
        These are not refunds, and we always put them right:
      </p>
      <ul>
        <li><strong>Charged twice</strong> for the same thing: we return the extra payment.</li>
        <li><strong>Money taken but the payment failed</strong> and your page wasn&apos;t unlocked: we unlock it, or
          return the money if you prefer. Banks often reverse these on their own within 5–7 working days.</li>
      </ul>
      <p>
        Write to <a href={`mailto:${email}`}>{email}</a> or <Link href="/contact">contact us</Link> with your User ID
        and the payment date and amount. We reply within 2 working days, and money we return goes back to the original
        payment method within 5–7 working days.
      </p>
    </ProsePage>
  );
}
