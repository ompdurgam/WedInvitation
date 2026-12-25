import Link from "next/link";
import { createSite } from "../actions";
import { publicPath } from "../lib/slug";
import type { StudioSite } from "../queries";
import { VisitSummary } from "@/features/visits/components/VisitSummary";
import type { VisitStats } from "@/features/visits/server";
import { CopyLinkButton } from "./CopyLinkButton";
import styles from "./studio.module.css";

const KINDS = [
  { kind: "website" as const, title: "Wedding website", text: "Your story, events, venue, RSVP and guest wishes on one page.", path: "website" },
  { kind: "digital_invite" as const, title: "Digital invitation", text: "An animated invitation with RSVP, maps and a countdown.", path: "invitation" },
];

const updated = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Studio home: one block per product with the couple's projects and a create button. */
export function StudioHome({ sites, visits = {} }: { sites: StudioSite[]; visits?: Record<string, VisitStats> }) {
  return (
    <div className={styles.kinds}>
      {KINDS.map((k) => {
        const mine = sites.filter((s) => s.kind === k.kind);
        return (
          <section key={k.kind} className={styles.kind} aria-labelledby={`k-${k.kind}`}>
            <h2 id={`k-${k.kind}`}>{k.title}</h2>
            <p className={styles.muted}>{k.text}</p>
            {mine.length > 0 && (
              <ul className={styles.sites}>
                {mine.map((s) => (
                  <li key={s.id} className={styles.site}>
                    <div className={styles.siteTop}>
                      <b>{s.title}</b>
                      <span className={`${styles.badge} ${s.status === "published" ? styles.live : ""}`}>
                        {s.status === "published" ? "Live" : s.status === "expired" ? "Expired" : "Draft"}
                      </span>
                    </div>
                    <p className={styles.siteMeta}>
                      {s.status === "published" ? <span className={styles.mono}>{publicPath(s.kind, s.slug)}</span> : "Not published yet"}
                      <span> · Edited {updated(s.updatedAt)}</span>
                    </p>
                    {s.status !== "draft" && <VisitSummary stats={visits[s.id]} live={s.status === "published"} />}
                    <div className={styles.siteActions}>
                      <Link className="btn btn-primary btn-sm" href={`/studio/${k.path}/${s.id}`}>Edit</Link>
                      {s.status === "published" && (
                        <>
                          <a className="btn btn-ghost btn-sm" href={publicPath(s.kind, s.slug)} target="_blank" rel="noopener noreferrer">View ↗</a>
                          <CopyLinkButton path={publicPath(s.kind, s.slug)} title={s.title} />
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form action={createSite.bind(null, k.kind)}>
              <button type="submit" className={`btn ${mine.length ? "btn-ghost" : "btn-primary"} ${styles.create}`}>
                {mine.length ? `+ Another ${k.title.toLowerCase()}` : `Create your ${k.title.toLowerCase()}`}
              </button>
            </form>
          </section>
        );
      })}
    </div>
  );
}
