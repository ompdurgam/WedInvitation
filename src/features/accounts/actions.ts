"use server";

// Admin-only account management. Every action checks the admin role itself,
// because server actions are reachable like public endpoints.
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/dal";
import { isUuid } from "@/lib/ids";

const MAX_NAME = 100;
const MAX_EMAIL = 254;
import { generatePassword, hashPassword, passwordProblem, suggestUsername, USERNAME_PATTERN } from "@/lib/auth/password";
import { destroyAllSessions } from "@/lib/auth/session";
import { normalisePhone } from "./lib/phone";

/** Shown to the admin once, right after creating or resetting an account. */
export type Credentials = { name: string | null; username: string; password: string; phone: string | null };

export type CreateState =
  | { error?: string; fields?: Record<string, string>; credentials?: Credentials }
  | undefined;

type PgError = { code?: string; constraint_name?: string; message?: string; cause?: unknown };

/** True when Postgres rejected a duplicate on the named unique constraint (Drizzle wraps the error in `cause`). */
const isUniqueViolation = (e: unknown, constraint: string): boolean => {
  if (typeof e !== "object" || e === null) return false;
  const err = e as PgError;
  if (err.code === "23505") return String(err.constraint_name ?? err.message ?? "").includes(constraint);
  return isUniqueViolation(err.cause, constraint);
};

export async function createCustomer(_prev: CreateState, form: FormData): Promise<CreateState> {
  await requireAdmin();
  const fields = {
    name: String(form.get("name") ?? "").trim(),
    username: String(form.get("username") ?? "").trim().toLowerCase(),
    phone: String(form.get("phone") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  };

  if (!fields.name) return { error: "Enter the customer's name.", fields };
  if (fields.name.length > MAX_NAME) return { error: `Keep the name under ${MAX_NAME} characters.`, fields };
  const username = fields.username || suggestUsername(fields.name);
  if (!USERNAME_PATTERN.test(username)) {
    return { error: "User ID: 3–32 characters, lowercase letters, numbers, dot, dash or underscore.", fields };
  }
  let phone: string | null = null;
  if (fields.phone) {
    phone = normalisePhone(fields.phone);
    if (!phone) return { error: "That phone number doesn't look right. Use a 10-digit mobile number.", fields };
  }
  const password = fields.password || generatePassword();
  if (fields.password) {
    const problem = passwordProblem(fields.password);
    if (problem) return { error: `Password: ${problem}`, fields };
  }

  try {
    await db.insert(schema.users).values({
      username,
      name: fields.name,
      phone,
      passwordHash: await hashPassword(password),
      role: "customer",
      mustChangePassword: true,
    });
  } catch (e) {
    if (isUniqueViolation(e, "username")) return { error: `The User ID "${username}" is taken. Try another.`, fields };
    if (isUniqueViolation(e, "phone")) return { error: "Another account already uses this phone number.", fields };
    throw e;
  }

  revalidatePath("/admin", "layout");
  return { credentials: { name: fields.name, username, password, phone } };
}

export type ResetState = { error?: string; credentials?: Credentials } | undefined;

export async function resetPassword(userId: string, _prev: ResetState, _form: FormData): Promise<ResetState> {
  await requireAdmin();
  if (!isUuid(userId)) return { error: "Account not found." };
  const [user] = await db
    .select({ name: schema.users.name, username: schema.users.username, phone: schema.users.phone, role: schema.users.role })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!user) return { error: "Account not found." };
  if (user.role === "admin") return { error: "Admins change their own password under Account (/studio/account)." };

  const password = generatePassword();
  await db
    .update(schema.users)
    .set({ passwordHash: await hashPassword(password), mustChangePassword: true })
    .where(eq(schema.users.id, userId));
  await destroyAllSessions(userId); // old password's sessions end now
  revalidatePath("/admin", "layout");
  return { credentials: { name: user.name, username: user.username, password, phone: user.phone } };
}

export async function setActive(userId: string, active: boolean) {
  const me = await requireAdmin();
  if (!isUuid(userId) || typeof active !== "boolean") return;
  if (userId === me.id) return; // never lock yourself out
  await db.update(schema.users).set({ isActive: active }).where(eq(schema.users.id, userId));
  if (!active) await destroyAllSessions(userId);
  revalidatePath("/admin", "layout");
}

export type UpdateState = { error?: string; ok?: boolean } | undefined;

/** Edit a customer's name, User ID, WhatsApp number and email. */
export async function updateCustomer(userId: string, _prev: UpdateState, form: FormData): Promise<UpdateState> {
  await requireAdmin();
  const name = String(form.get("name") ?? "").trim();
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const phoneRaw = String(form.get("phone") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();

  if (!isUuid(userId)) return { error: "Customer not found." };
  if (!name) return { error: "Enter the customer's name." };
  if (name.length > MAX_NAME) return { error: `Keep the name under ${MAX_NAME} characters.` };
  if (email.length > MAX_EMAIL) return { error: "That email address is too long." };
  if (!USERNAME_PATTERN.test(username)) return { error: "User ID: 3–32 characters, lowercase letters, numbers, dot, dash or underscore." };
  let phone: string | null = null;
  if (phoneRaw) {
    phone = normalisePhone(phoneRaw);
    if (!phone) return { error: "That phone number doesn't look right. Use a 10-digit mobile number." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email address doesn't look right." };

  const [user] = await db.select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, userId)).limit(1);
  if (!user || user.role !== "customer") return { error: "Customer not found." };

  try {
    await db
      .update(schema.users)
      .set({ name, username, phone, email: email || null, updatedAt: new Date() })
      .where(eq(schema.users.id, userId));
  } catch (e) {
    if (isUniqueViolation(e, "username")) return { error: `The User ID "${username}" is taken.` };
    if (isUniqueViolation(e, "phone")) return { error: "Another account already uses this phone number." };
    if (isUniqueViolation(e, "email")) return { error: "Another account already uses this email." };
    throw e;
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Delete a customer and everything they made (websites, invitations, RSVPs). */
export async function deleteCustomer(userId: string) {
  await requireAdmin();
  if (!isUuid(userId)) return;
  const [user] = await db.select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, userId)).limit(1);
  if (!user || user.role !== "customer") return;
  await db.delete(schema.users).where(eq(schema.users.id, userId));
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
