import type { Metadata } from "next";
import { defaultInviteData } from "@/features/digital-invite";
import { paymentGate } from "@/features/payments/lib/gate";
import { InviteEditor } from "@/features/studio";
import { getEditableSite } from "@/features/studio/lib/access";
import { sanitizeInviteData } from "@/features/studio/lib/sanitize";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Edit invitation" };

export default async function EditInvitationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pay?: string }> }) {
  const [user, { id }, { pay }] = await Promise.all([requireVerifiedUser(), params, searchParams]);
  const startPay = pay === "combo" || pay === "single" ? pay : undefined;
  const site = await getEditableSite(user, id, "digital_invite");
  // fill in fields added after this invitation was created
  const content = sanitizeInviteData({ ...defaultInviteData(), ...(site.content as object) }) ?? defaultInviteData();
  const back = user.role === "admin" && site.ownerId !== user.id ? { href: `/admin/customers/${site.ownerId}`, label: "Customer" } : undefined;
  return <InviteEditor site={{ id: site.id, slug: site.slug, live: site.status === "published", content, back, payment: await paymentGate(user, site), startPay }} />;
}
