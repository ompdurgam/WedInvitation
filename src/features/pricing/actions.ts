"use server";

import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/dal";
import { logEvent } from "@/lib/audit";
import { PRODUCTS, parsePricing } from "./lib/model";
import { PRICING_KEY } from "./lib/store";

export type PricingState = { ok?: boolean; error?: string } | undefined;

/** Admin: save actual prices and discounts, then rebuild every page that shows a price. */
export async function savePricing(_prev: PricingState, form: FormData): Promise<PricingState> {
  const me = await requireAdmin();
  const input = Object.fromEntries(PRODUCTS.map((k) => [k, { mrp: form.get(`${k}.mrp`), discount: form.get(`${k}.discount`) }]));
  const parsed = parsePricing(input);
  if (!parsed.ok) return { error: parsed.error };

  await db
    .insert(schema.settings)
    .values({ key: PRICING_KEY, value: parsed.pricing, updatedBy: me.id })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: parsed.pricing, updatedBy: me.id, updatedAt: sql`now()` } });

  await logEvent({ actor: me, action: "settings.pricing", summary: "Changed the prices", target: { type: "settings", id: PRICING_KEY }, meta: parsed.pricing as unknown as Record<string, unknown> });
  revalidatePath("/", "layout");
  return { ok: true };
}
