"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveSite } from "../actions";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

/**
 * Saves `data` to the database 1.2 s after the last change. One save at a time;
 * changes made during a save are sent right after it. Warns before leaving with unsaved work.
 */
export function useAutosave<T>(siteId: string, data: T, delay = 1200) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const latest = useRef(data);
  // the content as loaded: never saved back unchanged (React may run effects twice on mount)
  const initial = useRef(data);
  const inFlight = useRef(false);
  const again = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(async () => {
    if (inFlight.current) { again.current = true; return; }
    inFlight.current = true;
    try {
      // keep going while edits arrived during the previous request
      do {
        again.current = false;
        setStatus("saving");
        const res = await saveSite(siteId, latest.current);
        if (!res.ok) { setError(res.error); setStatus("error"); return; }
        setSavedAt(res.savedAt);
        setError(null);
      } while (again.current);
      setStatus("saved");
    } catch {
      setError("No connection. Your changes will be saved when you're back online.");
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [siteId]);

  useEffect(() => {
    latest.current = data;
    if (data === initial.current) return;
    setStatus("unsaved");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, delay);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [data, delay, save]);

  // retry failed saves when the connection comes back
  useEffect(() => {
    const online = () => { if (status === "error") void save(); };
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [status, save]);

  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  /** Save now (e.g. before publishing). */
  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    if (status !== "saved") await save();
  }, [save, status]);

  return { status, error, savedAt, flush, retry: save };
}
