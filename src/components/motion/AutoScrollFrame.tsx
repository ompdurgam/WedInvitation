"use client";

import { useEffect, useRef, useState } from "react";
import { useAutoScroll } from "./useAutoScroll";

/**
 * A phone mockup showing a live page that scrolls itself until the visitor takes over.
 * The page inside only starts loading once the host page has finished and the browser is idle,
 * so the mockup never competes with the host page's own first paint.
 */
export function AutoScrollFrame({ src, title, caption }: { src: string; title: string; caption?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  useAutoScroll(ref, true, { speed: 34, startDelay: 2200 });

  useEffect(() => {
    // Safari has no requestIdleCallback: a short timeout stands in for it.
    const hasIdle = typeof window.requestIdleCallback === "function";
    let handle = 0;
    const go = () => {
      handle = hasIdle
        ? window.requestIdleCallback(() => setReady(true), { timeout: 1500 })
        : window.setTimeout(() => setReady(true), 200);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, []);

  return (
    <div className="phone-stage">
      <div className="phone-frame">
        <iframe ref={ref} src={ready ? src : undefined} title={title} loading="lazy" style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
      </div>
      {caption && <p className="phone-caption">{caption}</p>}
    </div>
  );
}
