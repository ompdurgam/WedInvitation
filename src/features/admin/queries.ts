// Admin console data. Every function checks the admin role itself. Server only.
import "server-only";
import { and, asc, count, desc, eq, gt, gte, ilike, inArray, isNotNull, isNull, lt, lte, or, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/dal";
import { AUDIT_GROUPS } from "@/lib/audit";
import { isUuid } from "@/lib/ids";
import { PAGE_SIZE, type Page } from "./lib/params";
import type { Range } from "./lib/range";
import { istDay } from "@/features/visits/lib/pure";

const { users: u, sites: s, orders: o, auditEvents: e, sessions: ss, payments: p, siteVisitDays: vd } = schema;

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);
const daysAhead = (n: number) => new Date(Date.now() + n * DAY);
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
/** a time inside raw SQL (the driver only converts Dates for column helpers like gte()) */
const ts = (d: Date) => sql`${d.toISOString()}::timestamptz`;
/** escape % and _ so a search for "50%" means the text "50%" */
const like = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
const n = (v: unknown) => Number(v ?? 0);
/**
 * The outer users row inside a subquery. In a single-table select Drizzle writes ${u.id} as a bare
 * "id", which inside "select … from sites" means the page's own id, so the count was always 0.
 */
const outerUserId = sql.raw(`"users"."id"`);

/** A published site whose 12 months are over. */
const expiredSql = sql<boolean>`(${s.status} = 'expired' or (${s.status} = 'published' and ${s.expiresAt} is not null and ${s.expiresAt} <= now()))`;
const liveSql = sql<boolean>`(${s.status} = 'published' and (${s.expiresAt} is null or ${s.expiresAt} > now()))`;

export type SiteState = "live" | "draft" | "expired";
const siteState = (status: string, expiresAt: Date | null): SiteState =>
  status === "expired" || (status === "published" && expiresAt && expiresAt <= new Date()) ? "expired" : status === "published" ? "live" : "draft";

// ---------------------------------------------------------------- overview

export type SeriesRow = { key: string; value: number };

/** Business numbers for the Overview. Period figures follow the chosen range; the lists are always "now". */
export async function getOverview(r: Range) {
  await requireAdmin();
  const d30 = daysAgo(30);
  const inR = (col: AnyColumn) => sql`${col} >= ${ts(r.start)} and ${col} < ${ts(r.end)}`;
  const inPrev = (col: AnyColumn) => sql`${col} >= ${ts(r.prevStart)} and ${col} < ${ts(r.prevEnd)}`;

  const [people] = await db
    .select({
      total: count(),
      active: sql<number>`count(*) filter (where ${u.isActive})`,
      newR: sql<number>`count(*) filter (where ${inR(u.createdAt)})`,
      prevR: sql<number>`count(*) filter (where ${inPrev(u.createdAt)})`,
      seen7: sql<number>`count(*) filter (where ${u.lastLoginAt} >= ${ts(daysAgo(7))})`,
      neverChanged: sql<number>`count(*) filter (where ${u.mustChangePassword})`,
    })
    .from(u)
    .where(eq(u.role, "customer"));

  const [pages] = await db
    .select({
      total: count(),
      websites: sql<number>`count(*) filter (where ${s.kind} = 'website')`,
      invites: sql<number>`count(*) filter (where ${s.kind} = 'digital_invite')`,
      live: sql<number>`count(*) filter (where ${liveSql})`,
      expired: sql<number>`count(*) filter (where ${expiredSql})`,
      paid: sql<number>`count(*) filter (where ${s.paidOrderId} is not null)`,
      newR: sql<number>`count(*) filter (where ${inR(s.createdAt)})`,
      prevR: sql<number>`count(*) filter (where ${inPrev(s.createdAt)})`,
      paidR: sql<number>`count(*) filter (where ${s.paidOrderId} is not null and ${inR(s.createdAt)})`,
    })
    .from(s);

  const [money] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${o.amountPaise}) filter (where ${o.status} = 'paid'), 0)`,
      revenueR: sql<number>`coalesce(sum(${o.amountPaise}) filter (where ${o.status} = 'paid' and ${inR(o.paidAt)}), 0)`,
      revenuePrevR: sql<number>`coalesce(sum(${o.amountPaise}) filter (where ${o.status} = 'paid' and ${inPrev(o.paidAt)}), 0)`,
      paidOrders: sql<number>`count(*) filter (where ${o.status} = 'paid')`,
      paidR: sql<number>`count(*) filter (where ${o.status} = 'paid' and ${inR(o.paidAt)})`,
      paidPrevR: sql<number>`count(*) filter (where ${o.status} = 'paid' and ${inPrev(o.paidAt)})`,
      abandoned30: sql<number>`count(*) filter (where ${o.status} in ('created', 'failed') and ${o.createdAt} >= ${ts(d30)} and ${o.createdAt} < now() - interval '1 hour')`,
      manual: sql<number>`count(*) filter (where ${o.status} = 'paid' and ${o.markedPaidBy} is not null and ${inR(o.paidAt)})`,
    })
    .from(o);

  const [{ sessions }] = await db.select({ sessions: count() }).from(ss).where(gt(ss.expiresAt, new Date()));

  // guest visits are stored per Indian calendar day, so the range is turned into days
  const dayFrom = istDay(r.start);
  const dayTo = istDay(new Date(r.end.getTime() - 1));
  const prevFrom = istDay(r.prevStart);
  const prevTo = istDay(new Date(r.prevEnd.getTime() - 1));
  const [visits] = await db
    .select({
      visitorsR: sql<number>`coalesce(sum(${vd.visitors}) filter (where ${vd.day} between ${dayFrom} and ${dayTo}), 0)`,
      viewsR: sql<number>`coalesce(sum(${vd.views}) filter (where ${vd.day} between ${dayFrom} and ${dayTo}), 0)`,
      prevR: sql<number>`coalesce(sum(${vd.visitors}) filter (where ${vd.day} between ${prevFrom} and ${prevTo}), 0)`,
      today: sql<number>`coalesce(sum(${vd.visitors}) filter (where ${vd.day} = ${istDay()}), 0)`,
      total: sql<number>`coalesce(sum(${vd.visitors}), 0)`,
      pagesR: sql<number>`count(distinct ${vd.siteId}) filter (where ${vd.day} between ${dayFrom} and ${dayTo} and ${vd.visitors} > 0)`,
    })
    .from(vd);

  const topPages = await db
    .select({
      id: s.id, kind: s.kind, slug: s.slug, ownerId: s.ownerId, owner: u.name, username: u.username,
      visitors: sql<number>`sum(${vd.visitors})`.mapWith(Number),
      views: sql<number>`sum(${vd.views})`.mapWith(Number),
    })
    .from(vd)
    .innerJoin(s, eq(s.id, vd.siteId))
    .innerJoin(u, eq(u.id, s.ownerId))
    .where(and(gte(vd.day, dayFrom), lte(vd.day, dayTo)))
    .groupBy(s.id, u.id)
    .having(sql`sum(${vd.visitors}) > 0`)
    .orderBy(desc(sql`sum(${vd.visitors})`), desc(sql`sum(${vd.views})`))
    .limit(6);

  // one bar per day, week (Monday) or month of the range, in Indian time
  const unit = sql.raw(`'${r.bucket}'`);
  const step = sql.raw(`interval '1 ${r.bucket}'`);
  const local = (col: AnyColumn) => sql`(${col} at time zone 'Asia/Kolkata')`;
  const rows = await db.execute<{ key: string; revenue: string; signups: string; visitors: string }>(sql`
    with b as (
      select generate_series(
        date_trunc(${unit}, ${ts(r.start)} at time zone 'Asia/Kolkata'),
        (${ts(r.end)} - interval '1 second') at time zone 'Asia/Kolkata',
        ${step}) as t
    )
    select to_char(b.t, 'YYYY-MM-DD') as key,
      coalesce((select sum(${o.amountPaise}) from ${o} where ${o.status} = 'paid' and ${inR(o.paidAt)}
        and ${local(o.paidAt)} >= b.t and ${local(o.paidAt)} < b.t + ${step}), 0) as revenue,
      (select count(*) from ${u} where ${u.role} = 'customer' and ${inR(u.createdAt)}
        and ${local(u.createdAt)} >= b.t and ${local(u.createdAt)} < b.t + ${step}) as signups,
      coalesce((select sum(${vd.visitors}) from ${vd} where ${vd.day} >= ${dayFrom} and ${vd.day} <= ${dayTo}
        and ${vd.day} >= b.t::date and ${vd.day} < (b.t + ${step})::date), 0) as visitors
    from b order by b.t`);
  const series = (key: "revenue" | "signups" | "visitors"): SeriesRow[] => [...rows].map((x) => ({ key: x.key, value: n(x[key]) }));

  const byProduct = await db
    .select({ product: o.product, orders: count(), amount: sql<number>`coalesce(sum(${o.amountPaise}), 0)` })
    .from(o)
    .where(and(eq(o.status, "paid"), gte(o.paidAt, r.start), lt(o.paidAt, r.end)))
    .groupBy(o.product)
    .orderBy(desc(sql`coalesce(sum(${o.amountPaise}), 0)`));

  const today = isoDay(new Date());
  const upcoming = await db
    .select({ id: s.id, kind: s.kind, slug: s.slug, weddingDate: s.weddingDate, ownerId: s.ownerId, owner: u.name, username: u.username })
    .from(s)
    .innerJoin(u, eq(u.id, s.ownerId))
    .where(and(isNotNull(s.weddingDate), gte(s.weddingDate, today), lte(s.weddingDate, isoDay(daysAhead(45)))))
    .orderBy(asc(s.weddingDate))
    .limit(6);

  const expiring = await db
    .select({ id: s.id, kind: s.kind, slug: s.slug, expiresAt: s.expiresAt, ownerId: s.ownerId, owner: u.name, username: u.username, phone: u.phone })
    .from(s)
    .innerJoin(u, eq(u.id, s.ownerId))
    .where(and(eq(s.status, "published"), gt(s.expiresAt, new Date()), lt(s.expiresAt, daysAhead(30))))
    .orderBy(asc(s.expiresAt))
    .limit(6);

  // drafts with no payment, edited in the last two weeks: people to follow up with
  const unpaid = await db
    .select({ id: s.id, kind: s.kind, updatedAt: s.updatedAt, ownerId: s.ownerId, owner: u.name, username: u.username, phone: u.phone })
    .from(s)
    .innerJoin(u, eq(u.id, s.ownerId))
    .where(and(eq(s.status, "draft"), isNull(s.paidOrderId), gte(s.updatedAt, daysAgo(14))))
    .orderBy(desc(s.updatedAt))
    .limit(6);

  const [recent, reminded] = await Promise.all([
    listRecentEvents(8),
    lastReminders([...expiring, ...unpaid].map((x) => x.id)),
  ]);

  return {
    people: mapNums(people),
    pages: mapNums(pages),
    money: mapNums(money),
    sessions: n(sessions),
    revenueSeries: series("revenue"),
    signupSeries: series("signups"),
    visitorSeries: series("visitors"),
    visits: mapNums(visits),
    topPages,
    byProduct: byProduct.map((x) => ({ product: x.product, orders: n(x.orders), amount: n(x.amount) })),
    upcoming,
    expiring: expiring.map((x) => ({ ...x, remindedAt: reminded.get(x.id) ?? null })),
    unpaid: unpaid.map((x) => ({ ...x, remindedAt: reminded.get(x.id) ?? null })),
    recent,
  };
}

/** When each page's owner was last sent a WhatsApp reminder from the console. */
export async function lastReminders(siteIds: string[]): Promise<Map<string, Date>> {
  await requireAdmin();
  const ids = [...new Set(siteIds)].filter(isUuid);
  if (!ids.length) return new Map();
  const rows = await db
    .select({ id: e.targetId, at: sql<Date>`max(${e.createdAt})`.mapWith(e.createdAt) })
    .from(e)
    .where(and(eq(e.action, "customer.reminded"), eq(e.targetType, "site"), inArray(e.targetId, ids)))
    .groupBy(e.targetId);
  return new Map(rows.filter((x) => x.id).map((x) => [x.id!, x.at]));
}

/** A page and its owner, for building a reminder. */
export async function getReminderTarget(siteId: string) {
  await requireAdmin();
  if (!isUuid(siteId)) return null;
  const [row] = await db
    .select({ id: s.id, kind: s.kind, slug: s.slug, status: s.status, expiresAt: s.expiresAt, ownerId: s.ownerId, name: u.name, username: u.username, phone: u.phone })
    .from(s)
    .innerJoin(u, eq(u.id, s.ownerId))
    .where(eq(s.id, siteId))
    .limit(1);
  return row ?? null;
}

function mapNums<T extends Record<string, unknown>>(row: T): { [K in keyof T]: number } {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, n(v)])) as { [K in keyof T]: number };
}

// ---------------------------------------------------------------- customers

export type CustomerFilter = { q: string; status: "" | "active" | "off" | "new" | "paying" | "idle" | "pending"; sort: "new" | "old" | "name" | "seen" | "revenue"; page: number };

export async function listCustomersPage(f: CustomerFilter) {
  await requireAdmin();
  const sitesCount = sql<number>`(select count(*) from ${s} where ${s.ownerId} = ${outerUserId})`;
  const liveCount = sql<number>`(select count(*) from ${s} where ${s.ownerId} = ${outerUserId} and ${liveSql})`;
  const revenue = sql<number>`(select coalesce(sum(${o.amountPaise}), 0) from ${o} where ${o.userId} = ${outerUserId} and ${o.status} = 'paid')`;

  const where: SQL[] = [eq(u.role, "customer")];
  if (f.q) {
    const q = like(f.q);
    where.push(or(ilike(u.name, q), ilike(u.username, q), ilike(u.phone, q), ilike(u.email, q))!);
  }
  if (f.status === "active") where.push(eq(u.isActive, true));
  if (f.status === "off") where.push(eq(u.isActive, false));
  if (f.status === "new") where.push(gte(u.createdAt, daysAgo(30)));
  if (f.status === "paying") where.push(sql`${revenue} > 0`);
  if (f.status === "pending") where.push(eq(u.mustChangePassword, true));
  if (f.status === "idle") where.push(or(isNull(u.lastLoginAt), lt(u.lastLoginAt, daysAgo(30)))!);

  const order = {
    new: [desc(u.createdAt)],
    old: [asc(u.createdAt)],
    name: [asc(sql`lower(coalesce(${u.name}, ${u.username}))`)],
    seen: [sql`${u.lastLoginAt} desc nulls last`],
    revenue: [desc(revenue), desc(u.createdAt)],
  }[f.sort];

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: u.id,
        name: u.name,
        username: u.username,
        phone: u.phone,
        email: u.email,
        isActive: u.isActive,
        mustChangePassword: u.mustChangePassword,
        lastLoginAt: u.lastLoginAt,
        createdAt: u.createdAt,
        sites: sitesCount,
        live: liveCount,
        revenue,
      })
      .from(u)
      .where(and(...where))
      .orderBy(...order)
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(u).where(and(...where)),
  ]);
  return page(rows.map((r) => ({ ...r, sites: n(r.sites), live: n(r.live), revenue: n(r.revenue) })), n(total), f.page);
}

/** One customer with pages, orders, sessions and their activity. */
export async function getCustomerFull(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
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

  const [sites, orders, sessions] = await Promise.all([
    db
      .select({ id: s.id, kind: s.kind, slug: s.slug, status: s.status, updatedAt: s.updatedAt, createdAt: s.createdAt, publishedAt: s.publishedAt, expiresAt: s.expiresAt, weddingDate: s.weddingDate, paidOrderId: s.paidOrderId })
      .from(s)
      .where(eq(s.ownerId, id))
      .orderBy(desc(s.updatedAt)),
    db
      .select({ id: o.id, product: o.product, amountPaise: o.amountPaise, status: o.status, createdAt: o.createdAt, paidAt: o.paidAt, markedPaidBy: o.markedPaidBy, razorpayOrderId: o.razorpayOrderId })
      .from(o)
      .where(eq(o.userId, id))
      .orderBy(desc(o.createdAt))
      .limit(50),
    db
      .select({ id: ss.id, userAgent: ss.userAgent, createdAt: ss.createdAt, expiresAt: ss.expiresAt })
      .from(ss)
      .where(and(eq(ss.userId, id), gt(ss.expiresAt, new Date())))
      .orderBy(desc(ss.createdAt)),
  ]);

  const targets = [id, ...sites.map((x) => x.id), ...orders.map((x) => x.id)];
  const activity = await db
    .select(eventCols)
    .from(e)
    .where(or(eq(e.actorId, id), inArray(e.targetId, targets)))
    .orderBy(desc(e.createdAt))
    .limit(25);

  return {
    ...user,
    sites: sites.map((x) => ({ ...x, state: siteState(x.status, x.expiresAt) })),
    orders,
    sessions: sessions.map((x) => ({ ...x, id: sessionRef(x.id) })),
    activity,
    revenue: orders.filter((x) => x.status === "paid").reduce((sum, x) => sum + x.amountPaise, 0),
  };
}

// ---------------------------------------------------------------- sites

export type SiteFilter = { q: string; kind: "" | "website" | "digital_invite"; state: "" | SiteState | "expiring"; paid: "" | "yes" | "no"; sort: "edited" | "new" | "wedding" | "expiry" | "visitors"; page: number };

export async function listSitesPage(f: SiteFilter) {
  await requireAdmin();
  const where: SQL[] = [];
  if (f.q) {
    const q = like(f.q);
    where.push(or(ilike(s.slug, q), ilike(u.name, q), ilike(u.username, q), ilike(u.phone, q))!);
  }
  if (f.kind) where.push(eq(s.kind, f.kind));
  if (f.state === "live") where.push(liveSql);
  if (f.state === "draft") where.push(eq(s.status, "draft"));
  if (f.state === "expired") where.push(expiredSql);
  if (f.state === "expiring") where.push(and(eq(s.status, "published"), gt(s.expiresAt, new Date()), lt(s.expiresAt, daysAhead(30)))!);
  if (f.paid === "yes") where.push(isNotNull(s.paidOrderId));
  if (f.paid === "no") where.push(isNull(s.paidOrderId));

  const order = {
    edited: [desc(s.updatedAt)],
    new: [desc(s.createdAt)],
    wedding: [sql`${s.weddingDate} asc nulls last`],
    expiry: [sql`${s.expiresAt} asc nulls last`],
    visitors: [desc(sql`(select coalesce(sum(${vd.visitors}), 0) from ${vd} where ${vd.siteId} = "sites"."id")`), desc(s.updatedAt)],
  }[f.sort];

  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: s.id,
        kind: s.kind,
        slug: s.slug,
        status: s.status,
        weddingDate: s.weddingDate,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        publishedAt: s.publishedAt,
        expiresAt: s.expiresAt,
        paidOrderId: s.paidOrderId,
        ownerId: s.ownerId,
        owner: u.name,
        username: u.username,
        phone: u.phone,
        design: sql<string | null>`coalesce(${s.content}->>'theme', ${s.content}->>'design')`,
      })
      .from(s)
      .innerJoin(u, eq(u.id, s.ownerId))
      .where(cond)
      .orderBy(...order)
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(s).innerJoin(u, eq(u.id, s.ownerId)).where(cond),
  ]);
  return page(rows.map((r) => ({ ...r, state: siteState(r.status, r.expiresAt) })), n(total), f.page);
}

// ---------------------------------------------------------------- orders

export type OrderFilter = { q: string; status: "" | "paid" | "created" | "failed" | "refunded"; product: "" | "website" | "digital_invite" | "combo" | "invitation_card"; range: "" | "7" | "30" | "90" | "365"; page: number };

export async function listOrdersPage(f: OrderFilter) {
  await requireAdmin();
  const where: SQL[] = [];
  if (f.q) {
    const q = like(f.q);
    where.push(or(ilike(u.name, q), ilike(u.username, q), ilike(u.phone, q), ilike(o.razorpayOrderId, q), ilike(s.slug, q), ilike(sql`${o.id}::text`, q))!);
  }
  if (f.status) where.push(eq(o.status, f.status));
  if (f.product) where.push(eq(o.product, f.product));
  if (f.range) where.push(gte(o.createdAt, daysAgo(Number(f.range))));
  const cond = where.length ? and(...where) : undefined;

  const [rows, [totals]] = await Promise.all([
    db
      .select({
        id: o.id,
        product: o.product,
        amountPaise: o.amountPaise,
        status: o.status,
        createdAt: o.createdAt,
        paidAt: o.paidAt,
        note: o.note,
        razorpayOrderId: o.razorpayOrderId,
        manual: sql<boolean>`${o.markedPaidBy} is not null`,
        userId: o.userId,
        owner: u.name,
        username: u.username,
        siteId: o.siteId,
        slug: s.slug,
        kind: s.kind,
        method: sql<string | null>`(select ${p.method} from ${p} where ${p.orderId} = ${o.id} order by ${p.createdAt} desc limit 1)`,
        attempts: sql<number>`(select count(*) from ${p} where ${p.orderId} = ${o.id})`,
      })
      .from(o)
      .leftJoin(u, eq(u.id, o.userId))
      .leftJoin(s, eq(s.id, o.siteId))
      .where(cond)
      .orderBy(desc(o.createdAt))
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db
      .select({
        total: count(),
        paid: sql<number>`coalesce(sum(${o.amountPaise}) filter (where ${o.status} = 'paid'), 0)`,
        paidCount: sql<number>`count(*) filter (where ${o.status} = 'paid')`,
        failed: sql<number>`count(*) filter (where ${o.status} = 'failed')`,
        open: sql<number>`count(*) filter (where ${o.status} = 'created')`,
      })
      .from(o)
      .leftJoin(u, eq(u.id, o.userId))
      .leftJoin(s, eq(s.id, o.siteId))
      .where(cond),
  ]);
  const t = mapNums(totals);
  return { ...page(rows.map((r) => ({ ...r, attempts: n(r.attempts), manual: !!r.manual })), t.total, f.page), totals: t };
}

// ---------------------------------------------------------------- activity

const eventCols = {
  id: e.id,
  action: e.action,
  summary: e.summary,
  actorId: e.actorId,
  actorLabel: e.actorLabel,
  actorRole: e.actorRole,
  targetType: e.targetType,
  targetId: e.targetId,
  ip: e.ip,
  createdAt: e.createdAt,
};
export type EventRow = Awaited<ReturnType<typeof listRecentEvents>>[number];

async function listRecentEvents(limit: number) {
  return db.select(eventCols).from(e).orderBy(desc(e.createdAt)).limit(limit);
}

export type EventFilter = { q: string; group: string; who: "" | "admin" | "customer" | "system"; range: "" | "1" | "7" | "30"; page: number };

export async function listEventsPage(f: EventFilter) {
  await requireAdmin();
  const where: SQL[] = [];
  if (f.q) {
    const q = like(f.q);
    where.push(or(ilike(e.summary, q), ilike(e.actorLabel, q), ilike(e.ip, q))!);
  }
  const g = AUDIT_GROUPS[f.group];
  if (g) where.push(ilike(e.action, `${g.prefix}%`));
  if (f.who) where.push(eq(e.actorRole, f.who));
  if (f.range) where.push(gte(e.createdAt, daysAgo(Number(f.range))));
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db.select(eventCols).from(e).where(cond).orderBy(desc(e.createdAt)).limit(PAGE_SIZE).offset((f.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(e).where(cond),
  ]);
  return page(rows, n(total), f.page);
}

/** Every event, oldest last, for the CSV export (capped). */
export async function exportEvents(limit = 20000) {
  await requireAdmin();
  return db.select(eventCols).from(e).orderBy(desc(e.createdAt)).limit(limit);
}

// ---------------------------------------------------------------- security

/**
 * Sessions are keyed by the hash of the cookie token. The admin pages only ever see a short
 * reference to it (never the full hash), and actions look the session up by that reference.
 */
const sessionRef = (hash: string) => hash.slice(0, 16);

export async function listSessions() {
  await requireAdmin();
  const rows = await db
    .select({ id: ss.id, userId: ss.userId, userAgent: ss.userAgent, createdAt: ss.createdAt, expiresAt: ss.expiresAt, username: u.username, name: u.name, role: u.role, lastLoginAt: u.lastLoginAt })
    .from(ss)
    .innerJoin(u, eq(u.id, ss.userId))
    .where(gt(ss.expiresAt, new Date()))
    .orderBy(desc(ss.createdAt))
    .limit(200);
  const [failed] = await db
    .select({ day: sql<number>`count(*) filter (where ${e.createdAt} >= ${ts(daysAgo(1))})`, week: sql<number>`count(*) filter (where ${e.createdAt} >= ${ts(daysAgo(7))})` })
    .from(e)
    .where(eq(e.action, "auth.login_failed"));
  const admins = await db
    .select({ id: u.id, username: u.username, name: u.name, lastLoginAt: u.lastLoginAt, isActive: u.isActive })
    .from(u)
    .where(eq(u.role, "admin"))
    .orderBy(asc(u.username));
  return { sessions: rows.map((r) => ({ ...r, id: sessionRef(r.id) })), failed: mapNums(failed), admins };
}

// ---------------------------------------------------------------- exports

export async function exportCustomers() {
  await requireAdmin();
  return db
    .select({
      id: u.id,
      name: u.name,
      username: u.username,
      phone: u.phone,
      email: u.email,
      isActive: u.isActive,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
      sites: sql<number>`(select count(*) from ${s} where ${s.ownerId} = ${outerUserId})`,
      revenuePaise: sql<number>`(select coalesce(sum(${o.amountPaise}), 0) from ${o} where ${o.userId} = ${outerUserId} and ${o.status} = 'paid')`,
    })
    .from(u)
    .where(eq(u.role, "customer"))
    .orderBy(desc(u.createdAt));
}

export async function exportSites() {
  await requireAdmin();
  return db
    .select({ id: s.id, kind: s.kind, slug: s.slug, status: s.status, weddingDate: s.weddingDate, createdAt: s.createdAt, publishedAt: s.publishedAt, expiresAt: s.expiresAt, paid: sql<boolean>`${s.paidOrderId} is not null`, owner: u.username })
    .from(s)
    .innerJoin(u, eq(u.id, s.ownerId))
    .orderBy(desc(s.createdAt));
}

export async function exportOrders() {
  await requireAdmin();
  return db
    .select({ id: o.id, createdAt: o.createdAt, paidAt: o.paidAt, status: o.status, product: o.product, amountPaise: o.amountPaise, currency: o.currency, razorpayOrderId: o.razorpayOrderId, manual: sql<boolean>`${o.markedPaidBy} is not null`, customer: u.username, site: s.slug, note: o.note })
    .from(o)
    .leftJoin(u, eq(u.id, o.userId))
    .leftJoin(s, eq(s.id, o.siteId))
    .orderBy(desc(o.createdAt));
}

// ---------------------------------------------------------------- helpers

function page<T>(rows: T[], total: number, current: number): Page<T> {
  return { rows, total, page: current, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Small numbers on the console's tabs: things that need a look. */
export async function navCounts(): Promise<Record<string, number>> {
  await requireAdmin();
  const [row] = await db
    .select({
      expiring: sql<number>`count(*) filter (where ${s.status} = 'published' and ${s.expiresAt} > now() and ${s.expiresAt} < now() + interval '30 days')`,
    })
    .from(s);
  const [fails] = await db
    .select({ n: count() })
    .from(e)
    .where(and(eq(e.action, "auth.login_failed"), gte(e.createdAt, daysAgo(1))));
  return { "/admin/sites": n(row?.expiring), "/admin/security": n(fails?.n) };
}
