"use client";

import { useRef } from "react";
import { useAutoScroll } from "./useAutoScroll";

/** A phone mockup showing a live page that scrolls itself until the visitor takes over. */
export function AutoScrollFrame({ src, title, caption }: { src: string; title: string; caption?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useAutoScroll(ref, true, { speed: 34, startDelay: 2200 });

  return (
    <div className="phone-stage">
      <div className="phone-frame">
        <iframe ref={ref} src={src} title={title} loading="lazy" style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
      </div>
      {caption && <p className="phone-caption">{caption}</p>}
    </div>
  );
}
