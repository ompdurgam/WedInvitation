"use server";

// Admin-only account management. Every action checks the admin role itself,
// because server actions are reachable like public endpoints.
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/dal";
import { isUuid } from "@/lib/ids";
import { logEvent } from "@/lib/audit";

const MAX_NAME = 100;
const MAX_EMAIL = 254;
import { generatePassword, hashPassword, passwordProblem, suggestUsername, USERNAME_PATTERN } from "@/lib/auth/password";
import { destroyAllSessions } from "@/lib/auth/session";
import { isUniqueViolation } from "./lib/db-errors";
import { normalisePhone } from "./lib/phone";

/** Shown to the admin once, right after creating or resetting an account. */
export type Credentials = { name: string | null; username: string; password: string; phone: string | null };

export type CreateState =
  | { error?: string; fields?: Record<string, string>; credentials?: Credentials }
  | undefined;

export async function createCustomer(_prev: CreateState, form: FormData): Promise<CreateState> {
  const me = await requireAdmin();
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

  let newId: string;
  try {
    const [row] = await db
      .insert(schema.users)
      .values({
        username,
        name: fields.name,
        phone,
        passwordHash: await hashPassword(password),
        role: "customer",
        mustChangePassword: true,
      })
      .returning({ id: schema.users.id });
    newId = row.id;
  } catch (e) {
    if (isUniqueViolation(e, "username")) return { error: `The User ID "${username}" is taken. Try another.`, fields };
    if (isUniqueViolation(e, "phone")) return { error: "Another account already uses this phone number.", fields };
    throw e;
  }

  await logEvent({ actor: me, action: "customer.created", summary: `Created customer ${username}`, target: { type: "user", id: newId } });
  revalidatePath("/admin", "layout");
  return { credentials: { name: fields.name, username, password, phone } };
}

export type ResetState = { error?: string; credentials?: Credentials } | undefined;

export async function resetPassword(userId: string, _prev: ResetState, _form: FormData): Promise<ResetState> {
  const me = await requireAdmin();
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
  await logEvent({ actor: me, action: "customer.password_reset", summary: `Reset the password of ${user.username}`, target: { type: "user", id: userId } });
  revalidatePath("/admin", "layout");
  return { credentials: { name: user.name, username: user.username, password, phone: user.phone } };
}

export async function setActive(userId: string, active: boolean) {
  const me = await requireAdmin();
  if (!isUuid(userId) || typeof active !== "boolean") return;
  if (userId === me.id) return; // never lock yourself out
  const [user] = await db
    .update(schema.users)
    .set({ isActive: active })
    .where(eq(schema.users.id, userId))
    .returning({ username: schema.users.username });
  if (!user) return;
  if (!active) await destroyAllSessions(userId);
  await logEvent({
    actor: me,
    action: active ? "customer.activated" : "customer.deactivated",
    summary: `${active ? "Turned on" : "Turned off"} ${user.username}`,
    target: { type: "user", id: userId },
  });
  revalidatePath("/admin", "layout");
}

export type UpdateState = { error?: string; ok?: boolean } | undefined;

/** Edit a customer's name, User ID, WhatsApp number and email. */
export async function updateCustomer(userId: string, _prev: UpdateState, form: FormData): Promise<UpdateState> {
  const me = await requireAdmin();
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
  await logEvent({ actor: me, action: "customer.updated", summary: `Edited the details of ${username}`, target: { type: "user", id: userId } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Delete a customer and everything they made (websites, invitations, RSVPs). */
export async function deleteCustomer(userId: string) {
  const me = await requireAdmin();
  if (!isUuid(userId)) return;
  const [user] = await db.select({ role: schema.users.role, username: schema.users.username }).from(schema.users).where(eq(schema.users.id, userId)).limit(1);
  if (!user || user.role !== "customer") return;
  await db.delete(schema.users).where(eq(schema.users.id, userId));
  await logEvent({ actor: me, action: "customer.deleted", summary: `Deleted customer ${user.username} and their pages`, target: { type: "user", id: userId } });
  revalidatePath("/admin", "layout");
  redirect("/admin/customers");
}
