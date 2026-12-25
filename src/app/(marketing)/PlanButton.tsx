"use client";

// The button on each home page pricing card. Signed-out visitors get the plain link the page was
// built with. For a signed-in couple it becomes the next useful step: pay for a draft that's waiting,
// open a page they already have, or start one straight in the studio.
import Link from "next/link";
import { createSite } from "@/features/studio/actions";
import { useMe, type Me, type MyPage as Page } from "@/lib/client/me";

export type PlanProduct = "card" | "invitation" | "website" | "combo";

const editPath = (p: Page) => `/studio/${p.kind === "website" ? "website" : "invitation"}/${p.id}`;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

type Action = { href: string; label: string } | { create: Page["kind"]; label: string };

function actionFor(product: PlanProduct, price: number, me: Me): Action | null {
  if (!me.signedIn || product === "card") return null;
  const { pages } = me;
  if (product === "combo") {
    const unpaid = pages.find((p) => !p.paid && p.kind === "website") ?? pages.find((p) => !p.paid);
    if (unpaid) return { href: `${editPath(unpaid)}?pay=combo`, label: `Pay ${rupees(price)} for both` };
    const hasBoth = pages.some((p) => p.kind === "website") && pages.some((p) => p.kind === "digital_invite");
    if (hasBoth) return { href: "/studio", label: "You have both ✓" };
    return pages.length ? { href: "/studio", label: "Open your studio" } : { create: "website", label: "Start with your website" };
  }
  const kind = product === "website" ? "website" : "digital_invite";
  const noun = product === "website" ? "website" : "invitation";
  const unpaid = pages.find((p) => p.kind === kind && !p.paid);
  if (unpaid) return { href: `${editPath(unpaid)}?pay=single`, label: `Pay ${rupees(price)} & publish` };
  const any = pages.find((p) => p.kind === kind);
  if (any) return { href: editPath(any), label: `Open your ${noun}` };
  return { create: kind, label: `Create your ${noun}` };
}

export function PlanButton({ product, price, href, cta, className }: { product: PlanProduct; price: number; href: string; cta: string; className: string }) {
  const me = useMe();
  const action = me ? actionFor(product, price, me) : null;

  if (action && "create" in action) {
    return (
      <form action={createSite.bind(null, action.create)}>
        <button type="submit" className={className} style={{ width: "100%" }}>{action.label} →</button>
      </form>
    );
  }
  const label = action?.label ?? cta;
  // a finished state ("You have both ✓") gets no arrow
  return <Link className={className} href={action?.href ?? href}>{label}{label.endsWith("✓") ? "" : " →"}</Link>;
}
