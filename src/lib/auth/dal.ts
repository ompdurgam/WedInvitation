// Data access layer for auth: the one place that decides who the current user is.
// Every protected page and server action calls requireUser() / requireAdmin().
import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import { readSession } from "./session";

/** Safe-to-render user fields (never the password hash). */
export type CurrentUser = {
  id: string;
  username: string;
  name: string | null;
  role: "admin" | "customer";
  mustChangePassword: boolean;
};

/** The logged-in, active user, or null. Memoised for one render pass. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;
  const [user] = await db
    .select({
      id: schema.users.id,
      username: schema.users.username,
      name: schema.users.name,
      role: schema.users.role,
      mustChangePassword: schema.users.mustChangePassword,
      isActive: schema.users.isActive,
    })
    .from(schema.users)
    .where(eq(schema.users.id, session.userId))
    .limit(1);
  if (!user?.isActive) return null;
  const { isActive: _active, ...safe } = user;
  return safe;
});

/** Where each role lands after logging in. */
export const homeFor = (role: CurrentUser["role"]) => (role === "admin" ? "/admin" : "/studio");

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/studio");
  if (user.mustChangePassword) redirect("/studio/verify");
  return user;
}

/** Signed in AND has set their own password (the verify step). Use for every studio page. */
export async function requireVerifiedUser(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.mustChangePassword) redirect("/studio/verify");
  return user;
}
