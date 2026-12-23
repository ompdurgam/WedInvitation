import "server-only";
import { asc, count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin, requireUser } from "@/lib/auth/dal";

/** All customer accounts with how many websites each has (admin only). */
export async function listCustomers() {
  await requireAdmin();
  const u = schema.users;
  return db
    .select({
      id: u.id,
      name: u.name,
      username: u.username,
      phone: u.phone,
      isActive: u.isActive,
      mustChangePassword: u.mustChangePassword,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      sites: count(schema.sites.id),
    })
    .from(u)
    .leftJoin(schema.sites, eq(schema.sites.ownerId, u.id))
    .where(eq(u.role, "customer"))
    .groupBy(u.id)
    .orderBy(desc(u.createdAt));
}

/** The signed-in customer's own websites. */
export async function listMySites() {
  const me = await requireUser();
  return db
    .select({
      id: schema.sites.id,
      slug: schema.sites.slug,
      kind: schema.sites.kind,
      status: schema.sites.status,
      weddingDate: schema.sites.weddingDate,
      updatedAt: schema.sites.updatedAt,
    })
    .from(schema.sites)
    .where(eq(schema.sites.ownerId, me.id))
    .orderBy(asc(schema.sites.createdAt));
}
