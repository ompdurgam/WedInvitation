import "server-only";
import { and, desc, eq, gt, isNull, or } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import type { InviteData } from "@/features/digital-invite";
import type { SiteData } from "@/features/website-builder";
import { requireVerifiedUser } from "@/lib/auth/dal";

export type StudioSite = {
  id: string;
  kind: "website" | "digital_invite";
  slug: string;
  status: "draft" | "published" | "expired";
  title: string;
  weddingDate: string | null;
  updatedAt: string;
};

/** The signed-in user's websites and invitations, newest change first. */
export async function listMySites(): Promise<StudioSite[]> {
  const me = await requireVerifiedUser();
  const rows = await db
    .select({
      id: schema.sites.id,
      kind: schema.sites.kind,
      slug: schema.sites.slug,
      status: schema.sites.status,
      content: schema.sites.content,
      weddingDate: schema.sites.weddingDate,
      updatedAt: schema.sites.updatedAt,
    })
    .from(schema.sites)
    .where(eq(schema.sites.ownerId, me.id))
    .orderBy(desc(schema.sites.updatedAt));
  return rows.map(({ content, updatedAt, ...r }) => ({ ...r, title: titleOf(r.kind, content), updatedAt: updatedAt.toISOString() }));
}

const titleOf = (kind: StudioSite["kind"], c: SiteData | InviteData) =>
  kind === "website" ? `${(c as SiteData).p1} & ${(c as SiteData).p2}` : `${(c as InviteData).one} & ${(c as InviteData).two}`;

/** A live (published, not expired) site for its public address. Cached per request. */
export const getPublishedSite = cache(async (kind: StudioSite["kind"], slug: string) => {
  const [site] = await db
    .select({ id: schema.sites.id, content: schema.sites.content, ownerId: schema.sites.ownerId })
    .from(schema.sites)
    .where(
      and(
        eq(schema.sites.slug, slug),
        eq(schema.sites.kind, kind),
        eq(schema.sites.status, "published"),
        or(isNull(schema.sites.expiresAt), gt(schema.sites.expiresAt, new Date())),
      ),
    )
    .limit(1);
  return site ?? null;
});
