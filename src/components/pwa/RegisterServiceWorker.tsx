"use client";

import { useEffect } from "react";

/** Registers public/sw.js, which shows an offline page when the installed app has no connection. */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      /* not available here (e.g. private browsing): the site works without it */
    });
  }, []);
  return null;
}
