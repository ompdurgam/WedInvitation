// Who has to pay before publishing, and recording payments. Server only.
import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { logEvent } from "@/lib/audit";
import type { CurrentUser } from "@/lib/auth/dal";
import { getPricingStrict } from "@/features/pricing/lib/store";
import { planOptions, type PlanOption } from "./plans";
import { razorpayConfig, type RazorpayPayment } from "./razorpay";

type GateSite = Pick<typeof schema.sites.$inferSelect, "id" | "kind" | "ownerId" | "paidOrderId" | "status">;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** What the publish window needs to know. Plain data, safe to send to the browser. */
export type PaymentGate =
  | { needed: false }
  | { needed: true; ready: true; plans: PlanOption[] }
  /** Razorpay keys aren't set */
  | { needed: true; ready: false };

/**
 * Free to publish: already paid, live right now (moving to a new address), or an admin publishing.
 * A page taken offline without a payment has to be paid for before it goes live again.
 */
const exempt = (user: CurrentUser, site: GateSite) => !!site.paidOrderId || site.status === "published" || user.role === "admin";

/** Only for trying the app locally without Razorpay keys: PAYMENTS_DISABLED=true (ignored in production). */
const paymentsOff = () => process.env.PAYMENTS_DISABLED === "true" && process.env.NODE_ENV !== "production";

/** A paid combo order of the owner that still covers a page of this kind. */
async function comboCredit(q: typeof db | Tx, site: GateSite, lock = false): Promise<string | null> {
  const base = q
    .select({ id: schema.orders.id })
    .from(schema.orders)
    .where(and(eq(schema.orders.userId, site.ownerId), eq(schema.orders.product, "combo"), eq(schema.orders.status, "paid")));
  const combos = lock ? await base.for("update") : await base;
  for (const o of combos) {
    const used = await q.select({ kind: schema.sites.kind }).from(schema.sites).where(eq(schema.sites.paidOrderId, o.id));
    if (used.length < 2 && !used.some((u) => u.kind === site.kind)) return o.id;
  }
  return null;
}

export async function paymentGate(user: CurrentUser, site: GateSite): Promise<PaymentGate> {
  if (exempt(user, site) || paymentsOff() || (await comboCredit(db, site))) return { needed: false };
  if (!razorpayConfig()) return { needed: true, ready: false };
  return { needed: true, ready: true, plans: planOptions(site.kind, await getPricingStrict()) };
}

/**
 * Checked by publishSite. Null when publishing is allowed (using up a combo credit if
 * that's what pays for it), otherwise the message to show.
 */
export async function ensurePaid(user: CurrentUser, site: GateSite): Promise<string | null> {
  if (exempt(user, site) || paymentsOff()) return null;
  const used = await db.transaction(async (tx) => {
    const credit = await comboCredit(tx, site, true);
    if (!credit) return false;
    await tx.update(schema.sites).set({ paidOrderId: credit }).where(and(eq(schema.sites.id, site.id), isNull(schema.sites.paidOrderId)));
    return true;
  });
  if (used) return null;
  if (!razorpayConfig()) return "Online payments aren't set up yet. Please contact us to publish.";
  return "Please complete the payment to publish.";
}

/**
 * Store what Razorpay reports about a payment (from Checkout or a webhook). Safe to call
 * more than once for the same payment. Returns the order's status afterwards.
 */
export async function recordPayment(p: RazorpayPayment): Promise<"paid" | "created" | "refunded" | "failed" | "unknown-order"> {
  if (!p.order_id) return "unknown-order";
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.razorpayOrderId, p.order_id)).limit(1);
  if (!order) return "unknown-order";

  const status = await db.transaction(async (tx) => {
    await tx
      .insert(schema.payments)
      .values({ orderId: order.id, razorpayPaymentId: p.id, amountPaise: p.amount, status: p.status, method: p.method ?? null, raw: p as unknown as Record<string, unknown> })
      .onConflictDoUpdate({ target: schema.payments.razorpayPaymentId, set: { status: p.status, method: p.method ?? null, raw: p as unknown as Record<string, unknown> } });

    if (p.status === "captured") {
      if (p.amount !== order.amountPaise || p.currency !== order.currency) {
        console.error(`[payments] amount mismatch on order ${order.id}: paid ${p.amount} ${p.currency}, expected ${order.amountPaise} ${order.currency}`);
        return order.status;
      }
      await tx
        .update(schema.orders)
        .set({ status: "paid", paidAt: new Date() })
        .where(and(eq(schema.orders.id, order.id), eq(schema.orders.status, "created")));
      if (order.siteId) {
        await tx.update(schema.sites).set({ paidOrderId: order.id }).where(and(eq(schema.sites.id, order.siteId), isNull(schema.sites.paidOrderId)));
      }
      return order.status === "refunded" ? "refunded" : "paid";
    }
    if (p.status === "refunded") {
      await tx.update(schema.orders).set({ status: "refunded" }).where(eq(schema.orders.id, order.id));
      return "refunded";
    }
    return order.status;
  });
  if (status !== order.status) {
    const rupees = `₹${(order.amountPaise / 100).toLocaleString("en-IN")}`;
    await logEvent({
      actor: "system",
      action: status === "paid" ? "order.paid" : "order.refunded",
      summary: status === "paid" ? `Razorpay payment of ${rupees} received` : `Razorpay refund of ${rupees}`,
      target: { type: "order", id: order.id },
      meta: { razorpayPaymentId: p.id, method: p.method ?? null },
    });
  }
  return status;
}
