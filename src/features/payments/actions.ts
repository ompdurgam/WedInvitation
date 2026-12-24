"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { siteConfig } from "@/config/site";
import { db, schema } from "@/db";
import { findEditableSite } from "@/features/studio/lib/access";
import { requireAdmin, requireVerifiedUser } from "@/lib/auth/dal";
import { overLimit } from "@/lib/auth/rate-limit";
import { isUuid } from "@/lib/ids";
import { logEvent } from "@/lib/audit";
import { getPricingStrict } from "@/features/pricing/lib/store";
import { paymentGate, recordPayment } from "./lib/gate";
import { planCharge, planOptions, type Plan } from "./lib/plans";
import { captureRazorpayPayment, createRazorpayOrder, fetchRazorpayPayment, razorpayConfig, type RazorpayPayment } from "./lib/razorpay";
import { RAZORPAY_ORDER_ID, RAZORPAY_PAYMENT_ID, verifyCheckoutSignature } from "./lib/signature";

const editorPath = (kind: string, id: string) => `/studio/${kind === "website" ? "website" : "invitation"}/${id}`;

export type CheckoutOptions = {
  key: string;
  orderId: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  prefill: { name: string; contact: string };
};
export type StartResult = { ok: true; checkout: CheckoutOptions } | { ok: false; error: string; alreadyPaid?: boolean };

/** Create a Razorpay order for a page and return what Checkout needs. The price is set here, never by the browser. */
export async function startPayment(siteId: string, plan: Plan): Promise<StartResult> {
  const me = await requireVerifiedUser();
  if (plan !== "single" && plan !== "combo") return { ok: false, error: "Please pick a plan." };
  const site = await findEditableSite(me, siteId);
  if (!site) return { ok: false, error: "This page no longer exists or isn't yours." };

  const gate = await paymentGate(me, site);
  if (!gate.needed) return { ok: false, alreadyPaid: true, error: "" };
  const cfg = razorpayConfig();
  if (!cfg) return { ok: false, error: "Online payments aren't set up yet. Please contact us to publish." };

  if (await overLimit(`pay:${me.id}`, 20)) return { ok: false, error: "Too many payment attempts. Please wait 15 minutes and try again." };

  const pricing = await getPricingStrict();
  const { product, amountPaise } = planCharge(site.kind, plan, pricing);
  const [order] = await db
    .insert(schema.orders)
    .values({ userId: site.ownerId, siteId: site.id, product, amountPaise })
    .returning({ id: schema.orders.id });
  try {
    const rz = await createRazorpayOrder(cfg, amountPaise, order.id, { order_id: order.id, site_id: site.id, product });
    await db.update(schema.orders).set({ razorpayOrderId: rz.id }).where(eq(schema.orders.id, order.id));
    const [payer] = await db.select({ name: schema.users.name, phone: schema.users.phone }).from(schema.users).where(eq(schema.users.id, me.id)).limit(1);
    const label = planOptions(site.kind, pricing).find((o) => o.plan === plan)?.label ?? "Wedding page";
    return {
      ok: true,
      checkout: {
        key: cfg.keyId,
        orderId: rz.id,
        amount: amountPaise,
        currency: "INR",
        name: siteConfig.name,
        description: label,
        prefill: { name: payer?.name ?? "", contact: payer?.phone ?? "" },
      },
    };
  } catch (e) {
    console.error("[payments] could not create Razorpay order", e);
    await db.delete(schema.orders).where(eq(schema.orders.id, order.id));
    return { ok: false, error: "We couldn't start the payment. Please try again in a minute." };
  }
}

export type ConfirmInput = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

/** Called by Checkout's success handler. Verifies the signature, then asks Razorpay for the payment itself. */
export async function confirmPayment(input: ConfirmInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const me = await requireVerifiedUser();
  const cfg = razorpayConfig();
  if (!cfg) return { ok: false, error: "Online payments aren't set up." };

  const orderId = String(input?.razorpay_order_id ?? "");
  const paymentId = String(input?.razorpay_payment_id ?? "");
  const signature = String(input?.razorpay_signature ?? "");
  const help = `If money was taken, contact us with payment ID ${RAZORPAY_PAYMENT_ID.test(paymentId) ? paymentId : "from your bank or UPI app"}.`;
  if (!RAZORPAY_ORDER_ID.test(orderId) || !RAZORPAY_PAYMENT_ID.test(paymentId) || !verifyCheckoutSignature(orderId, paymentId, signature, cfg.keySecret)) {
    return { ok: false, error: `We couldn't verify this payment. ${help}` };
  }

  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.razorpayOrderId, orderId)).limit(1);
  const site = order?.siteId ? await findEditableSite(me, order.siteId) : null;
  if (!order || !site) return { ok: false, error: `We couldn't match this payment to your page. ${help}` };

  try {
    let p: RazorpayPayment = await fetchRazorpayPayment(cfg, paymentId);
    if (p.order_id !== orderId) return { ok: false, error: `This payment belongs to another order. ${help}` };
    if (p.status === "authorized") {
      // Automatic capture is off in the dashboard (or hasn't run yet): capture it now.
      p = await captureRazorpayPayment(cfg, paymentId, order.amountPaise).catch(() => fetchRazorpayPayment(cfg, paymentId));
    }
    const status = await recordPayment(p);
    if (status !== "paid") {
      return { ok: false, error: "Your payment is still being confirmed. Your page unlocks by itself once Razorpay confirms it, usually within a minute." };
    }
  } catch (e) {
    console.error("[payments] confirm failed", e);
    return { ok: false, error: `We couldn't confirm the payment just now. ${help}` };
  }
  revalidatePath(editorPath(site.kind, site.id));
  revalidatePath("/studio");
  return { ok: true };
}

/** Admin: record a payment made outside Razorpay (cash, UPI to you directly) and unlock the page. */
export async function markSitePaid(siteId: string): Promise<void> {
  const admin = await requireAdmin();
  if (!isUuid(siteId)) return;
  const [site] = await db.select().from(schema.sites).where(eq(schema.sites.id, siteId)).limit(1);
  if (!site || site.paidOrderId) return;
  const { product, amountPaise } = planCharge(site.kind, "single", await getPricingStrict());
  const orderId = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(schema.orders)
      .values({ userId: site.ownerId, siteId: site.id, product, amountPaise, status: "paid", paidAt: new Date(), markedPaidBy: admin.id, note: "Paid outside Razorpay, marked by admin" })
      .returning({ id: schema.orders.id });
    await tx.update(schema.sites).set({ paidOrderId: order.id }).where(eq(schema.sites.id, site.id));
    return order.id;
  });
  await logEvent({
    actor: admin,
    action: "order.marked_paid",
    summary: `Recorded a payment of ₹${(amountPaise / 100).toLocaleString("en-IN")} made outside Razorpay for /${site.slug}`,
    target: { type: "order", id: orderId },
    meta: { siteId: site.id, amountPaise },
  });
  revalidatePath(`/admin/customers/${site.ownerId}`);
  revalidatePath("/admin", "layout");
}
