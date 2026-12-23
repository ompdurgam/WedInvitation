"use client";

import { useDeferredValue, useEffect, useRef } from "react";
import type { InviteData } from "@/features/digital-invite";

export const PREVIEW_PATH = "/studio/invitation/preview";
export type PreviewMessage = { type: "invite-preview"; data: InviteData } | { type: "invite-preview-ready" };

/**
 * The invitation in a real page (its own viewport, fixed layers, fonts) inside an iframe.
 * Edits reach it by postMessage, so typing never reloads the frame.
 */
export function InvitePreviewFrame({ data }: { data: InviteData }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const deferred = useDeferredValue(data);
  const latest = useRef(deferred);

  const send = (d: InviteData) =>
    ref.current?.contentWindow?.postMessage({ type: "invite-preview", data: d } satisfies PreviewMessage, window.location.origin);

  useEffect(() => { latest.current = deferred; send(deferred); }, [deferred]);

  // the frame says when it's ready (first load, or after a reload)
  useEffect(() => {
    const onMsg = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin === window.location.origin && e.source === ref.current?.contentWindow && e.data?.type === "invite-preview-ready") send(latest.current);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  return <iframe ref={ref} title="Invitation preview" src={PREVIEW_PATH} style={{ width: "100%", height: "100%", border: 0, display: "block" }} />;
}
