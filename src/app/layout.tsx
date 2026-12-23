import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/config/fonts";
import { siteUrl } from "@/config/seo";
import { siteConfig } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: "Wedding invitation cards, animated digital invitations and wedding websites for Indian weddings, with RSVP on WhatsApp.",
  applicationName: siteConfig.name,
  keywords: [
    "wedding invitation", "digital wedding invitation", "wedding e-invite", "wedding card maker",
    "wedding website", "Indian wedding invitation", "WhatsApp wedding invitation", "online wedding card",
  ],
  openGraph: { type: "website", siteName: siteConfig.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fffbf9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={fontVariables} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
