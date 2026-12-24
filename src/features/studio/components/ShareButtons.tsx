"use client";

import { useState } from "react";
import styles from "./studio.module.css";

type Props = { url: string; text: string };

const enc = encodeURIComponent;

/** One-tap sharing of a live page: WhatsApp, Instagram, Facebook, Snapchat, then copy / more. */
export function ShareButtons({ url, text }: Props) {
  const [note, setNote] = useState<string | null>(null);
  const flash = (msg: string) => { setNote(msg); setTimeout(() => setNote(null), 2600); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); return true; } catch { return false; }
  };

  // Instagram has no web link that shares a URL: copy the link as the tap happens, and let the link itself
  // open Instagram (the app on phones that have it), so the browser never blocks it as a pop-up.
  const instagram = () => {
    copy().then((ok) => flash(ok ? "Link copied. Paste it in your Instagram story, post or bio." : "Copy the link above, then paste it in Instagram."));
  };

  const more = async () => {
    if (navigator.share) await navigator.share({ title: text, text, url }).catch(() => {});
    else if (await copy()) flash("Link copied.");
  };

  return (
    <>
      <div className={styles.socials}>
        <a className={styles.social} href={`https://wa.me/?text=${enc(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer">
          <span style={{ background: "#25d366" }} aria-hidden="true"><WhatsAppIcon /></span>WhatsApp
        </a>
        <a className={styles.social} href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" onClick={instagram}>
          <span style={{ background: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285aeb 90%)" }} aria-hidden="true"><InstagramIcon /></span>Instagram
        </a>
        <a className={styles.social} href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer">
          <span style={{ background: "#1877f2" }} aria-hidden="true"><FacebookIcon /></span>Facebook
        </a>
        <a className={styles.social} href={`https://www.snapchat.com/scan?attachmentUrl=${enc(url)}`} target="_blank" rel="noopener noreferrer">
          <span style={{ background: "#fffc00", color: "#111" }} aria-hidden="true"><SnapchatIcon /></span>Snapchat
        </a>
      </div>
      <div className={styles.shareBtns}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { if (await copy()) flash("Link copied ✓"); }}>Copy link</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={more}>More…</button>
      </div>
      <p className={styles.shareNote} role="status" aria-live="polite">{note ?? ""}</p>
    </>
  );
}

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "currentColor" } as const;

function WhatsAppIcon() {
  return <svg {...svg}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" /></svg>;
}
function InstagramIcon() {
  return <svg {...svg} fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>;
}
function FacebookIcon() {
  return <svg {...svg}><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.3A22 22 0 0 0 14.6 2C12.2 2 10.5 3.5 10.5 6.2v2.3H8V12h2.5v10H14V12h2.7l.4-3.5H14Z" /></svg>;
}
function SnapchatIcon() {
  return <svg {...svg}><path d="M12 2.5c2.6 0 4.8 2 4.8 4.9l-.1 2.3c.3.2.8.1 1.3-.1.6-.2 1.1.5.5 1-.5.4-1.6.6-1.8 1.1-.2.6 1.6 3.3 4 3.7.4.1.4.6 0 .8-.8.4-1.9.5-2.1.8-.2.3-.1 1-.5 1.1-.6.2-1.4-.3-2.5 0-1.1.2-1.8 1.6-3.6 1.6s-2.5-1.4-3.6-1.6c-1.1-.3-1.9.2-2.5 0-.4-.1-.3-.8-.5-1.1-.2-.3-1.3-.4-2.1-.8-.4-.2-.4-.7 0-.8 2.4-.4 4.2-3.1 4-3.7-.2-.5-1.3-.7-1.8-1.1-.6-.5-.1-1.2.5-1 .5.2 1 .3 1.3.1l-.1-2.3C7.2 4.5 9.4 2.5 12 2.5Z" /></svg>;
}
