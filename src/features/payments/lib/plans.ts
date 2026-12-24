import { inr, salePrice, type Pricing } from "@/features/pricing/lib/model";

export type SiteKind = "website" | "digital_invite";
export type Plan = "single" | "combo";
export type Product = "website" | "digital_invite" | "combo";

export type PlanOption = { plan: Plan; label: string; rupees: number; was: number; note: string };

/** What a site costs: on its own, or as the website + invitation combo, from the admin's current prices. */
export function planOptions(kind: SiteKind, pricing: Pricing): PlanOption[] {
  const mine = kind === "website" ? pricing.website : pricing.invitation;
  const other = kind === "website" ? pricing.invitation : pricing.website;
  const single = salePrice(mine), combo = salePrice(pricing.combo);
  const saving = single + salePrice(other) - combo;
  return [
    { plan: "single", label: kind === "website" ? "Wedding website" : "Digital invitation", rupees: single, was: Math.max(mine.mrp, single), note: "Online for 12 months" },
    { plan: "combo", label: "Website + invitation", rupees: combo, was: Math.max(pricing.combo.mrp, combo), note: saving > 0 ? `Covers your other page too · save ₹${inr(saving)}` : "Covers your other page too" },
  ];
}

/** Server-side price for a plan, in paise. Never trust an amount sent by the browser. */
export function planCharge(kind: SiteKind, plan: Plan, pricing: Pricing): { product: Product; amountPaise: number } {
  const options = planOptions(kind, pricing);
  const p = options.find((o) => o.plan === plan) ?? options[0];
  return { product: p.plan === "combo" ? "combo" : kind, amountPaise: p.rupees * 100 };
}
