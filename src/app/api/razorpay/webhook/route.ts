import { recordPayment } from "@/features/payments/lib/gate";
import { razorpayConfig, type RazorpayPayment } from "@/features/payments/lib/razorpay";
import { verifyWebhookSignature } from "@/features/payments/lib/signature";

/**
 * Razorpay webhook: unlocks a page even if the customer closed the tab right after paying.
 * In the Razorpay dashboard, point a webhook at https://<your-domain>/api/razorpay/webhook
 * with events payment.captured, payment.failed, order.paid and refund.processed, and put
 * its secret in RAZORPAY_WEBHOOK_SECRET.
 */
export const dynamic = "force-dynamic";

const MAX_BODY = 256 * 1024;

export async function POST(req: Request) {
  const cfg = razorpayConfig();
  if (!cfg?.webhookSecret) return new Response("Webhooks are not configured", { status: 503 });

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) return new Response("Too large", { status: 413 });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return new Response("Too large", { status: 413 });

  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature"), cfg.webhookSecret)) {
    return new Response("Invalid signature", { status: 400 });
  }

  let event: { event?: string; payload?: { payment?: { entity?: RazorpayPayment } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  const handled = ["payment.captured", "payment.failed", "order.paid", "refund.processed", "payment.refunded"];
  if (payment && event.event && handled.includes(event.event)) {
    try {
      // refund events carry the payment as it is after the refund (status "refunded" when fully refunded)
      await recordPayment(payment);
    } catch (e) {
      console.error("[payments] webhook failed", event.event, e);
      return new Response("Retry later", { status: 500 }); // Razorpay retries
    }
  }
  return new Response("ok");
}
