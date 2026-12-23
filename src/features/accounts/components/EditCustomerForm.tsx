"use client";

import { useActionState } from "react";
import { updateCustomer } from "../actions";
import styles from "./accounts.module.css";

type Customer = { id: string; name: string | null; username: string; phone: string | null; email: string | null };

/** Admin: edit a customer's details. Changing the User ID takes effect at their next sign-in. */
export function EditCustomerForm({ customer }: { customer: Customer }) {
  const [state, action, pending] = useActionState(updateCustomer.bind(null, customer.id), undefined);
  return (
    <form action={action} className={styles.stack}>
      <label className="field-label" htmlFor="e-name">Customer name</label>
      <input id="e-name" name="name" className="input" defaultValue={customer.name ?? ""} required />

      <label className="field-label" htmlFor="e-user">User ID</label>
      <input id="e-user" name="username" className="input" defaultValue={customer.username} autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
      <p className={styles.hint}>If you change it, tell the customer: they sign in with the new one.</p>

      <label className="field-label" htmlFor="e-phone">WhatsApp number</label>
      <input id="e-phone" name="phone" className="input" type="tel" inputMode="tel" defaultValue={customer.phone ?? ""} />

      <label className="field-label" htmlFor="e-email">Email (optional)</label>
      <input id="e-email" name="email" className="input" type="email" inputMode="email" defaultValue={customer.email ?? ""} />

      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state?.ok && <p className={styles.success} role="status">Saved.</p>}
      <button type="submit" className={`btn btn-primary ${styles.full}`} style={{ marginTop: "1.25rem" }} disabled={pending}>
        {pending ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}
