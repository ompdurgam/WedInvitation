"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import styles from "./InstallPrompt.module.css";

/** Chrome's install event (not in TypeScript's DOM types yet). */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

/** Set once a visitor has been asked, so the sheet only ever shows on a first visit. */
const ASKED_KEY = "wedinvitation:install-asked";
/** Wait a moment so the sheet doesn't cover the page the instant it opens. */
const SHOW_AFTER_MS = 3500;

const asked = () => {
  try { return localStorage.getItem(ASKED_KEY) !== null; } catch { return true; }
};
const markAsked = () => {
  try { localStorage.setItem(ASKED_KEY, String(Date.now())); } catch { /* storage unavailable */ }
};
const installed = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
/** Safari on iPhone/iPad: no install event, guests add it from the Share menu. */
const isIosSafari = () => {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|Line\//.test(ua);
};

// Chrome may fire this before React has mounted: catch it as soon as this file loads.
let deferred: InstallEvent | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    // keep Chrome's own banner for visitors we have already asked
    if (asked()) return;
    e.preventDefault();
    deferred = e as InstallEvent;
    window.dispatchEvent(new Event("wedinvitation:installable"));
  });
}

/** First-visit sheet asking to install the app: the real install on Android/desktop Chrome, steps on iPhone. */
export function InstallPrompt() {
  const [mode, setMode] = useState<"hidden" | "install" | "ios">("hidden");

  useEffect(() => {
    if (installed() || asked()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (m: "install" | "ios") => {
      timer = setTimeout(() => {
        if (asked() || installed()) return;
        markAsked();
        setMode(m);
      }, SHOW_AFTER_MS);
    };
    const onInstallable = () => show("install");
    const onInstalled = () => { markAsked(); setMode("hidden"); };

    if (deferred) show("install");
    else if (isIosSafari()) show("ios");
    window.addEventListener("wedinvitation:installable", onInstallable);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("wedinvitation:installable", onInstallable);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;

  const close = () => setMode("hidden");
  const install = async () => {
    const e = deferred;
    deferred = null;
    close();
    if (!e) return;
    await e.prompt();
    await e.userChoice.catch(() => undefined);
  };

  return (
    <div className={styles.sheet} role="dialog" aria-labelledby="install-title" aria-describedby="install-text">
      <button type="button" className={styles.close} aria-label="Close" onClick={close}>✕</button>
      <div className={styles.row}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the app icon from /public */}
        <img className={styles.icon} src="/android-chrome-192x192.png" alt="" width={52} height={52} />
        <div>
          <p className={styles.title} id="install-title">Install {siteConfig.name}</p>
          {mode === "install" ? (
            <p className={styles.text} id="install-text">Open your invitations and studio in one tap, right from your home screen.</p>
          ) : (
            <p className={styles.text} id="install-text">
              Tap <ShareIcon /> <b>Share</b>, then <b>Add to Home Screen</b> to open it like an app.
            </p>
          )}
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={close}>{mode === "install" ? "Not now" : "Got it"}</button>
        {mode === "install" && <button type="button" className="btn btn-primary btn-sm" onClick={install}>Install</button>}
      </div>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg className={styles.share} viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
      <path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2" />
    </svg>
  );
}
