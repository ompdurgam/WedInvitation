import type { MetadataRoute } from "next";
import { publicPages, siteUrl } from "@/config/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return publicPages.map((p) => ({
    url: `${siteUrl}${p.path === "/" ? "" : p.path}`,
    lastModified: now,
    changeFrequency: p.priority >= 0.9 ? "weekly" : "monthly",
    priority: p.priority,
  }));
}
