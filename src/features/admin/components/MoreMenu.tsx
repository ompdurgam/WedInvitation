"use client";

import { useEffect, useRef } from "react";
import styles from "./admin.module.css";

/** "More ⋯": the less common actions of a row, in a small menu that closes on outside tap or Esc. */
export function MoreMenu({ children, label = "More" }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const close = (e: Event) => {
      if (!el.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) {
        el.open = false;
        if (e instanceof KeyboardEvent) el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details ref={ref} className={styles.more}>
      <summary className={`${styles.btnPlain} ${styles.btnSmall}`} aria-label={`${label} actions`}>
        {label}
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>
      </summary>
      <div className={styles.menu} role="group">{children}</div>
    </details>
  );
}
