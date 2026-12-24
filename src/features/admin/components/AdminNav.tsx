"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

type Item = { href: string; label: string; icon: keyof typeof ICONS; count?: number; group?: string };

const path = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const ICONS = {
  overview: path("M3 13h7V3H3zM14 21h7V11h-7zM14 7h7V3h-7zM3 21h7v-4H3z"),
  customers: path("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"),
  sites: path("M3 5h18v14H3zM3 9h18M7 7h.01"),
  orders: path("M2 7h20v12H2zM2 11h20M6 15h4"),
  activity: path("M22 12h-4l-3 9L9 3l-3 9H2"),
  security: path("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"),
  pricing: path("M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"),
};

export const NAV: Item[] = [
  { href: "/admin", label: "Overview", icon: "overview", group: "Track" },
  { href: "/admin/customers", label: "Customers", icon: "customers" },
  { href: "/admin/sites", label: "Websites & invites", icon: "sites" },
  { href: "/admin/orders", label: "Payments", icon: "orders" },
  { href: "/admin/activity", label: "Activity log", icon: "activity" },
  { href: "/admin/pricing", label: "Pricing", icon: "pricing", group: "Control" },
  { href: "/admin/security", label: "Security", icon: "security" },
];

const active = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

/** The console's sections. Rendered twice by the shell: as a sidebar and as phone tabs. */
export function AdminNav({ variant, counts }: { variant: "side" | "tabs"; counts?: Partial<Record<string, number>> }) {
  const pathname = usePathname();
  return (
    <>
      {NAV.map((item) => {
        const n = counts?.[item.href];
        return (
          <div key={item.href} style={{ display: "contents" }}>
            {variant === "side" && item.group && <div className={styles.sideGroup}>{item.group}</div>}
            <Link href={item.href} className={styles.navItem} aria-current={active(pathname, item.href) ? "page" : undefined}>
              {ICONS[item.icon]}
              <span>{item.label}</span>
              {n ? <span className={styles.navCount} aria-label={`${n} need attention`}>{n}</span> : null}
            </Link>
          </div>
        );
      })}
    </>
  );
}
