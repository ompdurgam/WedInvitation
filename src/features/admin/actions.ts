"use server";

// Admin console actions. Every one checks the admin role itself (server actions are public
// endpoints), validates its ids, and writes the activity log.
import { and, eq, like, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { publicPath } from "@/features/studio";
import { logEvent } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/dal";
import { isUuid } from "@/lib/ids";

const { sites: s, sessions: ss, users: u } = schema;

const refresh = (...paths: string[]) => {
  revalidatePath("/admin", "layout");
  for (const p of paths) revalidatePath(p);
};

/** Take a live page offline (its content is kept; the couple can publish again). */
export async function adminUnpublish(siteId: string): Promise<void> {
  const me = await requireAdmin();
  if (!isUuid(siteId)) return;
  const [site] = await db
    .update(s)
    .set({ status: "draft", updatedAt: new Date() })
    .where(and(eq(s.id, siteId), ne(s.status, "draft")))
    .returning({ kind: s.kind, slug: s.slug, ownerId: s.ownerId });
  if (!site) return;
  await logEvent({ actor: me, action: "site.unpublished", summary: `Took ${publicPath(site.kind, site.slug)} offline (admin)`, target: { type: "site", id: siteId } });
  refresh(publicPath(site.kind, site.slug), "/studio", `/admin/customers/${site.ownerId}`);
}

/** Keep a published page online for 12 more months (from today if it has already run out). */
export async function adminExtend(siteId: string): Promise<void> {
  const me = await requireAdmin();
  if (!isUuid(siteId)) return;
  const [site] = await db
    .update(s)
    .set({
      expiresAt: sql`greatest(coalesce(${s.expiresAt}, now()), now()) + interval '12 months'`,
      status: sql`case when ${s.status} = 'expired' then 'published'::site_status else ${s.status} end`,
    })
    .where(and(eq(s.id, siteId), ne(s.status, "draft")))
    .returning({ kind: s.kind, slug: s.slug, ownerId: s.ownerId, expiresAt: s.expiresAt });
  if (!site) return;
  const until = site.expiresAt?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  await logEvent({ actor: me, action: "site.extended", summary: `Extended ${publicPath(site.kind, site.slug)} to ${until}`, target: { type: "site", id: siteId } });
  refresh(publicPath(site.kind, site.slug), `/admin/customers/${site.ownerId}`);
}

/** Delete a website or invitation for good. Its orders are kept for the accounts. */
export async function adminDeleteSite(siteId: string): Promise<void> {
  const me = await requireAdmin();
  if (!isUuid(siteId)) return;
  const [site] = await db.delete(s).where(eq(s.id, siteId)).returning({ kind: s.kind, slug: s.slug, ownerId: s.ownerId, status: s.status });
  if (!site) return;
  const [owner] = await db.select({ username: u.username }).from(u).where(eq(u.id, site.ownerId)).limit(1);
  await logEvent({
    actor: me,
    action: "site.deleted",
    summary: `Deleted the ${site.kind === "website" ? "website" : "invitation"} ${site.slug} of ${owner?.username ?? "a customer"}`,
    target: { type: "site", id: siteId },
    meta: { ownerId: site.ownerId, slug: site.slug, kind: site.kind },
  });
  refresh(publicPath(site.kind, site.slug), "/studio", `/admin/customers/${site.ownerId}`);
}

/** End one signed-in browser. The ref is the first 16 characters of the session's hash. */
export async function adminRevokeSession(ref: string): Promise<void> {
  const me = await requireAdmin();
  if (typeof ref !== "string" || !/^[0-9a-f]{16}$/.test(ref)) return;
  const [row] = await db.select({ id: ss.id, userId: ss.userId }).from(ss).where(like(ss.id, `${ref}%`)).limit(2);
  if (!row) return;
  const [owner] = await db.select({ username: u.username }).from(u).where(eq(u.id, row.userId)).limit(1);
  await db.delete(ss).where(eq(ss.id, row.id));
  await logEvent({ actor: me, action: "session.revoked", summary: `Signed out one device of ${owner?.username ?? "a user"}`, target: { type: "user", id: row.userId } });
  refresh(`/admin/customers/${row.userId}`);
}

/** Sign a customer out on every device (their password stays the same). */
export async function adminSignOutUser(userId: string): Promise<void> {
  const me = await requireAdmin();
  if (!isUuid(userId) || userId === me.id) return;
  const [user] = await db.select({ username: u.username }).from(u).where(eq(u.id, userId)).limit(1);
  if (!user) return;
  await db.delete(ss).where(eq(ss.userId, userId));
  await logEvent({ actor: me, action: "session.signed_out_user", summary: `Signed ${user.username} out everywhere`, target: { type: "user", id: userId } });
  refresh(`/admin/customers/${userId}`);
}

/** Sign every customer out at once (after a suspected leak). Admins stay signed in. */
export async function adminSignOutAllCustomers(): Promise<void> {
  const me = await requireAdmin();
  const gone = await db
    .delete(ss)
    .where(sql`${ss.userId} in (select ${u.id} from ${u} where ${u.role} = 'customer')`)
    .returning({ id: ss.id });
  await logEvent({ actor: me, action: "session.signed_out_all", summary: `Signed out every customer (${gone.length} ${gone.length === 1 ? "device" : "devices"})` });
  refresh();
}
