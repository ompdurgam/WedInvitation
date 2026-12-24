"use client";

import { type RefObject, useEffect } from "react";

type Options = {
  /** pixels per second */
  speed?: number;
  /** wait before the first scroll, in ms */
  startDelay?: number;
  /** pause at the bottom before looping back, in ms */
  endHold?: number;
};

/**
 * Slowly scrolls a phone preview (a scrollable element or a same-origin iframe) like a demo video.
 * Pauses while the user hovers or touches it, picks up from wherever they scrolled to,
 * and loops back to the top. Only runs while the preview is on screen, and never when
 * the visitor prefers reduced motion.
 */
export function useAutoScroll(
  target: RefObject<HTMLElement | HTMLIFrameElement | null>,
  enabled = true,
  { speed = 38, startDelay = 1600, endHold = 2200 }: Options = {},
) {
  useEffect(() => {
    const host = target.current;
    if (!host || !enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scroller = (): HTMLElement | null => {
      if (host instanceof HTMLIFrameElement) {
        try {
          return (host.contentDocument?.scrollingElement as HTMLElement | null) ?? null;
        } catch {
          return null; // cross-origin frame: leave it alone
        }
      }
      return host;
    };

    let raf = 0;
    let last = 0;
    let hovering = false;
    let holdUntil = performance.now() + startDelay;
    let pos = -1;
    let timer = 0;

    const pause = (ms: number) => {
      holdUntil = Math.max(holdUntil, performance.now() + ms);
      pos = -1; // re-read the position the user left it at
    };
    const onEnter = () => { hovering = true; };
    const onLeave = () => { hovering = false; pause(1200); };
    const onTouch = () => pause(5000);

    // Only animate while the preview is on screen: no frame loop runs for an off-screen phone.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) { last = 0; raf = requestAnimationFrame(tick); }
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.25 });
    io.observe(host);
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("touchstart", onTouch, { passive: true });
    host.addEventListener("wheel", onTouch, { passive: true });

    // Touches inside an iframe never reach the parent document, so listen inside it too.
    let innerDoc: Document | null = null;
    const bindInner = () => {
      if (!(host instanceof HTMLIFrameElement)) return;
      try {
        innerDoc?.removeEventListener("touchstart", onTouch);
        innerDoc = host.contentDocument;
        innerDoc?.addEventListener("touchstart", onTouch, { passive: true });
      } catch { /* cross-origin */ }
    };
    bindInner();
    host.addEventListener("load", bindInner);

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      if (hovering || t < holdUntil) return;
      const s = scroller();
      if (!s) return;
      const max = s.scrollHeight - s.clientHeight;
      if (max <= 4) return;
      if (pos < 0 || Math.abs(s.scrollTop - pos) > 3) pos = s.scrollTop;
      pos += (dt / 1000) * speed;
      if (pos >= max) {
        s.scrollTo({ top: max, behavior: "instant" });
        holdUntil = t + endHold;
        pos = -1;
        // after the hold, glide back to the top
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          s.scrollTo({ top: 0, behavior: "smooth" });
          holdUntil = performance.now() + 1800;
        }, endHold - 50);
        return;
      }
      s.scrollTo({ top: pos, behavior: "instant" });
    };
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io.disconnect();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("touchstart", onTouch);
      host.removeEventListener("wheel", onTouch);
      host.removeEventListener("load", bindInner);
      try { innerDoc?.removeEventListener("touchstart", onTouch); } catch { /* cross-origin */ }
    };
  }, [target, enabled, speed, startDelay, endHold]);
}
