import type { Metadata } from "next";
import { WebsiteEditor } from "@/features/studio";
import { getEditableSite } from "@/features/studio/lib/access";
import { sanitizeSiteData } from "@/features/studio/lib/sanitize";
import { defaultSiteData } from "@/features/website-builder";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Edit website" };

export default async function EditWebsitePage({ params }: { params: Promise<{ id: string }> }) {
  const [user, { id }] = await Promise.all([requireVerifiedUser(), params]);
  const site = await getEditableSite(user, id, "website");
  const back = user.role === "admin" && site.ownerId !== user.id ? { href: `/admin/customers/${site.ownerId}`, label: "Customer" } : undefined;
  return (
    <WebsiteEditor
      site={{ id: site.id, slug: site.slug, live: site.status === "published", content: sanitizeSiteData(site.content) ?? defaultSiteData(), back }}
    />
  );
}
