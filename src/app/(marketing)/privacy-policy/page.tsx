import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses and protects your information.`,
  path: "/privacy-policy",
});

const UPDATED = "23 December 2026";

export default function PrivacyPage() {
  const { legalName, email, name } = siteConfig;
  return (
    <ProsePage eyebrow="Policies" title="Privacy Policy" meta={`Last updated ${UPDATED}`}>
      <p>
        This policy explains what information {legalName} (&quot;{name}&quot;, &quot;we&quot;) collects when you use this
        website, why, and the choices you have. It is written to meet India&apos;s Digital Personal Data Protection Act,
        2023.
      </p>

      <h2>What we collect</h2>
      <table>
        <thead>
          <tr><th>Information</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr><td>Your name, User ID, phone number and (optionally) email</td><td>To create your account and send you your login</td></tr>
          <tr><td>What you put on your pages: names, wedding dates, venues, family names, stories and photos</td><td>To build and show your wedding website and invitation</td></tr>
          <tr><td>A sign-in cookie</td><td>To keep you signed in. It is the only cookie we set; we use no advertising or tracking cookies.</td></tr>
          <tr><td>Basic server logs (address, browser, time)</td><td>To keep the service secure and fix problems</td></tr>
        </tbody>
      </table>
      <p>
        <strong>Guests:</strong> when a guest RSVPs, the reply is sent from their phone straight to the couple on
        WhatsApp. We do not keep guest replies.
      </p>

      <h2>What is public</h2>
      <p>
        When you publish a wedding website or invitation, anyone with its link can see it. Published pages are hidden from
        search engines. You can take a page offline at any time from your studio.
      </p>

      <h2>Who we share it with</h2>
      <p>We never sell your information. Published pages load a few outside services so they work properly:</p>
      <ul>
        <li><strong>Google Fonts and Google Maps</strong>: lettering and venue maps.</li>
        <li><strong>YouTube or Vimeo</strong>: only if you add a video.</li>
        <li><strong>A QR-code service (api.qrserver.com)</strong>: to draw the UPI and album QR codes, which includes the UPI ID or link you enter.</li>
        <li>Our hosting and database providers, who store the data for us.</li>
      </ul>
      <p>We may disclose information when the law requires it.</p>

      <h2>How long we keep it</h2>
      <p>
        Published pages stay online for one year from publishing, unless you take them down sooner. Your account and pages
        are kept until you ask us to delete them, after which they are removed within 30 days, apart from records we must
        keep by law (such as payment records).
      </p>

      <h2>Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>show you the information we hold about you;</li>
        <li>correct or update it;</li>
        <li>delete your account and everything you made;</li>
        <li>stop using it, by withdrawing your consent (this may mean we can no longer provide the service).</li>
      </ul>
      <p>
        Write to <a href={`mailto:${email}`}>{email}</a>. We reply within 30 days. If you are not satisfied, you can
        complain to the Data Protection Board of India.
      </p>

      <h2>Security</h2>
      <p>
        Passwords are stored only as secure hashes, connections are encrypted, and published pages run separated from your
        account. No system is perfectly secure, so please keep your password private.
      </p>

      <h2>Children</h2>
      <p>The service is for adults planning a wedding. We do not knowingly collect information from children.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date above. Significant changes will be shown on the site.</p>

      <h2>Contact</h2>
      <p>
        Questions or requests: <a href={`mailto:${email}`}>{email}</a>, or see <Link href="/contact">Contact us</Link>.
      </p>
    </ProsePage>
  );
}
