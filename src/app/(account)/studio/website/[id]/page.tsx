import type { Metadata } from "next";
import { paymentGate } from "@/features/payments/lib/gate";
import { WebsiteEditor } from "@/features/studio";
import { getEditableSite } from "@/features/studio/lib/access";
import { sanitizeSiteData } from "@/features/studio/lib/sanitize";
import { defaultSiteData } from "@/features/website-builder";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Edit website" };

export default async function EditWebsitePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ welcome?: string; pay?: string }> }) {
  const [user, { id }, { welcome, pay }] = await Promise.all([requireVerifiedUser(), params, searchParams]);
  const startPay = pay === "combo" || pay === "single" ? pay : undefined;
  const site = await getEditableSite(user, id, "website");
  const back = user.role === "admin" && site.ownerId !== user.id ? { href: `/admin/customers/${site.ownerId}`, label: "Customer" } : undefined;
  return (
    <WebsiteEditor
      welcomeId={welcome === "1" ? user.username : undefined}
      site={{ id: site.id, slug: site.slug, live: site.status === "published", content: sanitizeSiteData(site.content) ?? defaultSiteData(), back, payment: await paymentGate(user, site), startPay }}
    />
  );
}
