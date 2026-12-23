import { siteConfig } from "@/config/site";
import { siteUrl } from "@/config/seo";
import type { FaqItem } from "@/components/ui/Faq";

type Json = Record<string, unknown>;

/** Structured data for search engines. "<" is escaped so the JSON can't close the script tag. */
export function JsonLd({ data }: { data: Json | Json[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const organizationLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteUrl,
  logo: `${siteUrl}/android-chrome-512x512.png`,
  email: siteConfig.email,
  sameAs: [siteConfig.instagram, siteConfig.facebook].filter(Boolean),
});

export const websiteLd = (): Json => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteUrl,
  inLanguage: "en-IN",
});

export const faqLd = (items: FaqItem[]): Json => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((it) => ({
    "@type": "Question",
    name: it.q,
    acceptedAnswer: { "@type": "Answer", text: it.a },
  })),
});

/** A product page: what it is and what it costs (rupees). */
export const serviceLd = ({ name, description, path, price }: { name: string; description: string; path: string; price: number }): Json => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  description,
  url: `${siteUrl}${path}`,
  provider: { "@type": "Organization", name: siteConfig.name, url: siteUrl },
  areaServed: "IN",
  offers: { "@type": "Offer", price: String(price), priceCurrency: "INR", url: `${siteUrl}${path}` },
});
