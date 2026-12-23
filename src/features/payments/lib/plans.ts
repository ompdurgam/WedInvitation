import { fullPrice, siteConfig } from "@/config/site";

export type SiteKind = "website" | "digital_invite";
export type Plan = "single" | "combo";
export type Product = "website" | "digital_invite" | "combo";

export type PlanOption = { plan: Plan; label: string; rupees: number; was: number; note: string };

/** What a site costs: on its own, or as the website + invitation combo. Prices come from siteConfig. */
export function planOptions(kind: SiteKind): PlanOption[] {
  const single = kind === "website" ? siteConfig.prices.website : siteConfig.prices.invitation;
  const other = kind === "website" ? siteConfig.prices.invitation : siteConfig.prices.website;
  const combo = siteConfig.prices.combo;
  return [
    { plan: "single", label: kind === "website" ? "Wedding website" : "Digital invitation", rupees: single, was: fullPrice(single), note: "Online for 12 months" },
    { plan: "combo", label: "Website + invitation", rupees: combo, was: fullPrice(combo), note: `Covers your other page too · save ₹${single + other - combo}` },
  ];
}

/** Server-side price for a plan, in paise. Never trust an amount sent by the browser. */
export function planCharge(kind: SiteKind, plan: Plan): { product: Product; amountPaise: number } {
  const p = planOptions(kind).find((o) => o.plan === plan) ?? planOptions(kind)[0];
  return { product: p.plan === "combo" ? "combo" : kind, amountPaise: p.rupees * 100 };
}
