import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/seo";

/** Marketing pages are public; accounts, couples' own pages and demos stay out of search. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/studio", "/admin", "/login", "/signup", "/website/", "/invitation/", "/w/", "/demo/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
