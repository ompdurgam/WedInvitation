import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { verifyCheckoutSignature, verifyWebhookSignature } from "./signature";

const secret = "test_secret_123";
const sign = (data: string, key = secret) => createHmac("sha256", key).update(data).digest("hex");

test("accepts a genuine checkout signature", () => {
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_XYZ789", sign("order_ABC123|pay_XYZ789"), secret), true);
});

test("rejects a signature for another payment, another secret, or junk", () => {
  const good = sign("order_ABC123|pay_XYZ789");
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_OTHER1", good, secret), false);
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_XYZ789", sign("order_ABC123|pay_XYZ789", "wrong"), secret), false);
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_XYZ789", "not-a-signature", secret), false);
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_XYZ789", good, ""), false);
});

test("accepts uppercase hex", () => {
  assert.equal(verifyCheckoutSignature("order_ABC123", "pay_XYZ789", sign("order_ABC123|pay_XYZ789").toUpperCase(), secret), true);
});

test("webhook: checks the exact raw body", () => {
  const body = JSON.stringify({ event: "payment.captured", amount: 49900 });
  assert.equal(verifyWebhookSignature(body, sign(body), secret), true);
  assert.equal(verifyWebhookSignature(body.replace("49900", "100"), sign(body), secret), false);
  assert.equal(verifyWebhookSignature(body, null, secret), false);
  assert.equal(verifyWebhookSignature(body, sign(body), ""), false);
});
