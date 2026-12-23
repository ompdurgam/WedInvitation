import type { Metadata } from "next";
import { ImportDraft } from "@/features/studio/components/ImportDraft";
import { requireVerifiedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Opening your design", robots: { index: false } };

/** After signing in from the public builder: moves the design kept in this browser into the studio. */
export default async function ImportPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [, { welcome }] = await Promise.all([requireVerifiedUser(), searchParams]);
  return <ImportDraft welcome={welcome === "1"} />;
}
