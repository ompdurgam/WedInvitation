"use client";

import { useState } from "react";
import styles from "./accounts.module.css";

/** Password field with a Show/Hide toggle (handy when typing a password received on WhatsApp). */
export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className={styles.pw}>
      <input {...props} type={show ? "text" : "password"} className="input" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}
