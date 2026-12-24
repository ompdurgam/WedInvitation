"use client";

import { useTransition } from "react";
import { useConfirm } from "@/components/ui/Confirm";
import styles from "./admin.module.css";

/**
 * A button that runs one admin action. `confirm` asks first in an "Are you sure?" pop-up
 * (for anything that deletes, signs people out or changes money records).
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
  const [ask, dialog] = useConfirm();
  const risky = tone === "danger" || /sign out|delete|offline|turn off/i.test(label);
  const cls = menu
    ? [styles.menuItem, tone === "danger" ? styles.menuDanger : ""].join(" ")
    : [styles.btnPlain, small ? styles.btnSmall : "", tone === "dark" ? styles.btnDark : tone === "danger" ? styles.btnDanger : ""].join(" ");
  return (
    <>
      <button
        type="button"
        className={cls}
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={async () => {
          if (confirm && !(await ask({ body: confirm, confirmLabel: label.replace(/\s*\(.*\)$/, ""), danger: risky }))) return;
          start(() => action());
        }}
      >
        {pending ? busy : label}
      </button>
      {dialog}
    </>
  );
}
