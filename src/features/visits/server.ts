// Guest visit counting and reading. Server only.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { MAX_VIEWS_PER_VISITOR, istDay } from "./lib/pure";

const { siteVisitDays: v, siteVisitorsSeen: seen, settings } = schema;

let salt: string | null = null;
/** A secret kept in the settings table, so hashes can't be matched back to an address. */
async function visitSalt(): Promise<string> {
  if (salt) return salt;
  await db.insert(settings).values({ key: "visit_salt", value: randomBytes(32).toString("hex") }).onConflictDoNothing();
  const [row] = await db.select({ value: settings.value }).from(settings).where(eq(settings.key, "visit_salt")).limit(1);
  salt = String(row.value);
  return salt;
}

/**
 * Count one open of a published page. The visitor is told apart by a salted hash of their address
 * and browser for today only; the address itself is never stored, and yesterday's hashes are deleted.
 */
export async function recordVisit(siteId: string, ip: string, userAgent: string): Promise<void> {
  const day = istDay();
  const hash = createHash("sha256").update(`${await visitSalt()}|${day}|${siteId}|${ip}|${userAgent}`).digest("base64url").slice(0, 22);
  const [mark] = await db
    .insert(seen)
    .values({ siteId, day, hash })
    .onConflictDoUpdate({ target: [seen.siteId, seen.day, seen.hash], set: { views: sql`${seen.views} + 1` } })
    .returning({ views: seen.views });
  const opens = mark?.views ?? 1;
  if (opens > MAX_VIEWS_PER_VISITOR) return;
  const newVisitor = opens === 1 ? 1 : 0;
  await db
    .insert(v)
    .values({ siteId, day, views: 1, visitors: newVisitor })
    .onConflictDoUpdate({ target: [v.siteId, v.day], set: { views: sql`${v.views} + 1`, visitors: sql`${v.visitors} + ${newVisitor}` } });
  // now and then, forget who visited before yesterday
  if (Math.random() < 0.02) await db.delete(seen).where(lt(seen.day, istDay(new Date(Date.now() - 86_400_000))));
}

/** The couple themselves and admins don't count as guests. */
export async function countsAsGuest(ownerId: string): Promise<boolean> {
  const me = await getCurrentUser().catch(() => null);
  return !me || (me.id !== ownerId && me.role !== "admin");
}

export type VisitStats = { views: number; visitors: number; visitors7: number; today: number; days: { day: string; visitors: number }[] };

const EMPTY: VisitStats = { views: 0, visitors: 0, visitors7: 0, today: 0, days: [] };

/**
 * Totals per page: all-time views and visitors, visitors in the last 7 days and today, and the
 * last 14 days for a small chart. Callers check who may see which pages.
 */
export async function visitStats(siteIds: string[]): Promise<Map<string, VisitStats>> {
  const ids = [...new Set(siteIds)];
  const out = new Map<string, VisitStats>();
  if (!ids.length) return out;
  const today = istDay();
  const d7 = istDay(new Date(Date.now() - 6 * 86_400_000));
  const d14 = istDay(new Date(Date.now() - 13 * 86_400_000));
  const totals = await db
    .select({
      siteId: v.siteId,
      views: sql<number>`coalesce(sum(${v.views}), 0)`.mapWith(Number),
      visitors: sql<number>`coalesce(sum(${v.visitors}), 0)`.mapWith(Number),
      visitors7: sql<number>`coalesce(sum(${v.visitors}) filter (where ${v.day} >= ${d7}), 0)`.mapWith(Number),
      today: sql<number>`coalesce(sum(${v.visitors}) filter (where ${v.day} = ${today}), 0)`.mapWith(Number),
    })
    .from(v)
    .where(inArray(v.siteId, ids))
    .groupBy(v.siteId);
  const recent = await db
    .select({ siteId: v.siteId, day: v.day, visitors: v.visitors })
    .from(v)
    .where(and(inArray(v.siteId, ids), gte(v.day, d14)));
  for (const id of ids) {
    const t = totals.find((x) => x.siteId === id);
    const byDay = new Map(recent.filter((r) => r.siteId === id).map((r) => [r.day, r.visitors]));
    const days = Array.from({ length: 14 }, (_, i) => {
      const day = istDay(new Date(Date.now() - (13 - i) * 86_400_000));
      return { day, visitors: byDay.get(day) ?? 0 };
    });
    out.set(id, t ? { views: t.views, visitors: t.visitors, visitors7: t.visitors7, today: t.today, days } : { ...EMPTY, days });
  }
  return out;
}
