"use client";

import { useEffect, useState } from "react";
import { InvitationRenderer, resolveDesign, type InviteData } from "@/features/digital-invite";
import type { PreviewMessage } from "./InvitePreviewFrame";

/** Runs inside the editor's preview iframe: renders whatever the editor sends. */
export function InvitePreviewClient() {
  const [data, setData] = useState<InviteData | null>(null);
  const [play, setPlay] = useState(0);

  useEffect(() => {
    const onMsg = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "invite-preview") setData(e.data.data);
      if (e.data?.type === "invite-preview-play") { window.scrollTo(0, 0); setPlay((n) => n + 1); }
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "invite-preview-ready" } satisfies PreviewMessage, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  if (!data) return <p style={{ padding: 24, textAlign: "center", color: "#888" }}>Loading preview…</p>;
  const { design, color } = resolveDesign(data.design, data.color);
  return <InvitationRenderer key={`${design.id}-${color.id}`} design={design} color={color} data={data} embed playOpening={play} />;
}
