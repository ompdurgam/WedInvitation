"use client";

import { useActionState } from "react";
import { login } from "@/lib/auth/actions";
import styles from "./accounts.module.css";
import { PasswordInput } from "./PasswordInput";

export function LoginForm({ next, scope }: { next?: string; scope?: "admin" }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className={styles.stack} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {scope && <input type="hidden" name="scope" value={scope} />}
      <label className="field-label" htmlFor="username">User ID</label>
      <input
        id="username"
        name="username"
        className="input"
        defaultValue={state?.username}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        inputMode="email"
        required
      />
      <label className="field-label" htmlFor="password">Password</label>
      <PasswordInput id="password" name="password" autoComplete="current-password" required />
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      <button type="submit" className={`btn btn-primary ${styles.full}`} style={{ marginTop: "1.25rem" }} disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
