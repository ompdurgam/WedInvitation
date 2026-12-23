"use client";

import { useActionState } from "react";
import { resetPassword, setActive } from "../actions";
import styles from "./accounts.module.css";
import { CredentialsCard } from "./CredentialsCard";

/** Per-customer buttons: reset password (shows the new one) and turn the account on/off. */
export function CustomerActions({ id, isActive, name }: { id: string; isActive: boolean; name: string }) {
  const [state, reset, resetting] = useActionState(resetPassword.bind(null, id), undefined);
  const toggle = setActive.bind(null, id, !isActive);

  return (
    <>
      <div className={styles.rowActions}>
        <form
          action={reset}
          onSubmit={(e) => {
            if (!confirm(`Reset the password for ${name}? Their current password stops working.`)) e.preventDefault();
          }}
        >
          <button type="submit" className="btn btn-ghost btn-sm" disabled={resetting}>{resetting ? "Resetting…" : "Reset password"}</button>
        </form>
        <form action={toggle}>
          <button type="submit" className="btn btn-ghost btn-sm">{isActive ? "Turn off" : "Turn on"}</button>
        </form>
      </div>
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state?.credentials && <CredentialsCard credentials={state.credentials} title="New password" />}
    </>
  );
}
