// Rate limits for sign-in, sign-up, password changes and payments.
// Counters live in the database, so every server instance shares them and restarts don't reset them.
import "server-only";
import { eq, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";

const WINDOW_MS = 15 * 60 * 1000;
const WINDOW_SQL = sql.raw(`interval '${WINDOW_MS / 1000} seconds'`);
const MAX_FAILURES = 5;
const t = schema.rateLimits;
const norm = (key: string) => key.slice(0, 200);

/** True when `key` has reached `max` attempts in the current 15-minute window. */
export async function isLimited(key: string, max = MAX_FAILURES): Promise<boolean> {
  const [row] = await db.select({ count: t.count, windowStart: t.windowStart }).from(t).where(eq(t.key, norm(key))).limit(1);
  return !!row && Date.now() - row.windowStart.getTime() < WINDOW_MS && row.count >= max;
}

/** Count one attempt (atomic, so parallel requests can't slip past the limit). */
export async function recordFailure(key: string): Promise<number> {
  const [row] = await db
    .insert(t)
    .values({ key: norm(key), count: 1 })
    .onConflictDoUpdate({
      target: t.key,
      set: {
        count: sql`case when ${t.windowStart} < now() - ${WINDOW_SQL} then 1 else ${t.count} + 1 end`,
        windowStart: sql`case when ${t.windowStart} < now() - ${WINDOW_SQL} then now() else ${t.windowStart} end`,
      },
    })
    .returning({ count: t.count });
  // housekeeping, now and then: drop expired windows
  if (Math.random() < 0.02) await db.delete(t).where(lt(t.windowStart, new Date(Date.now() - WINDOW_MS)));
  return row?.count ?? 1;
}

/** Count an attempt and say whether it went over `max` (for actions limited per use, like payments). */
export async function overLimit(key: string, max: number): Promise<boolean> {
  return (await recordFailure(key)) > max;
}

export async function clearFailures(key: string): Promise<void> {
  await db.delete(t).where(eq(t.key, norm(key)));
}
