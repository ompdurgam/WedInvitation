/**
 * Database schema (PostgreSQL, via Drizzle ORM).
 *
 * Design:
 *  - What the couple edits in the builder is flexible, so it lives in one JSONB column
 *    (`sites.content`), typed as the builder's `SiteData` or the invitation's `InviteData`. New builder fields need no migration.
 *  - What guests and payments create is structured and queried (headcounts, meal totals, money),
 *    so it gets real tables with foreign keys and checks.
 *  - Photos are files in object storage; the database only stores where they are.
 *
 * Column names are written in camelCase here and stored as snake_case (see `casing` in drizzle.config.ts).
 */
import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  index,
  uniqueIndex,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { InviteData } from "@/features/digital-invite";
import type { SiteData } from "@/features/website-builder";

const createdAt = () => timestamp({ withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date());

// ---------- enums ----------
export const siteKind = pgEnum("site_kind", ["website", "digital_invite"]);
export const siteStatus = pgEnum("site_status", ["draft", "published", "expired"]);
export const memberRole = pgEnum("member_role", ["owner", "editor"]);
/** combo = one website + one digital invitation, paid together */
export const product = pgEnum("product", ["website", "invitation_card", "digital_invite", "combo"]);
export const orderStatus = pgEnum("order_status", ["created", "paid", "failed", "refunded"]);
export const userRole = pgEnum("user_role", ["admin", "customer"]);

// ---------- people ----------
/**
 * An account. The admin creates customers and shares their User ID and password;
 * customers can change the password after their first login.
 */
export const users = pgTable(
  "users",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** the User ID people log in with: lowercase letters, digits, dot, dash, underscore */
    username: text().notNull().unique(),
    /** scrypt hash, never the password itself (see src/lib/auth/password.ts) */
    passwordHash: text().notNull(),
    role: userRole().notNull().default("customer"),
    name: text(),
    phone: text().unique(), // E.164, e.g. +919812345678 (optional)
    email: text().unique(),
    isActive: boolean().notNull().default(true),
    /** set when the admin creates or resets a password, cleared when the user changes it */
    mustChangePassword: boolean().notNull().default(true),
    lastLoginAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check("users_username_format", sql`${t.username} ~ '^[a-z0-9][a-z0-9._-]{2,31}$'`)],
);

/** A logged-in browser. The cookie holds a random token; only its SHA-256 hash is stored here. */
export const sessions = pgTable(
  "sessions",
  {
    id: text().primaryKey(), // sha256(token), hex
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    userAgent: text(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

// ---------- weddings ----------
/** One wedding website or digital invitation. */
export const sites = pgTable(
  "sites",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** public address: /<slug> for the website, /<slug>/invite for the invitation,
     *  e.g. "meera-weds-arjun", or "meera-weds-arjun-14022027" when taken. A couple's website and invitation share it. */
    slug: text().notNull(),
    kind: siteKind().notNull().default("website"),
    status: siteStatus().notNull().default("draft"),
    /** everything the couple edits in the builder */
    content: jsonb().$type<SiteData | InviteData>().notNull(), // SiteData for websites, InviteData for digital invites
    ownerId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    weddingDate: text(), // YYYY-MM-DD copy of content.date, for listing and reminders
    publishedAt: timestamp({ withTimezone: true }),
    /** published sites stay online for 12 months */
    expiresAt: timestamp({ withTimezone: true }),
    /** the paid order that unlocks publishing (a combo order can unlock one website and one invitation) */
    paidOrderId: uuid().references((): AnyPgColumn => orders.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("sites_owner_idx").on(t.ownerId),
    index("sites_paid_order_idx").on(t.paidOrderId),
    uniqueIndex("sites_kind_slug_unique").on(t.kind, t.slug),
    // free-address lookups search by slug across both kinds
    index("sites_slug_idx").on(t.slug),
    check("sites_slug_format", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

/** Who can edit a site: both partners, a sibling, a planner. */
export const siteMembers = pgTable(
  "site_members",
  {
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: memberRole().notNull().default("editor"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.siteId, t.userId] })],
);

/** Uploaded photos. The file lives in object storage (Supabase Storage / R2 / S3). */
export const photos = pgTable(
  "photos",
  {
    id: uuid().primaryKey().defaultRandom(),
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    storageKey: text().notNull().unique(),
    url: text().notNull(),
    width: integer(),
    height: integer(),
    bytes: integer(),
    createdAt: createdAt(),
  },
  (t) => [index("photos_site_idx").on(t.siteId)],
);

// ---------- guests ----------
/** A guest's RSVP from the wedding website. */
export const rsvps = pgTable(
  "rsvps",
  {
    id: uuid().primaryKey().defaultRandom(),
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    name: text().notNull(),
    phone: text(),
    attending: boolean().notNull(),
    guests: integer().notNull().default(1),
    /** event names the guest is coming to, e.g. {Haldi, Sangeet} */
    events: text().array().notNull().default(sql`'{}'::text[]`),
    meal: text(),
    note: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index("rsvps_site_idx").on(t.siteId, t.createdAt),
    check("rsvps_guests_range", sql`${t.guests} between 0 and 20`),
  ],
);

/** Guestbook wishes. Hidden until the couple approves them. */
export const wishes = pgTable(
  "wishes",
  {
    id: uuid().primaryKey().defaultRandom(),
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    name: text().notNull(),
    message: text().notNull(),
    approved: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("wishes_site_idx").on(t.siteId, t.approved),
    check("wishes_message_length", sql`char_length(${t.message}) <= 1000`),
  ],
);

// ---------- money ----------
/** A purchase. Amounts are integers in paise (₹599 = 59900) to avoid rounding errors. */
export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** null once the customer's account is deleted: payment records are kept for accounts */
    userId: uuid().references(() => users.id, { onDelete: "set null" }),
    siteId: uuid().references(() => sites.id, { onDelete: "set null" }),
    product: product().notNull(),
    amountPaise: integer().notNull(),
    currency: text().notNull().default("INR"),
    status: orderStatus().notNull().default("created"),
    razorpayOrderId: text().unique(),
    paidAt: timestamp({ withTimezone: true }),
    /** set when an admin records a payment made outside Razorpay (cash, direct UPI) */
    markedPaidBy: uuid().references(() => users.id, { onDelete: "set null" }),
    note: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("orders_user_idx").on(t.userId),
    check("orders_amount_positive", sql`${t.amountPaise} > 0`),
  ],
);

/** A payment attempt reported by the gateway (one order can have several attempts). */
export const payments = pgTable(
  "payments",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid()
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    razorpayPaymentId: text().notNull().unique(),
    amountPaise: integer().notNull(),
    status: text().notNull(),
    method: text(),
    /** full gateway payload, kept for audits and disputes */
    raw: jsonb().$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => [index("payments_order_idx").on(t.orderId)],
);

// ---------- security ----------
/**
 * Attempt counters for rate limits (sign-in, sign-up, payments), shared by every server
 * instance. One row per key and window; old rows are cleaned up as new ones are written.
 */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text().primaryKey(),
    count: integer().notNull().default(0),
    windowStart: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("rate_limits_window_idx").on(t.windowStart)],
);

/** Site-wide settings the admin can change, one JSON value per key (e.g. "pricing"). */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedBy: uuid().references(() => users.id, { onDelete: "set null" }),
});

// ---------- tracking ----------
/**
 * Activity log: who did what, when. Written for every admin action and for the key things
 * customers do (sign-up, sign-in, publishing, payments). Never holds passwords or page content.
 */
export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** null for the system (webhooks) or once the account is deleted */
    actorId: uuid().references(() => users.id, { onDelete: "set null" }),
    /** User ID at the time, kept after the account is deleted */
    actorLabel: text(),
    actorRole: text(), // "admin" | "customer" | "system"
    /** e.g. "customer.created", "site.published", "order.paid" */
    action: text().notNull(),
    targetType: text(), // "user" | "site" | "order" | "settings" | "session"
    targetId: text(),
    /** one readable line, e.g. "Turned off ananya.kabir" */
    summary: text().notNull(),
    meta: jsonb().$type<Record<string, unknown>>(),
    ip: text(),
    createdAt: createdAt(),
  },
  (t) => [
    index("audit_events_created_idx").on(t.createdAt),
    index("audit_events_target_idx").on(t.targetType, t.targetId),
    index("audit_events_actor_idx").on(t.actorId),
  ],
);

/**
 * Guest visits to a published website or invitation, one row per page per day (Indian time).
 * views: every open. visitors: different people that day (each counted once a day).
 * No cookies, no IP addresses: people are told apart only through siteVisitorsSeen below.
 */
export const siteVisitDays = pgTable(
  "site_visit_days",
  {
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    day: date().notNull(),
    views: integer().notNull().default(0),
    visitors: integer().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.siteId, t.day] })],
);

/**
 * Who has already been counted today: a salted one-way hash of the visitor's network address
 * and browser, never the address itself. Rows older than yesterday are deleted.
 */
export const siteVisitorsSeen = pgTable(
  "site_visitors_seen",
  {
    siteId: uuid()
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    day: date().notNull(),
    hash: text().notNull(),
    /** opens by this visitor today; past 20 a day they stop adding to views */
    views: integer().notNull().default(1),
  },
  (t) => [primaryKey({ columns: [t.siteId, t.day, t.hash] }), index("site_visitors_seen_day_idx").on(t.day)],
);
