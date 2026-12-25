import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { paymentGate } from "@/features/payments/lib/gate";
import { getCurrentUser } from "@/lib/auth/dal";

/**
 * GET /api/me/pages: whether someone is signed in (and as admin or customer), and their own websites and invitations with
 * whether each still needs paying. The home page asks this from the browser, so the page itself
 * stays fully cached for everyone and only the pricing buttons change for a signed-in couple.
 */
export async function GET() {
  const headers = { "cache-control": "private, no-store", "x-robots-tag": "noindex" };
  const me = await getCurrentUser();
  if (!me) return Response.json({ signedIn: false, pages: [] }, { headers });

  const s = schema.sites;
  const rows = await db
    .select({ id: s.id, kind: s.kind, ownerId: s.ownerId, paidOrderId: s.paidOrderId, status: s.status })
    .from(s)
    .where(eq(s.ownerId, me.id))
    .orderBy(desc(s.updatedAt));
  const pages = await Promise.all(
    rows.map(async (r) => ({ id: r.id, kind: r.kind, live: r.status === "published", paid: !(await paymentGate(me, r)).needed })),
  );
  return Response.json({ signedIn: true, role: me.role, pages }, { headers });
}
