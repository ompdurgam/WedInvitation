"use client";

import { useTransition } from "react";
import styles from "./admin.module.css";

/**
 * A button that runs one admin action. `confirm` asks first (for anything that
 * deletes, signs people out or changes money records).
 */
export function ActionButton({ action, label, busy = "Working…", confirm, tone = "plain", small = true, menu }: {
  action: () => Promise<void>;
  label: string;
  busy?: string;
  confirm?: string;
  tone?: "plain" | "dark" | "danger";
  small?: boolean;
  /** a row in a MoreMenu */
  menu?: boolean;
}) {
  const [pending, start] = useTransition();
  const cls = menu
    ? [styles.menuItem, tone === "danger" ? styles.menuDanger : ""].join(" ")
    : [styles.btnPlain, small ? styles.btnSmall : "", tone === "dark" ? styles.btnDark : tone === "danger" ? styles.btnDanger : ""].join(" ");
  return (
    <button
      type="button"
      className={cls}
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(() => action());
      }}
    >
      {pending ? busy : label}
    </button>
  );
}
