"use client";

import { useState } from "react";

/** Copies a live page's full link (or opens the phone's share sheet when copying isn't allowed). */
export function CopyLinkButton({ path, title }: { path: string; title: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    const url = new URL(path, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setDone(true);
      setTimeout(() => setDone(false), 2200);
    } catch {
      if (navigator.share) await navigator.share({ title, url }).catch(() => {});
    }
  };
  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={copy} aria-live="polite">
      {done ? "✓ Copied" : "Copy link"}
    </button>
  );
}
