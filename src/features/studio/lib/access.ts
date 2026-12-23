// Who may open a site in the studio: its owner, a member (partner, planner) or an admin.
import "server-only";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import type { CurrentUser } from "@/lib/auth/dal";
import { isUuid } from "@/lib/ids";

export type EditableSite = typeof schema.sites.$inferSelect;

/** The site, if `user` may edit it; otherwise null. */
export async function findEditableSite(user: CurrentUser, id: string): Promise<EditableSite | null> {
  if (!isUuid(id)) return null;
  const [site] = await db.select().from(schema.sites).where(eq(schema.sites.id, id)).limit(1);
  if (!site) return null;
  if (user.role === "admin" || site.ownerId === user.id) return site;
  const [member] = await db
    .select({ role: schema.siteMembers.role })
    .from(schema.siteMembers)
    .where(and(eq(schema.siteMembers.siteId, id), eq(schema.siteMembers.userId, user.id)))
    .limit(1);
  return member ? site : null;
}

/** Same, for pages: a 404 when missing or not theirs (never reveals that it exists). */
export async function getEditableSite(user: CurrentUser, id: string, kind: EditableSite["kind"]): Promise<EditableSite> {
  const site = await findEditableSite(user, id);
  if (!site || site.kind !== kind) notFound();
  return site;
}
