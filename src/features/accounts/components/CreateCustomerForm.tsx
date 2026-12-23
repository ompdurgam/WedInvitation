"use client";

import { useActionState, useState } from "react";
import { suggestUsername } from "@/lib/auth/username";
import { createCustomer } from "../actions";
import styles from "./accounts.module.css";
import { CredentialsCard } from "./CredentialsCard";

export function CreateCustomerForm() {
  const [state, action, pending] = useActionState(createCustomer, undefined);
  const [name, setName] = useState("");
  const f = state?.fields;

  return (
    <div>
      {/* a fresh form after each successful create */}
      <form key={state?.credentials?.username ?? "new"} action={action} className={styles.stack}>
        <label className="field-label" htmlFor="c-name">Customer name</label>
        <input id="c-name" name="name" className="input" placeholder="Ananya & Kabir" defaultValue={f?.name} onChange={(e) => setName(e.target.value)} required />

        <label className="field-label" htmlFor="c-user">User ID</label>
        <input
          id="c-user"
          name="username"
          className="input"
          placeholder={name ? suggestUsername(name) : "ananya.kabir"}
          defaultValue={f?.username}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <p className={styles.hint}>Leave empty to use the suggestion shown.</p>

        <label className="field-label" htmlFor="c-phone">WhatsApp number (optional)</label>
        <input id="c-phone" name="phone" className="input" type="tel" inputMode="tel" placeholder="98123 45678" defaultValue={f?.phone} />

        <label className="field-label" htmlFor="c-pass">Password (optional)</label>
        <input id="c-pass" name="password" className="input" placeholder="Leave empty to generate one" autoComplete="new-password" defaultValue={f?.password} />

        {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
        <button type="submit" className={`btn btn-primary ${styles.full}`} style={{ marginTop: "1.25rem" }} disabled={pending}>
          {pending ? "Creating…" : "Create customer"}
        </button>
      </form>
      {state?.credentials && <CredentialsCard credentials={state.credentials} title="New customer created" />}
    </div>
  );
}
