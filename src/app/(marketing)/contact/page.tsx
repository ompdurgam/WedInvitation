import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.name} on WhatsApp or email.`,
};

export default function ContactPage() {
  const wa = siteConfig.whatsapp;
  return (
    <ProsePage eyebrow="Contact us" title="We're here to help" lead="Questions about a design, your login or a payment? Reach us here and we'll reply as soon as we can.">
      <table>
        <tbody>
          {wa && (
            <tr>
              <th scope="row">WhatsApp</th>
              <td><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">+{wa}</a> (fastest)</td>
            </tr>
          )}
          <tr>
            <th scope="row">Email</th>
            <td><a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></td>
          </tr>
          {siteConfig.address && (
            <tr>
              <th scope="row">Address</th>
              <td>{siteConfig.address}</td>
            </tr>
          )}
        </tbody>
      </table>

      <h2>Getting your login</h2>
      <p>
        Our team creates your account and sends your User ID and password on WhatsApp. Then sign in at{" "}
        <Link href="/login">the login page</Link> and start designing.
      </p>

      <h2>Before you write</h2>
      <ul>
        <li>For help with a page, include your User ID and the page&apos;s link.</li>
        <li>For payments, include the date and amount.</li>
        <li>Never share your password with anyone, including us.</li>
      </ul>

      <p>
        Questions about your data? See our <Link href="/privacy-policy">Privacy Policy</Link>. About refunds? See our{" "}
        <Link href="/refund-policy">Refund Policy</Link>.
      </p>
    </ProsePage>
  );
}
