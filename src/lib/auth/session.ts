// Database-backed sessions. The browser gets a random token in an httpOnly cookie;
// the database stores only the token's SHA-256 hash, so a leaked database can't log anyone in.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { db, schema } from "@/db";
import { SESSION_COOKIE } from "./cookie";

const SESSION_DAYS = 30;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;

  // Housekeeping runs alongside the insert: drop this user's expired sessions, and on about one
  // sign-in in fifty everyone's, so sessions of people who never come back don't pile up.
  const expired = lt(schema.sessions.expiresAt, new Date());
  await Promise.all([
    db.insert(schema.sessions).values({ id: hashToken(token), userId, expiresAt, userAgent }),
    db.delete(schema.sessions).where(Math.random() < 0.02 ? expired : and(eq(schema.sessions.userId, userId), expired)),
  ]);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** The active user behind this request's session cookie, in one query (session joined to user). */
export async function readSessionUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const u = schema.users;
  const [row] = await db
    .select({ id: u.id, username: u.username, name: u.name, role: u.role, mustChangePassword: u.mustChangePassword })
    .from(schema.sessions)
    .innerJoin(u, eq(u.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, hashToken(token)), gt(schema.sessions.expiresAt, new Date()), eq(u.isActive, true)))
    .limit(1);
  return row ?? null;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, hashToken(token)));
  // expire it with the same attributes it was set with (a __Host- cookie is only cleared by a Secure Set-Cookie)
  store.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

/** Log a user out everywhere (after a password reset or when the account is deactivated). */
export async function destroyAllSessions(userId: string) {
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}
