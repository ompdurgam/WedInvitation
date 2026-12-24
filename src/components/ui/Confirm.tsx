"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./confirm.module.css";

export type ConfirmOptions = {
  /** defaults to "Are you sure?" */
  title?: string;
  body?: React.ReactNode;
  /** the button that goes ahead, e.g. "Sign out" */
  confirmLabel?: string;
  cancelLabel?: string;
  /** red confirm button for anything that removes, signs out or can't be undone */
  danger?: boolean;
};

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void };

/**
 * An "Are you sure?" pop-up. ask() opens it and resolves true only when the person confirms;
 * Cancel, Esc and tapping outside all resolve false. Render `dialog` once in the component.
 *
 *   const [ask, dialog] = useConfirm();
 *   if (await ask({ confirmLabel: "Sign out" })) …
 */
export function useConfirm(): [(o?: ConfirmOptions) => Promise<boolean>, React.ReactNode] {
  const [pending, setPending] = useState<Pending | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  const ask = useCallback((o: ConfirmOptions = {}) => new Promise<boolean>((resolve) => setPending({ ...o, resolve })), []);

  const finish = useCallback((ok: boolean) => {
    setPending((p) => {
      p?.resolve(ok);
      return null;
    });
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (pending && d && !d.open) d.showModal();
  }, [pending]);

  const dialog = pending ? (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        finish(false);
      }}
      onClick={(e) => {
        // a tap on the dimmed backdrop (outside the card) backs out
        if (e.target === e.currentTarget) finish(false);
      }}
    >
      <div className={styles.card}>
        <span className={`${styles.icon} ${pending.danger ? styles.iconDanger : ""}`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 9v4M12 17h.01" />
            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
        </span>
        <h2 id="confirm-title" className={styles.title}>{pending.title ?? "Are you sure?"}</h2>
        {pending.body && <div className={styles.body}>{pending.body}</div>}
        <div className={styles.actions}>
          {/* Cancel first and focused: Enter on a stray tap never does the risky thing */}
          <button type="button" className={styles.cancel} autoFocus onClick={() => finish(false)}>
            {pending.cancelLabel ?? "Cancel"}
          </button>
          <button type="button" className={`${styles.ok} ${pending.danger ? styles.okDanger : ""}`} onClick={() => finish(true)}>
            {pending.confirmLabel ?? "Yes, continue"}
          </button>
        </div>
      </div>
    </dialog>
  ) : null;

  return [ask, dialog];
}
