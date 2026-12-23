import "server-only";
import { count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/dal";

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

/** One customer with their websites and invitations (admin only). */
export async function getCustomer(id: string) {
  await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const u = schema.users;
  const [user] = await db
    .select({
      id: u.id,
      name: u.name,
      username: u.username,
      phone: u.phone,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      mustChangePassword: u.mustChangePassword,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    })
    .from(u)
    .where(eq(u.id, id))
    .limit(1);
  if (!user || user.role !== "customer") return null;
  const sites = await db
    .select({ id: schema.sites.id, kind: schema.sites.kind, slug: schema.sites.slug, status: schema.sites.status, updatedAt: schema.sites.updatedAt, paidOrderId: schema.sites.paidOrderId })
    .from(schema.sites)
    .where(eq(schema.sites.ownerId, id))
    .orderBy(desc(schema.sites.updatedAt));
  return { ...user, sites };
}
