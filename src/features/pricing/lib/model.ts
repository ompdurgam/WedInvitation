/**
 * Prices the admin sets: for each product an actual price (shown struck through) and a discount.
 * What customers pay is derived from those two, so the shown and charged prices always agree.
 */
/** Products that are paid for. The invitation card is always free, so it has no price here. */
export const PRODUCTS = ["invitation", "website", "combo"] as const;
export type ProductKey = (typeof PRODUCTS)[number];

export type PriceItem = { mrp: number; discount: number };
export type Pricing = Record<ProductKey, PriceItem>;

export const PRODUCT_LABELS: Record<ProductKey, string> = {
  invitation: "Digital invitation",
  website: "Wedding website",
  combo: "Website + invitation combo",
};

export const MAX_MRP = 100_000;
export const MAX_DISCOUNT = 95;

/** Launch prices: ₹299 invitation, ₹499 website, ₹649 combo, each 30% off. */
export const DEFAULT_PRICING: Pricing = {
  invitation: { mrp: 427, discount: 30 },
  website: { mrp: 713, discount: 30 },
  combo: { mrp: 927, discount: 30 },
};

/** What the customer pays, in whole rupees. */
export function salePrice(item: PriceItem): number {
  return Math.round((item.mrp * (100 - item.discount)) / 100);
}

/** Customer prices for every product, e.g. { invitation: 299, ... }. */
export function salePrices(p: Pricing): Record<ProductKey, number> {
  return Object.fromEntries(PRODUCTS.map((k) => [k, salePrice(p[k])])) as Record<ProductKey, number>;
}

/** "Free" for 0, otherwise "₹299". */
export function priceLabel(rupees: number): string {
  return rupees === 0 ? "Free" : `₹${rupees.toLocaleString("en-IN")}`;
}

const int = (v: unknown): number | null => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isInteger(n) ? n : null;
};

/**
 * Checks admin input (from the form or the database). Returns clean pricing, or a message for the first problem.
 * Every product must cost at least ₹1: payments can't be ₹0.
 */
export function parsePricing(input: unknown): { ok: true; pricing: Pricing } | { ok: false; error: string } {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = {} as Pricing;
  for (const k of PRODUCTS) {
    const row = (src[k] && typeof src[k] === "object" ? src[k] : {}) as Record<string, unknown>;
    const mrp = int(row.mrp), discount = int(row.discount);
    const name = PRODUCT_LABELS[k];
    if (mrp === null || mrp < 0 || mrp > MAX_MRP) return { ok: false, error: `${name}: actual price must be a whole number from 0 to ${MAX_MRP.toLocaleString("en-IN")}.` };
    if (discount === null || discount < 0 || discount > MAX_DISCOUNT) return { ok: false, error: `${name}: discount must be a whole number from 0 to ${MAX_DISCOUNT}%.` };
    if (salePrice({ mrp, discount }) < 1) return { ok: false, error: `${name}: customers must pay at least ₹1. Raise the price or lower the discount.` };
    out[k] = { mrp, discount };
  }
  return { ok: true, pricing: out };
}

/** "30% off" when every paid product has the same discount, "Up to 40% off" when they differ, null with none. */
export function discountLine(p: Pricing): string | null {
  const paid = PRODUCTS.map((k) => (p[k].mrp > salePrice(p[k]) ? p[k].discount : 0));
  const max = Math.max(...paid);
  if (max <= 0) return null;
  return paid.every((d) => d === max) ? `${max}% off` : `Up to ${max}% off`;
}

/** The struck-through price, or null when there is no real discount to show. */
export function wasPrice(item: PriceItem): number | null {
  return item.discount > 0 && item.mrp > salePrice(item) ? item.mrp : null;
}

/** 1000 → "1,000" (Indian grouping: 1,00,000). */
export const inr = (rupees: number): string => rupees.toLocaleString("en-IN");
