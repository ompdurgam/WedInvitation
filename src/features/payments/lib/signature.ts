// Razorpay signature checks. Pure functions, so they can be unit-tested without the server.
import { createHmac, timingSafeEqual } from "node:crypto";

const hmacHex = (secret: string, data: string) => createHmac("sha256", secret).update(data, "utf8").digest("hex");

/** Constant-time compare, so the check doesn't leak how many characters matched. */
function sameHex(expected: string, given: string): boolean {
  if (typeof given !== "string" || !/^[0-9a-f]{64}$/i.test(given)) return false;
  return timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(given.toLowerCase(), "utf8"));
}

/** What Checkout hands back after a payment: HMAC-SHA256("<order_id>|<payment_id>", key secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  if (!keySecret) return false;
  return sameHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

/** Webhooks: HMAC-SHA256 of the raw request body, with the webhook secret. */
export function verifyWebhookSignature(rawBody: string, signature: string | null, webhookSecret: string): boolean {
  if (!webhookSecret || !signature) return false;
  return sameHex(hmacHex(webhookSecret, rawBody), signature);
}

export const RAZORPAY_ORDER_ID = /^order_[A-Za-z0-9]{6,40}$/;
export const RAZORPAY_PAYMENT_ID = /^pay_[A-Za-z0-9]{6,40}$/;
