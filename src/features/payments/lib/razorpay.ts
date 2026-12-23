// Minimal Razorpay REST client (server only). Docs: https://razorpay.com/docs/api/
import "server-only";

const API = "https://api.razorpay.com/v1";

export type RazorpayConfig = { keyId: string; keySecret: string; webhookSecret: string };

/** Keys from the environment, or null when payments aren't set up. */
export function razorpayConfig(): RazorpayConfig | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret, webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "" };
}

export type RazorpayOrder = { id: string; amount: number; currency: string; status: string; receipt?: string };
export type RazorpayPayment = {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method?: string;
  error_description?: string | null;
};

async function call<T>(cfg: RazorpayConfig, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64")}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: { description?: string } }) | null;
  if (!res.ok || !json) throw new Error(`Razorpay ${path.split("/")[1]} failed (${res.status}): ${json?.error?.description ?? "no details"}`);
  return json;
}

export const createRazorpayOrder = (cfg: RazorpayConfig, amountPaise: number, receipt: string, notes: Record<string, string>) =>
  call<RazorpayOrder>(cfg, "/orders", { amount: amountPaise, currency: "INR", receipt, notes });

export const fetchRazorpayPayment = (cfg: RazorpayConfig, paymentId: string) =>
  call<RazorpayPayment>(cfg, `/payments/${encodeURIComponent(paymentId)}`);

/** Only needed when automatic capture is off in the Razorpay dashboard. */
export const captureRazorpayPayment = (cfg: RazorpayConfig, paymentId: string, amountPaise: number) =>
  call<RazorpayPayment>(cfg, `/payments/${encodeURIComponent(paymentId)}/capture`, { amount: amountPaise, currency: "INR" });
