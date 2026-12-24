import { MarketingShell } from "@/components/layout/MarketingShell";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

/** Shared header + footer for every marketing page. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <MarketingShell>
      {children}
      {/* first-time visitors are asked once to install the app */}
      <InstallPrompt />
    </MarketingShell>
  );
}
