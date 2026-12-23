"use client";

import Link from "next/link";
import type { SaveStatus } from "./useAutosave";
import styles from "./studio.module.css";

const LABEL: Record<SaveStatus, string> = { saved: "Saved", unsaved: "Editing…", saving: "Saving…", error: "Not saved" };

type Props = {
  title: string;
  status: SaveStatus;
  error: string | null;
  onRetry: () => void;
  live: string | null;
  onPublish: () => void;
  back?: { href: string; label: string };
};

/** Sticky top bar of both editors: back, title, save state, publish. */
export function EditorBar({ title, status, error, onRetry, live, onPublish, back = { href: "/studio", label: "Studio" } }: Props) {
  return (
    <>
      <header className={styles.bar}>
        <Link href={back.href} className={styles.back} aria-label={`Back to ${back.label}`}>←<span> {back.label}</span></Link>
        <div className={styles.barTitle}>
          <b>{title}</b>
          <span className={`${styles.save} ${styles[status]}`} role="status" aria-live="polite">{LABEL[status]}</span>
        </div>
        {live && (
          <a className={`btn btn-ghost btn-sm ${styles.liveBtn}`} href={live} target="_blank" rel="noopener noreferrer">View ↗</a>
        )}
        <button type="button" className="btn btn-primary btn-sm" onClick={onPublish}>{live ? "Share" : "Publish"}</button>
      </header>
      {status === "error" && error && (
        <div className={styles.saveError} role="alert">
          {error} <button type="button" onClick={onRetry}>Try again</button>
        </div>
      )}
    </>
  );
}
