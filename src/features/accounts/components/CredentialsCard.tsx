"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
import type { Credentials } from "../actions";
import { waDigits } from "../lib/phone";
import styles from "./accounts.module.css";

/** One-time view of a new password, with Copy and "Send on WhatsApp". */
export function CredentialsCard({ credentials, title = "Login details" }: { credentials: Credentials; title?: string }) {
  const [copied, setCopied] = useState(false);
  const loginUrl = typeof window === "undefined" ? "/login" : `${window.location.origin}/login`;

  const message = [
    `Hello${credentials.name ? ` ${credentials.name}` : ""}! Your ${siteConfig.name} account is ready.`,
    "",
    `Login: ${loginUrl}`,
    `User ID: ${credentials.username}`,
    `Password: ${credentials.password}`,
    "",
    "Please change your password after you sign in.",
  ].join("\n");

  const copy = async () => {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const wa = `https://wa.me/${waDigits(credentials.phone)}?text=${encodeURIComponent(message)}`;

  return (
    <div className={styles.creds} role="status">
      <h3>{title}</h3>
      <dl>
        <dt>User ID</dt><dd>{credentials.username}</dd>
        <dt>Password</dt><dd>{credentials.password}</dd>
      </dl>
      <p className={styles.hint}>This password is shown only now. Send it to the customer before closing this page.</p>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>{copied ? "Copied ✓" : "Copy message"}</button>
        <a className={`btn btn-sm ${styles.wa}`} href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
      </div>
    </div>
  );
}
