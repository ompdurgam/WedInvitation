"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { PayPanel } from "@/features/payments";
import type { PaymentGate } from "@/features/payments/lib/gate";
import { publishSite, unpublishSite } from "../actions";
import type { Detail } from "../lib/details";
import { baseOf, publicPath, type CoupleSlug } from "../lib/slug";
import styles from "./studio.module.css";

type Props = {
  siteId: string;
  kind: "website" | "digital_invite";
  payment: PaymentGate;
  /** current address (a placeholder until first published) */
  slug: string;
  live: boolean;
  /** the address the current names and date give */
  suggested: CoupleSlug;
  shareText: string;
  /** shown for one last look before paying or publishing */
  details: Detail[];
  onClose: () => void;
  onChange: (next: { slug: string; live: boolean }) => void;
};

/** Go live at the couple's address, then copy / share the link. */
export function PublishDialog({ siteId, kind, payment, slug, live, suggested, shareText, details, onClose, onChange }: Props) {
  const [state, action, pending] = useActionState(publishSite.bind(null, siteId), undefined);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paid, setPaid] = useState(false);
  const [checked, setChecked] = useState(false);
  const mustPay = payment.needed && !paid;
  const ref = useRef<HTMLDialogElement>(null);
  // true while Razorpay's window is open and ours is hidden (its close event must not unmount us)
  const suspended = useRef(false);
  const hideForCheckout = () => { suspended.current = true; ref.current?.close(); };
  const showAfterCheckout = () => { if (ref.current && !ref.current.open) ref.current.showModal(); suspended.current = false; };
  const handleClose = () => { if (!suspended.current) onClose(); };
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
    <dialog ref={ref} className={styles.dialog} onClose={handleClose} aria-labelledby="publish-title">
      <h2 id="publish-title">{isLive ? "Your link is live" : !checked ? "Check your details" : mustPay ? "Pay & publish" : "Publish"}</h2>

      {!isLive && !checked && (
        <>
          <p className={styles.muted}>Guests will see these exactly as written. Please check them once.</p>
          <dl className={styles.checkList}>
            {details.map((d, i) => (
              <div key={i}>
                <dt>{d.label}</dt>
                <dd className={d.value ? undefined : styles.missing}>{d.value || "Not added yet"}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.muted}>Your link:</p>
          {preview ? <Address value={preview} /> : <p className={styles.error} role="alert">{suggested.error}</p>}
          <div className={styles.checkBtns}>
            <button type="button" className="btn btn-ghost" onClick={() => ref.current?.close()}>Edit details</button>
            <button type="button" className="btn btn-primary" onClick={() => setChecked(true)} disabled={!suggested.slug}>
              All correct, continue
            </button>
          </div>
        </>
      )}

      {!isLive && checked && mustPay && (
        <>
          {preview && <Address value={preview} />}
          {payment.ready ? (
            <PayPanel siteId={siteId} plans={payment.plans} onPaid={() => setPaid(true)} onCheckoutOpen={hideForCheckout} onCheckoutClose={showAfterCheckout} />
          ) : (
            <p className={styles.error} role="alert">Online payments aren&apos;t set up yet. Please contact us to publish.</p>
          )}
        </>
      )}

      {!isLive && checked && !mustPay && (
        <form action={action}>
          {paid && <p className={styles.paidNote} role="status">Payment received ✓ Thank you!</p>}
          <p className={styles.muted}>Your guests will open:</p>
          {preview ? <Address value={preview} /> : <p className={styles.error} role="alert">{suggested.error}</p>}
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

/** "wedinvitation.in/website/" on one line, the couple's part below, so it never breaks mid-name. */
function Address({ value }: { value: string }) {
  const cut = value.lastIndexOf("/") + 1;
  return (
    <p className={styles.address}>
      <span className={styles.addressHost}>{value.slice(0, cut)}</span>
      <span>{value.slice(cut)}</span>
    </p>
  );
}
