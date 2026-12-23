import type { Metadata } from "next";
import { InvitePreviewClient } from "@/features/studio";

export const metadata: Metadata = { title: "Preview" };

/** Loaded inside the invitation editor's preview frame; content arrives by postMessage. */
export default function InvitationPreviewPage() {
  return <InvitePreviewClient />;
}
