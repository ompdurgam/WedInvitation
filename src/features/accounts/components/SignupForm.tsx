"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup } from "../signup";
import styles from "./accounts.module.css";
import { PasswordInput } from "./PasswordInput";

export function SignupForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signup, undefined);
  const f = state?.fields;
  return (
    <form action={action} className={styles.stack} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <label className="field-label" htmlFor="name">Your name</label>
      <input id="name" name="name" className="input" defaultValue={f?.name} autoComplete="name" maxLength={100} required />

      <label className="field-label" htmlFor="phone">WhatsApp number</label>
      <input
        id="phone"
        name="phone"
        className="input"
        defaultValue={f?.phone}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="98123 45678"
        required
      />

      <label className="field-label" htmlFor="password">Password</label>
      <PasswordInput id="password" name="password" autoComplete="new-password" required />
      <p className={styles.hint}>At least 8 characters, with letters and numbers.</p>

      <label className="field-label" htmlFor="confirm">Re-enter password</label>
      <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required />
      <p className={styles.hint}>We&apos;ll give you a User ID to sign in with.</p>

      {/* hidden from people; catches bots that fill every field */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

      <label className={styles.check}>
        <input type="checkbox" name="agree" required />
        <span>I agree to the <Link href="/terms" target="_blank">Terms</Link> and <Link href="/privacy-policy" target="_blank">Privacy Policy</Link></span>
      </label>

      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      <button type="submit" className={`btn btn-primary ${styles.full}`} style={{ marginTop: "1.25rem" }} disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
