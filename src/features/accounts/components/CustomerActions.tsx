"use client";

import { useActionState, useRef } from "react";
import { useConfirm } from "@/components/ui/Confirm";
import { resetPassword, setActive } from "../actions";
import styles from "./accounts.module.css";
import { CredentialsCard } from "./CredentialsCard";

/** Per-customer buttons: reset password (shows the new one) and turn the account on/off. */
export function CustomerActions({ id, isActive, name }: { id: string; isActive: boolean; name: string }) {
  const [state, reset, resetting] = useActionState(resetPassword.bind(null, id), undefined);
  const toggle = setActive.bind(null, id, !isActive);
  const [ask, dialog] = useConfirm();
  const resetForm = useRef<HTMLFormElement>(null);
  const toggleForm = useRef<HTMLFormElement>(null);

  return (
    <>
      <div className={styles.rowActions}>
        <form ref={resetForm} action={reset}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={resetting}
            onClick={async () => {
              if (await ask({ body: `Reset the password for ${name}? Their current password stops working and they're signed out everywhere.`, confirmLabel: "Reset password", danger: true })) resetForm.current?.requestSubmit();
            }}
          >
            {resetting ? "Resetting…" : "Reset password"}
          </button>
        </form>
        <form ref={toggleForm} action={toggle}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={async () => {
              const ok = !isActive || (await ask({ body: `Turn off ${name}'s account? They're signed out everywhere and can't sign in until you turn it back on.`, confirmLabel: "Turn off", danger: true }));
              if (ok) toggleForm.current?.requestSubmit();
            }}
          >
            {isActive ? "Turn off" : "Turn on"}
          </button>
        </form>
        {dialog}
      </div>
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state?.credentials && <CredentialsCard credentials={state.credentials} title="New password" />}
    </>
  );
}
