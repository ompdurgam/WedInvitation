"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WebsiteBuilder.module.css";

export type EditorStep = { label: string; render: () => React.ReactNode };
type Device = "phone" | "desktop";

type Props = {
  steps: EditorStep[];
  /** the live preview; receives the device the user picked */
  preview: (device: Device) => React.ReactNode;
  /** offer a desktop preview as well as the phone */
  devices?: Device[];
  previewLabel?: string;
  /** steps from this index on need an account: they show `locked` instead of the form */
  lockedFrom?: number;
  locked?: () => React.ReactNode;
};

/**
 * Step-by-step form beside a live preview. Phones: steps scroll sideways, Back/Preview/Next stick
 * to the bottom, and the preview opens as a full-screen sheet. Shared by every editor.
 */
/** Dispatch on window to bring the live preview into view (opens the full-screen sheet on phones). */
export const SHOW_PREVIEW_EVENT = "builder:show-preview";

export function StepEditor({ steps, preview, devices = ["phone", "desktop"], previewLabel = "Live preview", lockedFrom, locked }: Props) {
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<Device>("phone");
  const [sheet, setSheet] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stepperRef = useRef<HTMLDivElement>(null);
  const last = steps.length - 1;
  const isLocked = (i: number) => lockedFrom !== undefined && !!locked && i >= lockedFrom;

  const go = (i: number) => {
    setStep(Math.max(0, Math.min(last, i)));
    // on a phone the form is long: bring the new step's top back into view
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // keep the active step pill centred in the sideways-scrolling step bar (scrolls the bar only, never the page)
  useEffect(() => {
    const bar = stepperRef.current;
    const pill = bar?.children[step] as HTMLElement | undefined;
    if (!bar || !pill || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2, behavior: "smooth" });
  }, [step]);

  // a step can ask to show the preview (e.g. "Watch it" for the opening): on phones that opens the sheet
  useEffect(() => {
    const show = () => { if (window.matchMedia("(max-width: 1023px)").matches) setSheet(true); };
    window.addEventListener(SHOW_PREVIEW_EVENT, show);
    return () => window.removeEventListener(SHOW_PREVIEW_EVENT, show);
  }, []);

  // lock page scroll while the preview sheet is open
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [sheet]);

  return (
    <div className={styles.builder} ref={rootRef} style={{ scrollMarginTop: 90 }}>
      <div>
        <div className={styles.stepper} role="tablist" aria-label="Steps" ref={stepperRef}>
          {steps.map((s, i) => (
            <button key={s.label} type="button" role="tab" aria-selected={i === step} className={`pill ${i === step ? "on" : ""}`} onClick={() => go(i)}>
              {isLocked(i) && <LockIcon />}{i + 1}. {s.label}
            </button>
          ))}
        </div>

        <div className={styles.panel}>{isLocked(step) ? locked!() : steps[step].render()}</div>

        <div className={styles.navBtns}>
          <button type="button" className="btn btn-ghost btn-sm" disabled={step === 0} onClick={() => go(step - 1)}>Back</button>
          <button type="button" className={`btn btn-ghost btn-sm ${styles.previewBtn}`} onClick={() => setSheet(true)}>Preview</button>
          {step < last && !isLocked(step) && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => go(step + 1)}>
              <span>Next<span className={styles.nextLabel}>: {steps[step + 1].label}</span></span>
            </button>
          )}
        </div>
      </div>

      <div className={`${styles.previewCol} ${sheet ? styles.sheet : ""}`} role={sheet ? "dialog" : undefined} aria-modal={sheet || undefined} aria-label={previewLabel}>
        <div className={styles.previewHead}>
          <span>{previewLabel}</span>
          <button type="button" className={`btn btn-primary btn-sm ${styles.closePreview}`} onClick={() => setSheet(false)}>Done</button>
          {devices.length > 1 && (
            <div className={styles.toggle}>
              {devices.map((d) => (
                <button key={d} type="button" className={`pill ${device === d ? "on" : ""}`} onClick={() => setDevice(d)}>
                  {d === "phone" ? "▯ Phone" : "▭ Desktop"}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={`${styles.device} ${styles[device]}`}>{preview(device)}</div>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-label="Needs sign-in" style={{ marginRight: 5, verticalAlign: "-1px" }}>
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Builder form styles (field, item, hint, panelTitle…), for editors built on StepEditor. */
export { default as editorStyles } from "./WebsiteBuilder.module.css";
