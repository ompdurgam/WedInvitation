"use client";

import { formatDate } from "../../../lib/siteHtml";
import { THEMES } from "../../../lib/themes";
import { SECTION_LABELS, SECTION_ORDER, type SectionKey } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { SectionToggles, type StepProps } from "../fields";

/** Last step: summary, section switches and publish. */
type PublishProps = { onPublish: () => void; publishLabel?: string; publishNote?: string | null };

export function ReviewStep({ data, set, onPublish, publishLabel, publishNote }: StepProps & PublishProps) {
  const toggle = (k: SectionKey) =>
    set({ hidden: data.hidden.includes(k) ? data.hidden.filter((x) => x !== k) : [...data.hidden, k] });

  return (
    <>
      <p className={styles.panelTitle}>Review</p>
      <dl className={styles.summary}>
        <dt>Look</dt><dd>{THEMES[data.theme].name}</dd>
        <dt>Couple</dt><dd>{data.p1} &amp; {data.p2}</dd>
        <dt>Wedding day</dt><dd>{formatDate(data.date)}</dd>
        <dt>Events</dt><dd>{data.events.map((e) => e.name).filter(Boolean).join(", ") || "None"}</dd>
        <dt>Photos</dt><dd>{data.gallery.length + data.preweddingPhotos.length} added</dd>
        <dt>RSVP</dt><dd>{data.wa ? `WhatsApp ${data.wa}` : data.form ? "Google Form" : "Not set"}</dd>
      </dl>

      <p className={styles.panelTitle} style={{ marginTop: 24 }}>Sections on your site</p>
      <p className={styles.hint}>Switch off anything you don&apos;t want. Empty sections are hidden automatically.</p>
      <SectionToggles className={styles.sectionToggles} keys={SECTION_ORDER} labels={SECTION_LABELS} hidden={data.hidden} onToggle={toggle} />

      <button type="button" className="btn btn-primary" style={{ marginTop: 24, width: "100%" }} onClick={onPublish}>
        {publishLabel ?? "Publish →"}
      </button>
      {publishNote !== null && (
        <p className="small center">{publishNote ?? "Demo mode: payment isn't connected, so this downloads your site as an HTML file."}</p>
      )}
    </>
  );
}
