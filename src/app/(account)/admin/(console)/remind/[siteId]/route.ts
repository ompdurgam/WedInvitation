import { siteUrl } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { getReminderTarget } from "@/features/admin/queries";
import { reminderFor, reminderText, waLink, waNumber } from "@/features/admin/lib/remind";
import { publicPath } from "@/features/studio";
import { logEvent } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/dal";

const PRODUCT = { website: "wedding website", digital_invite: "digital invitation" } as const;

/**
 * /admin/remind/<page id>: write the right WhatsApp reminder for this page (publish, renew
 * or bring back), note it in the activity log, and open WhatsApp with it ready to send.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ siteId: string }> }) {
  const me = await requireAdmin();
  const { siteId } = await params;
  const page = await getReminderTarget(siteId);
  const back = (path: string) => new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
  if (!page) return back("/admin/sites");
  const number = waNumber(page.phone);
  if (!number) return back(`/admin/customers/${page.ownerId}`);

  const type = reminderFor(page);
  const text = reminderText(type, {
    name: page.name,
    username: page.username,
    product: PRODUCT[page.kind],
    url: `${siteUrl}${publicPath(page.kind, page.slug)}`.replace(/^https?:\/\//, ""),
    studioUrl: `${siteUrl}/studio`,
    brand: siteConfig.name,
    until: page.expiresAt,
  });
  const what = { publish: "publish their", renew: "renew their", expired: "bring back their" }[type];
  await logEvent({
    actor: me,
    action: "customer.reminded",
    summary: `WhatsApp reminder to ${page.username}: ${what} ${PRODUCT[page.kind]} ${page.slug}`,
    target: { type: "site", id: page.id },
    meta: { type, ownerId: page.ownerId },
  });
  return new Response(null, { status: 303, headers: { Location: waLink(number, text), "Cache-Control": "no-store" } });
}
