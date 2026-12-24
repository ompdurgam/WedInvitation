import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: `The terms for using ${siteConfig.name} wedding cards, invitations and websites.`,
  path: "/terms",
});

const UPDATED = "23 December 2026";

export default function TermsPage() {
  const { legalName, email, name } = siteConfig;
  return (
    <ProsePage eyebrow="Policies" title="Terms & Conditions" meta={`Last updated ${UPDATED}`}>
      <p>
        These terms apply when you use the {name} website and services provided by {legalName}. By creating designs, signing
        in or publishing a page, you agree to them.
      </p>

      <h2>1. The service</h2>
      <p>
        {name} lets you make wedding websites, animated digital invitations and invitation cards, and share them by link
        or download. Features may change as we improve the service.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>You can create an account yourself, or we can create one for you. If we do, change the password when you first sign in.</li>
        <li>Keep your login private. You are responsible for what is done with your account.</li>
        <li>Tell us straight away if you think someone else has used it.</li>
      </ul>

      <h2>3. Your content</h2>
      <ul>
        <li>You own the names, photos and text you add. You give us permission to store and display them so we can provide the service.</li>
        <li>Only upload photos and text you have the right to use, and that the people shown are happy to share.</li>
        <li>Do not publish anything unlawful, hateful, misleading or that infringes someone else&apos;s rights. We may remove such content and close the account.</li>
      </ul>

      <h2>4. Our designs</h2>
      <p>
        The designs, artwork, templates and code remain ours. You may use them for your own wedding pages and cards, not
        resell or copy them into other products.
      </p>

      <h2>5. Prices and payment</h2>
      <p>
        Prices are shown in Indian rupees on our <Link href="/#pricing">pricing section</Link> and may change; the price you
        agreed to at purchase applies. All sales are final: we don&apos;t offer refunds, as set out in our <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>6. Availability</h2>
      <p>
        We work hard to keep pages online, but we cannot promise the service will never be interrupted. Published pages
        stay online for one year from publishing. Please keep your own copies of important photos.
      </p>

      <h2>7. Liability</h2>
      <p>
        The service is provided &quot;as is&quot;. To the extent the law allows, we are not liable for indirect losses,
        and our total liability is limited to the amount you paid us in the 12 months before the claim. Nothing here limits
        rights you have under Indian consumer law.
      </p>

      <h2>8. Ending your use</h2>
      <p>
        You can stop using the service and ask us to delete your account at any time. We may suspend accounts that break
        these terms.
      </p>

      <h2>9. Law</h2>
      <p>These terms are governed by the laws of India.</p>

      <h2>10. Contact</h2>
      <p>
        Questions: <a href={`mailto:${email}`}>{email}</a> or <Link href="/contact">Contact us</Link>.
      </p>
    </ProsePage>
  );
}
