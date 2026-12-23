import type { Metadata } from "next";
import { siteConfig } from "./site";

/**
 * The public address of the site, used for canonical links, the sitemap and share previews.
 * Set NEXT_PUBLIC_SITE_URL in production if it differs from https://<domain>.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || `https://${siteConfig.domain}`).replace(/\/+$/, "");

/** The share picture made by src/app/opengraph-image.tsx. Pages that set their own share text must list it again. */
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: `${siteConfig.name}: wedding invitations, cards and websites` };

/** Public marketing pages, for the sitemap (path, priority). */
export const publicPages: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/cards", priority: 0.9 },
  ...["hindi", "marathi", "gujarati", "punjabi", "bengali", "tamil", "telugu", "malayalam", "kannada"].map((l) => ({ path: `/cards/${l}`, priority: 0.8 })),
  { path: "/invitations", priority: 0.9 },
  { path: "/websites/create", priority: 0.9 },
  { path: "/about", priority: 0.5 },
  { path: "/contact", priority: 0.5 },
  { path: "/privacy-policy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
  { path: "/refund-policy", priority: 0.2 },
];

/**
 * Title, description, canonical URL and share-preview text for one page.
 * Pass an absolute title for the home page; others get " · WedInvitation" added.
 */
export function pageMetadata({ title, description, path, absolute = false }: {
  title: string;
  description: string;
  path: string;
  absolute?: boolean;
}): Metadata {
  const full = absolute ? title : `${title} · ${siteConfig.name}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: siteConfig.name, locale: "en_IN", url: path, title: full, description, images: [shareImage] },
    twitter: { card: "summary_large_image", title: full, description, images: [shareImage.url] },
  };
}
