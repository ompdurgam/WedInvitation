"use client";

import { useActionState } from "react";
import { changePassword } from "@/lib/auth/actions";
import styles from "./accounts.module.css";
import { PasswordInput } from "./PasswordInput";

type Props = {
  /** go here after a successful change (the verify step) */
  redirectTo?: string;
  currentLabel?: string;
  submitLabel?: string;
};

export function ChangePasswordForm({ redirectTo, currentLabel = "Current password", submitLabel = "Change password" }: Props) {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form key={state?.ok ? "done" : "form"} action={action} className={styles.stack}>
      {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
      <label className="field-label" htmlFor="pw-current">{currentLabel}</label>
      <PasswordInput id="pw-current" name="current" autoComplete="current-password" required />
      <label className="field-label" htmlFor="pw-next">New password</label>
      <PasswordInput id="pw-next" name="next" autoComplete="new-password" minLength={8} required />
      <p className={styles.hint}>At least 8 characters, with letters and numbers.</p>
      <label className="field-label" htmlFor="pw-confirm">Repeat new password</label>
      <PasswordInput id="pw-confirm" name="confirm" autoComplete="new-password" required />
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state?.ok && <p className={styles.success} role="status">Password changed. Other devices have been signed out.</p>}
      <button type="submit" className={`btn btn-primary ${styles.full}`} style={{ marginTop: "1.25rem" }} disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
