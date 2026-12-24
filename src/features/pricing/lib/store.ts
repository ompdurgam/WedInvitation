import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { DEFAULT_PRICING, parsePricing, type Pricing } from "./model";

export const PRICING_KEY = "pricing";

/**
 * Current prices: the admin's saved values, or the launch prices if none are saved yet (or the database is
 * unreachable while building). Public pages are built with these; saving new prices rebuilds them.
 */
export const getPricing = cache(async (): Promise<Pricing> => {
  try {
    const [row] = await db.select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, PRICING_KEY)).limit(1);
    if (!row) return DEFAULT_PRICING;
    const parsed = parsePricing(row.value);
    return parsed.ok ? parsed.pricing : DEFAULT_PRICING;
  } catch {
    return DEFAULT_PRICING;
  }
});

/** Same as getPricing, but a database error is thrown: used when charging, so a payment never uses a fallback price. */
export async function getPricingStrict(): Promise<Pricing> {
  const [row] = await db.select({ value: schema.settings.value }).from(schema.settings).where(eq(schema.settings.key, PRICING_KEY)).limit(1);
  if (!row) return DEFAULT_PRICING;
  const parsed = parsePricing(row.value);
  if (!parsed.ok) throw new Error("Saved pricing is invalid: " + parsed.error);
  return parsed.pricing;
}
