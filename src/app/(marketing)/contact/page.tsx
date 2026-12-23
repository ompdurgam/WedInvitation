import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description: `Questions about a design, your account or a payment? Contact ${siteConfig.name} by email or WhatsApp.`,
  path: "/contact",
});

export default function ContactPage() {
  const wa = siteConfig.whatsapp;
  return (
    <ProsePage eyebrow="Contact us" title="We're here to help" lead="Questions about a design, your login or a payment? We reply quickly.">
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
            <td><a href={`mailto:${siteConfig.email}`} style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>{siteConfig.email}</a></td>
          </tr>
          {siteConfig.address && (
            <tr>
              <th scope="row">Address</th>
              <td>{siteConfig.address}</td>
            </tr>
          )}
        </tbody>
      </table>

      <h2>Getting an account</h2>
      <p>
        <Link href="/signup">Create a free account</Link>, or ask us and we&apos;ll set one up for you.
      </p>

      <h2>Before you write</h2>
      <ul>
        <li>For help with a page, include your User ID and the page&apos;s link.</li>
        <li>For payments, include the date and amount.</li>
        <li>Never share your password with anyone, including us.</li>
      </ul>

    </ProsePage>
  );
}
