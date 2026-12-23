"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { getCurrentUser, homeFor, requireUser } from "./dal";
import { DUMMY_HASH, hashPassword, passwordProblem, verifyPassword } from "./password";
import { clearFailures, isLimited, recordFailure } from "./rate-limit";
import { createSession, destroyAllSessions, destroySession } from "./session";

export type LoginState = { error?: string; username?: string } | undefined;

const WRONG = "User ID or password is incorrect.";

/** Only allow redirects back into this site. */
const safeNext = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : null;
};

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Enter your User ID and password.", username };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const keys = [`u:${username}`, `ip:${ip}`];
  if (keys.some(isLimited)) return { error: "Too many attempts. Please wait 15 minutes and try again.", username };

  const [user] = await db
    .select({ id: schema.users.id, passwordHash: schema.users.passwordHash, role: schema.users.role, isActive: schema.users.isActive })
    .from(schema.users)
    .where(eq(schema.users.username, username))
    .limit(1);

  // Always run a hash comparison so response time doesn't reveal which User IDs exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    keys.forEach(recordFailure);
    return { error: WRONG, username };
  }
  if (!user.isActive) return { error: "This account is turned off. Please contact us.", username };
  // the admin sign-in page only lets admins in
  if (form.get("scope") === "admin" && user.role !== "admin") {
    return { error: "This sign-in is for admins. Customers sign in at /login.", username };
  }

  keys.forEach(clearFailures);
  await createSession(user.id);
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, user.id));
  redirect(safeNext(form.get("next")) ?? homeFor(user.role));
}

export async function logout() {
  const me = await getCurrentUser();
  await destroySession();
  redirect(me?.role === "admin" ? "/admin/login" : "/login");
}

export type PasswordState = { error?: string; ok?: boolean } | undefined;

export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const me = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  const [row] = await db.select({ hash: schema.users.passwordHash }).from(schema.users).where(eq(schema.users.id, me.id)).limit(1);
  if (!row || !(await verifyPassword(current, row.hash))) return { error: "Your current password is incorrect." };
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  if (next !== confirm) return { error: "The new passwords don't match." };
  if (next === current) return { error: "Choose a password different from the current one." };

  await db
    .update(schema.users)
    .set({ passwordHash: await hashPassword(next), mustChangePassword: false })
    .where(eq(schema.users.id, me.id));
  // sign out other devices, keep this one signed in
  await destroyAllSessions(me.id);
  await createSession(me.id);
  // the verify step sends the user on to where they were going
  const to = safeNext(form.get("redirectTo"));
  if (to) redirect(to);
  return { ok: true };
}
