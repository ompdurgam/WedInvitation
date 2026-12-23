"use client";

import { useEffect, useRef, useState } from "react";
import { renderSiteHtml } from "../lib/siteHtml";
import type { SiteData } from "../lib/types";
import type { StepProps } from "./builder/fields";
import { CoupleStep, LookStep } from "./builder/steps/basics";
import { GalleryStep, GuestsStep, VenueStep } from "./builder/steps/details";
import { EventsStep, FamilyStep } from "./builder/steps/events";
import { ReviewStep } from "./builder/steps/review";
import { StoryStep } from "./builder/steps/story";
import { SitePreview } from "./SitePreview";
import styles from "./WebsiteBuilder.module.css";

export { Dots } from "./builder/steps/basics";

/** Builder steps, following the order guests read the site. */
const STEPS: { label: string; Step: (p: StepProps) => React.ReactNode }[] = [
  { label: "Look & hero", Step: LookStep },
  { label: "Welcome & couple", Step: CoupleStep },
  { label: "Love story", Step: StoryStep },
  { label: "Events", Step: EventsStep },
  { label: "Family", Step: FamilyStep },
  { label: "Gallery", Step: GalleryStep },
  { label: "Venue & dress", Step: VenueStep },
  { label: "RSVP & wishes", Step: GuestsStep },
];
const REVIEW = STEPS.length; // last tab

export function WebsiteBuilder({ data, onChange }: { data: SiteData; onChange: (d: SiteData) => void }) {
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  // Phones: the preview opens as a full-screen sheet instead of sitting beside the form.
  const [sheet, setSheet] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stepperRef = useRef<HTMLDivElement>(null);

  const set = (patch: Partial<SiteData>) => onChange({ ...data, ...patch });
  const go = (i: number) => {
    setStep(Math.max(0, Math.min(REVIEW, i)));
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

  // lock page scroll while the preview sheet is open
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [sheet]);

  const publish = () => {
    const html = renderSiteHtml(data, { baseUrl: window.location.origin });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `${data.p1}-${data.p2}-wedding.html`.toLowerCase().replace(/\s+/g, "-");
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const Current = step < REVIEW ? STEPS[step].Step : null;

  return (
    <div className={styles.builder} ref={rootRef} style={{ scrollMarginTop: 90 }}>
      <div>
        <div className={styles.stepper} role="tablist" aria-label="Steps" ref={stepperRef}>
          {[...STEPS.map((s) => s.label), "Review"].map((label, i) => (
            <button key={label} type="button" role="tab" aria-selected={i === step} className={`pill ${i === step ? "on" : ""}`} onClick={() => go(i)}>
              {i + 1}. {label}
            </button>
          ))}
        </div>

        <div className={styles.panel}>
          {Current ? <Current data={data} set={set} /> : <ReviewStep data={data} set={set} onPublish={publish} />}
        </div>

        <div className={styles.navBtns}>
          <button type="button" className="btn btn-ghost btn-sm" disabled={step === 0} onClick={() => go(step - 1)}>Back</button>
          <button type="button" className={`btn btn-ghost btn-sm ${styles.previewBtn}`} onClick={() => setSheet(true)}>Preview</button>
          {step < REVIEW && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => go(step + 1)}>
              Next<span className={styles.nextLabel}>: {step + 1 < REVIEW ? STEPS[step + 1].label : "Review"}</span>
            </button>
          )}
        </div>
      </div>

      <div className={`${styles.previewCol} ${sheet ? styles.sheet : ""}`} role={sheet ? "dialog" : undefined} aria-modal={sheet || undefined} aria-label="Website preview">
        <div className={styles.previewHead}>
          <span>Live preview</span>
          <button type="button" className={`btn btn-primary btn-sm ${styles.closePreview}`} onClick={() => setSheet(false)}>Done</button>
          <div className={styles.toggle}>
            {(["phone", "desktop"] as const).map((d) => (
              <button key={d} type="button" className={`pill ${device === d ? "on" : ""}`} onClick={() => setDevice(d)}>
                {d === "phone" ? "▯ Phone" : "▭ Desktop"}
              </button>
            ))}
          </div>
        </div>
        <div className={`${styles.device} ${styles[device]}`}>
          <SitePreview data={data} title="Live preview" />
        </div>
      </div>
    </div>
  );
}
