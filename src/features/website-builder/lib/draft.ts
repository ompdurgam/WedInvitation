import type { SiteData } from "./types";

/** The public builder keeps the visitor's work in this browser until they sign in and it moves to their studio. */
export const DRAFT_KEY = "wedinvitation:website-draft";

/** Saves the draft; false if the browser refused (private mode, or photos too large for storage). */
export function saveDraft(data: SiteData): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function readDraft(): unknown {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
}
