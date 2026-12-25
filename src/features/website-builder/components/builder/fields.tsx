"use client";

import { type ReactNode, useId, useState } from "react";
import { photoToDataUrl } from "../../lib/image";
import type { SiteData } from "../../lib/types";
import styles from "../WebsiteBuilder.module.css";

/** Props every builder step receives. */
export type StepProps = { data: SiteData; set: (patch: Partial<SiteData>) => void };

type TextProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "date" | "time" | "datetime-local" | "tel" | "url" | "email";
  rows?: number;
  hint?: string;
};

/** Labelled input or textarea (pass `rows` for a textarea). */
export function Text({ label, value, onChange, placeholder, type = "text", rows, hint }: TextProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label className="field-label" htmlFor={id}>{label}</label>
      {rows ? (
        <textarea id={id} className="input" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className={styles.hint}>{hint}</p>}
    </div>
  );
}

function useUpload() {
  const [busy, setBusy] = useState(false);
  const read = async (files: FileList | null, limit: number) => {
    if (!files?.length) return [];
    setBusy(true);
    try {
      return await Promise.all(Array.from(files).slice(0, limit).map((f) => photoToDataUrl(f)));
    } finally {
      setBusy(false);
    }
  };
  return { busy, read };
}

/** One photo: upload, preview, remove. */
export function PhotoField({ label, value, onChange, round }: { label: string; value: string; onChange: (v: string) => void; round?: boolean }) {
  const id = useId();
  const { busy, read } = useUpload();
  return (
    <div className={styles.field}>
      <span className="field-label">{label}</span>
      <div className={styles.photoRow}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- user upload (data URL) preview
          <img src={value} alt="" className={`${styles.thumb} ${round ? styles.round : ""}`} />
        ) : (
          <span className={`${styles.thumb} ${styles.empty} ${round ? styles.round : ""}`}>No photo</span>
        )}
        <label htmlFor={id} className="btn btn-ghost btn-sm">{busy ? "Adding…" : value ? "Change" : "Upload"}</label>
        <input id={id} type="file" accept="image/*" className="sr-only" onChange={async (e) => { const [url] = await read(e.target.files, 1); if (url) onChange(url); e.target.value = ""; }} />
        {value && <button type="button" className={styles.textBtn} onClick={() => onChange("")}>Remove</button>}
      </div>
    </div>
  );
}

/** Several photos: grid of thumbnails with remove buttons, plus a multi-file upload. */
export function PhotoList({ label, value, onChange, max = 12 }: { label: string; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const id = useId();
  const { busy, read } = useUpload();
  return (
    <div className={styles.field}>
      <span className="field-label">{label} <small>({value.length}/{max})</small></span>
      <div className={styles.photoGrid}>
        {value.map((src, i) => (
          <div key={`${i}-${src.slice(-24)}`} className={styles.photoCell}>
            {/* eslint-disable-next-line @next/next/no-img-element -- user upload preview */}
            <img src={src} alt={`Photo ${i + 1}`} />
            <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        {value.length < max && (
          <label htmlFor={id} className={styles.addCell}>{busy ? "Adding…" : "+ Add photos"}</label>
        )}
      </div>
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={async (e) => { const urls = await read(e.target.files, max - value.length); onChange([...value, ...urls]); e.target.value = ""; }}
      />
    </div>
  );
}

/** Move an item up or down in a list. */
export const move = <T,>(list: T[], i: number, dir: -1 | 1) => {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

/** Small toolbar on a list card: move up/down and remove. */
export function ItemTools({ onUp, onDown, onRemove, label }: { onUp?: () => void; onDown?: () => void; onRemove: () => void; label: string }) {
  return (
    <div className={styles.tools}>
      {onUp && <button type="button" aria-label={`Move ${label} up`} onClick={onUp}>↑</button>}
      {onDown && <button type="button" aria-label={`Move ${label} down`} onClick={onDown}>↓</button>}
      <button type="button" aria-label={`Remove ${label}`} onClick={onRemove}>✕</button>
    </div>
  );
}

/** Flip one section in a page's `hidden` list; spread the result into OptionalSection. */
export function hiddenSwitch<K extends string>(hidden: readonly K[], set: (patch: { hidden: K[] }) => void) {
  return { hidden, onToggle: (k: K) => set({ hidden: hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k] }) };
}

/**
 * A section of the editor with a Show / Skip switch beside its title. Skipped, its fields fold away and guests
 * don't see it; what was filled in is kept, so switching it back on brings everything back.
 */
export function OptionalSection<K extends string>({ k, title, hidden, onToggle, first, children }: {
  k: K;
  title: string;
  hidden: readonly K[];
  onToggle: (k: K) => void;
  /** the first block of a step, so it sits flush at the top */
  first?: boolean;
  children: ReactNode;
}) {
  const off = hidden.includes(k);
  return (
    <section className={`${styles.optional} ${first ? "" : styles.optionalGap} ${off ? styles.optionalOff : ""}`}>
      <div className={styles.optionalHead}>
        <p className={styles.panelTitle}>{title}</p>
        <button type="button" role="switch" aria-checked={!off} aria-label={`Show ${title} on your page`} className={styles.switch} onClick={() => onToggle(k)}>
          <span className={styles.switchText} aria-hidden>{off ? "Skipped" : "Shown"}</span>
          <span className={styles.switchTrack} aria-hidden><span className={styles.switchKnob} /></span>
        </button>
      </div>
      {off ? (
        <p className={styles.skipNote}>Guests won&apos;t see this. Switch it on any time; anything you filled in is kept.</p>
      ) : (
        children
      )}
    </section>
  );
}

/** On/off pills for the optional sections of a page; a section is "on" unless it is in `hidden`. */
export function SectionToggles<K extends string>({ keys, labels, hidden, onToggle, className }: {
  keys: readonly K[];
  labels: Record<K, string>;
  hidden: readonly K[];
  onToggle: (k: K) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      {keys.map((k) => {
        const off = hidden.includes(k);
        return (
          <label key={k} className={`pill ${off ? "" : "on"}`}>
            <input type="checkbox" className="sr-only" checked={!off} onChange={() => onToggle(k)} />
            {off ? "○" : "●"} {labels[k]}
          </label>
        );
      })}
    </div>
  );
}
