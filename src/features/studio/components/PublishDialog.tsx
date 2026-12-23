"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { publishSite, unpublishSite } from "../actions";
import { baseOf, publicPath, type CoupleSlug } from "../lib/slug";
import styles from "./studio.module.css";

type Props = {
  siteId: string;
  kind: "website" | "digital_invite";
  /** current address (a placeholder until first published) */
  slug: string;
  live: boolean;
  /** the address the current names and date give */
  suggested: CoupleSlug;
  shareText: string;
  onClose: () => void;
  onChange: (next: { slug: string; live: boolean }) => void;
};

/** Go live at the couple's address, then copy / share the link. */
export function PublishDialog({ siteId, kind, slug, live, suggested, shareText, onClose, onChange }: Props) {
  const [state, action, pending] = useActionState(publishSite.bind(null, siteId), undefined);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  const isLive = live || !!state?.ok;
  const current = state?.ok && state.slug ? state.slug : slug;
  const url = `${origin}${publicPath(kind, current)}`;
  const preview = suggested.slug ? `${origin.replace(/^https?:\/\//, "")}${publicPath(kind, suggested.slug)}` : null;
  // names or date changed since it went live
  const moved = isLive && !!suggested.slug && baseOf(current) !== suggested.slug;

  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => { if (state?.ok && state.slug) onChange({ slug: state.slug, live: true }); }, [state, onChange]);

  const copy = async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  const share = async () => {
    if (navigator.share) await navigator.share({ title: shareText, text: shareText, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`, "_blank", "noopener");
  };
  const takeDown = async () => {
    if (!confirm("Take it offline? Guests with the link will see “not found” until you publish again.")) return;
    setBusy(true);
    const res = await unpublishSite(siteId);
    setBusy(false);
    if (res.ok) { onChange({ slug: current, live: false }); onClose(); }
  };

  return (
    <dialog ref={ref} className={styles.dialog} onClose={onClose} aria-labelledby="publish-title">
      <h2 id="publish-title">{isLive ? "Your link is live" : "Publish"}</h2>

      {!isLive && (
        <form action={action}>
          <p className={styles.muted}>Your guests will open:</p>
          {preview ? <p className={styles.address}>{preview}</p> : <p className={styles.error} role="alert">{suggested.error}</p>}
          <p className={styles.hint}>Made from your first names and wedding date. If another couple already has it, we add “-2”.</p>
          {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} disabled={pending || !suggested.slug}>
            {pending ? "Publishing…" : "Publish now"}
          </button>
        </form>
      )}

      {isLive && (
        <>
          <p className={styles.muted}>Send it to your guests. Changes you make are live as soon as they&apos;re saved.</p>
          <div className={styles.shareBox}>
            <a className={styles.url} href={url} target="_blank" rel="noopener noreferrer">{url.replace(/^https?:\/\//, "")}</a>
            <div className={styles.shareBtns}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>{copied ? "Copied ✓" : "Copy link"}</button>
              <button type="button" className={`btn btn-sm ${styles.wa}`} onClick={share}>Share</button>
            </div>
            <button type="button" className={styles.textBtn} onClick={takeDown} disabled={busy}>Take offline</button>
          </div>

          {moved && (
            <form action={action} className={styles.moveBox}>
              <p>Your names or date changed. New address: <b>{preview}</b></p>
              <p className={styles.hint}>The old link will stop working, so only move it if you haven&apos;t shared it yet.</p>
              {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
              <button type="submit" className="btn btn-ghost btn-sm" style={{ width: "100%", marginTop: 10 }} disabled={pending}>
                {pending ? "Moving…" : "Move to the new address"}
              </button>
            </form>
          )}
        </>
      )}

      <button type="button" className={styles.close} onClick={() => ref.current?.close()} aria-label="Close">✕</button>
    </dialog>
  );
}
