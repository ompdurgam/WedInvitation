"use server";

// Public sign-up: anyone can create a customer account and go straight to their studio.
// Server actions are reachable like public endpoints, so everything is checked here.
import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/redirect";
import { db, schema } from "@/db";
import { logEvent } from "@/lib/audit";
import { getCurrentUser, homeFor } from "@/lib/auth/dal";
import { hashPassword, passwordProblem, suggestUsername, USERNAME_PATTERN } from "@/lib/auth/password";
import { clientIp } from "@/lib/auth/client-ip";
import { isLimited, recordFailure } from "@/lib/auth/rate-limit";
import { createSession } from "@/lib/auth/session";
import { isUniqueViolation } from "./lib/db-errors";
import { normalisePhone } from "./lib/phone";

const MAX_NAME = 100;

export type SignupState = { error?: string; fields?: { name: string; phone: string } } | undefined;

/** "Ananya & Kabir" → "ananya.kabir", then "ananya.kabir.4821" if that's taken. Admins can change it later. */
function candidateIds(name: string): string[] {
  const base = suggestUsername(name).slice(0, 26).replace(/[._-]+$/, "");
  const ids = [base];
  for (let i = 0; i < 6; i++) ids.push(`${base}.${Math.floor(1000 + Math.random() * 9000)}`);
  return ids.filter((id) => USERNAME_PATTERN.test(id));
}

export async function signup(_prev: SignupState, form: FormData): Promise<SignupState> {
  const me = await getCurrentUser();
  if (me) redirect(homeFor(me.role));

  const fields = {
    name: String(form.get("name") ?? "").trim().slice(0, MAX_NAME + 1),
    phone: String(form.get("phone") ?? "").trim().slice(0, 32),
  };
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  // Hidden field that people never see; bots that fill every field get a polite error.
  if (String(form.get("website") ?? "") !== "") return { error: "Something went wrong. Please try again.", fields };

  const ip = await clientIp();
  const key = `signup:${ip}`;
  if (await isLimited(key)) return { error: "Too many new accounts from this network. Please try again in 15 minutes.", fields };

  if (!fields.name) return { error: "Enter your name.", fields };
  if (fields.name.length > MAX_NAME) return { error: `Keep your name under ${MAX_NAME} characters.`, fields };
  const phone = normalisePhone(fields.phone);
  if (!phone) return { error: "Enter your 10-digit WhatsApp number.", fields };
  if (password.length > 256) return { error: "Password: keep it under 256 characters.", fields };
  const problem = passwordProblem(password);
  if (problem) return { error: `Password: ${problem}`, fields };
  if (password !== confirm) return { error: "The two passwords don't match.", fields };
  if (form.get("agree") !== "on") return { error: "Please agree to the Terms and Privacy Policy.", fields };

  const passwordHash = await hashPassword(password);
  let id: string | undefined;
  let madeId = "";
  for (const username of candidateIds(fields.name)) {
    try {
      const [row] = await db
        .insert(schema.users)
        .values({
          username,
          name: fields.name,
          phone,
          passwordHash,
          role: "customer",
          mustChangePassword: false, // they chose this password themselves
          lastLoginAt: new Date(),
        })
        .returning({ id: schema.users.id });
      id = row.id;
      madeId = username;
      break;
    } catch (e) {
      if (isUniqueViolation(e, "phone")) return { error: "This number already has an account. Sign in instead.", fields };
      if (!isUniqueViolation(e, "username")) throw e;
      // User ID taken: try the next candidate
    }
  }
  if (!id) return { error: "Something went wrong. Please try again.", fields };

  await logEvent({ actor: { id, username: madeId, role: "customer" }, action: "customer.signed_up", summary: `${madeId} signed up`, target: { type: "user", id } });
  await recordFailure(key); // counts accounts made from this network, at most 5 per 15 minutes
  await createSession(id);
  redirect(safeNext(form.get("next")) ?? "/studio?welcome=1");
}
