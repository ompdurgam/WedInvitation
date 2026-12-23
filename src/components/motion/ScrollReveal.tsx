"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades marketing content up as it scrolls into view.
 * Targets common building blocks automatically, plus anything marked `data-reveal`,
 * so pages don't need per-element wiring. Content stays visible without JavaScript
 * or with reduced motion, because the hidden state only applies under `html.motion`.
 */
const SELECTOR = [
  "main .section-head",
  "main .card",
  "main .steps > *",
  "main .faq",
  "main .band",
  "main [data-reveal]",
].join(", ");

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("motion");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (seen.has(el) || el.closest(".inv")) return; // invitations animate themselves
        seen.add(el);
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.style.setProperty("--reveal-i", String(Math.min(siblings.indexOf(el), 5)));
        el.classList.add("reveal-on-scroll");
        io.observe(el);
      });
    };
    scan();

    // Pick up content that renders later (client components, filters), at most once a frame.
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = requestAnimationFrame(() => { queued = 0; scan(); });
    });
    mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
    };
  }, [pathname]);

  return null;
}
