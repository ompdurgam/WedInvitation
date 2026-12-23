"use client";

import { deleteCustomer } from "../actions";
import styles from "./accounts.module.css";

/** Deletes the account and everything it owns, after typing the User ID to confirm. */
export function DeleteCustomerButton({ id, username }: { id: string; username: string }) {
  return (
    <form
      action={deleteCustomer.bind(null, id)}
      onSubmit={(e) => {
        const typed = prompt(`This deletes ${username} and all their websites, invitations and RSVPs. It can't be undone.\n\nType the User ID to confirm:`);
        if (typed?.trim().toLowerCase() !== username) e.preventDefault();
      }}
    >
      <button type="submit" className={`btn btn-ghost btn-sm ${styles.dangerBtn}`}>Delete customer</button>
    </form>
  );
}
