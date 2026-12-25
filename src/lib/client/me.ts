"use client";

// Who is signed in, asked from the browser so marketing pages stay cached for everyone.
// One request is shared by everything on a page (header, pricing cards); a later page view asks again,
// so signing in or out shows up on the next page.
import { useEffect, useState } from "react";

export type MyPage = { id: string; kind: "website" | "digital_invite"; live: boolean; paid: boolean };
export type Me = { signedIn: false; pages: [] } | { signedIn: true; role: "admin" | "customer"; pages: MyPage[] };

let cached: { at: number; req: Promise<Me | null> } | null = null;

export function loadMe(): Promise<Me | null> {
  // shared only by the parts of one page asking at the same moment
  if (cached && Date.now() - cached.at < 1500) return cached.req;
  const req = fetch("/api/me/pages", { cache: "no-store", credentials: "same-origin" })
    .then((r) => (r.ok ? (r.json() as Promise<Me>) : null))
    .catch(() => null);
  cached = { at: Date.now(), req };
  return req;
}

/** null until known (and if the check fails): render the signed-out version meanwhile. */
export function useMe(key?: unknown): Me | null {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    loadMe().then((m) => { if (live) setMe(m); });
    return () => { live = false; };
  }, [key]);
  return me;
}
