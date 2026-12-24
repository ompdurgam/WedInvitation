import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_PRICING, parsePricing, priceLabel, salePrice, salePrices } from "./model";

describe("pricing", () => {
  it("keeps the launch prices", () => {
    assert.deepEqual(salePrices(DEFAULT_PRICING), { invitation: 299, website: 499, combo: 649 });
  });

  it("rounds the customer price to whole rupees", () => {
    assert.equal(salePrice({ mrp: 999, discount: 15 }), 849);
    assert.equal(salePrice({ mrp: 500, discount: 0 }), 500);
  });

  it("accepts form strings and rejects bad input", () => {
    const form = { invitation: { mrp: "400", discount: "25" }, website: { mrp: "800", discount: "0" }, combo: { mrp: "1000", discount: "10" } };
    const r = parsePricing(form);
    assert.ok(r.ok && r.pricing.invitation.mrp === 400 && salePrice(r.pricing.invitation) === 300);
    for (const bad of [
      { ...form, website: { mrp: "-1", discount: "0" } },
      { ...form, website: { mrp: "12.5", discount: "0" } },
      { ...form, website: { mrp: "800", discount: "96" } },
      { ...form, combo: { mrp: "0", discount: "0" } },
      { ...form, invitation: { mrp: "1", discount: "90" } },
      { ...form, website: { mrp: "1e9", discount: "0" } },
      null,
    ]) assert.equal(parsePricing(bad).ok, false, JSON.stringify(bad));
  });

  it("labels free and paid prices", () => {
    assert.equal(priceLabel(0), "Free");
    assert.equal(priceLabel(1499), "₹1,499");
  });
});

describe("discount wording", () => {
  it("says one discount, the largest, or none", async () => {
    const { discountLine, wasPrice } = await import("./model");
    assert.equal(discountLine(DEFAULT_PRICING), "30% off");
    assert.equal(discountLine({ ...DEFAULT_PRICING, combo: { mrp: 1000, discount: 40 } }), "Up to 40% off");
    const none = { invitation: { mrp: 299, discount: 0 }, website: { mrp: 499, discount: 0 }, combo: { mrp: 649, discount: 0 } };
    assert.equal(discountLine(none), null);
    assert.equal(wasPrice(none.website), null);
    assert.equal(wasPrice(DEFAULT_PRICING.website), 713);
  });
});
