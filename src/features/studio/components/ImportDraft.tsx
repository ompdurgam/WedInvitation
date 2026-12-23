"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { clearDraft, readDraft, saveDraft } from "@/features/website-builder/lib/draft";
import type { SiteData } from "@/features/website-builder";
import { importWebsiteDraft } from "../actions";
import styles from "./studio.module.css";

export function ImportDraft({ welcome }: { welcome: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // React runs effects twice in development
    started.current = true;
    const draft = readDraft();
    if (!draft) {
      router.replace(welcome ? "/studio?welcome=1" : "/studio");
      return;
    }
    // take it out first so a reload can't make a second copy; put it back if the import fails
    clearDraft();
    importWebsiteDraft(draft, welcome).then((res) => {
      if (res?.error) {
        saveDraft(draft as SiteData);
        setError(res.error);
      }
    });
  }, [router, welcome]);

  return (
    <main className={styles.importPage}>
      {error ? (
        <>
          <p className={styles.error} role="alert">{error}</p>
          <Link className="btn btn-primary" href={welcome ? "/studio?welcome=1" : "/studio"}>Go to your studio</Link>
        </>
      ) : (
        <p className={styles.muted} role="status">Opening your website…</p>
      )}
    </main>
  );
}
