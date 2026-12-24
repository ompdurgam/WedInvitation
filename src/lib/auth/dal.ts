// Data access layer for auth: the one place that decides who the current user is.
// Every protected page and server action calls requireUser() / requireAdmin().
import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { readSessionUser } from "./session";

/** Safe-to-render user fields (never the password hash). */
export type CurrentUser = {
  id: string;
  username: string;
  name: string | null;
  role: "admin" | "customer";
  mustChangePassword: boolean;
};

/** The logged-in, active user, or null. One database round-trip, memoised for one render pass. */
export const getCurrentUser = cache((): Promise<CurrentUser | null> => readSessionUser());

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
