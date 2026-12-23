import type { Metadata } from "next";

// Signed-in area and login: never indexed by search engines.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
