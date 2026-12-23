import { MarketingShell } from "@/components/layout/MarketingShell";

/** Shared header + footer for every marketing page. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <MarketingShell>{children}</MarketingShell>;
}
