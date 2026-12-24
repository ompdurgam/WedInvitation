"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAutoScroll } from "@/components/motion";
import { DESIGNS, designSlug } from "../designs/registry";
import { FAITH_LABELS, OPENING_LABELS, type DesignSpec, type Faith } from "../designs/types";
import { InvitationRenderer } from "./InvitationRenderer";
import styles from "./DesignCatalog.module.css";

/** Live phone preview: mounts when it nears the viewport, then scrolls itself until the visitor takes over. */
function PhonePreview({ design, colorId }: { design: DesignSpec; colorId: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const color = design.colors.find((c) => c.id === colorId) ?? design.colors[0];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useAutoScroll(screenRef, visible, { speed: 42, startDelay: 1200 + (design.id.length % 5) * 350 });

  return (
    <div className={styles.phone} ref={ref}>
      <div className={styles.notch} aria-hidden />
      <div className={styles.screen} ref={screenRef} style={{ background: color.vars["--paper"] }}>
        {visible && (
          <div className={styles.zoom}>
            <InvitationRenderer design={design} color={color} embed />
          </div>
        )}
      </div>
    </div>
  );
}

function DesignCard({ design }: { design: DesignSpec }) {
  const [colorId, setColorId] = useState(design.colors[0].id);
  const slug = designSlug(design.id, colorId);

  return (
    <article className={styles.card} data-reveal>
      {design.isNew && <span className={styles.ribbon}>New</span>}
      <span className={styles.faith}>{FAITH_LABELS[design.faith]}</span>
      <h3>{design.name}</h3>
      <p className={styles.tagline}>{design.tagline}</p>
      <p className={styles.opening}>Opens with: {OPENING_LABELS[design.opening ?? "envelope"]}</p>
      <p className={styles.available}>Available colours:</p>
      <div className={styles.colors} role="radiogroup" aria-label={`${design.name} colours`}>
        {design.colors.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={c.id === colorId}
            className={c.id === colorId ? styles.on : ""}
            onClick={() => setColorId(c.id)}
          >
            <i style={{ background: c.swatch }} />
            {c.label}
          </button>
        ))}
      </div>
      <PhonePreview design={design} colorId={colorId} />
      <div className={styles.actions}>
        <Link className="btn btn-primary btn-sm" href={`/demo/${slug}`} target="_blank">Try demo</Link>
        <Link className="btn btn-ghost btn-sm" href={`/demo/${slug}?open`} target="_blank">See details</Link>
      </div>
    </article>
  );
}

const FAITH_ORDER: Faith[] = ["hindu", "muslim", "sikh", "christian", "jain", "buddhist", "parsi", "all"];
/** Faith designs first (Hindu leading), then the designs that suit any wedding. */
const ORDERED = [...DESIGNS].sort((a, b) => FAITH_ORDER.indexOf(a.faith) - FAITH_ORDER.indexOf(b.faith));

export function DesignCatalog() {
  const [faith, setFaith] = useState<Faith | "any">("any");
  const shown = ORDERED.filter((d) => faith === "any" || d.faith === faith);
  return (
    <>
      <div className={styles.filters} role="tablist" aria-label="Filter designs by tradition">
        {(["any", ...FAITH_ORDER] as const).map((f) => (
          <button key={f} type="button" role="tab" aria-selected={faith === f} className={faith === f ? styles.filterOn : ""} onClick={() => setFaith(f)}>
            {f === "any" ? "All designs" : FAITH_LABELS[f]}
            <small>{f === "any" ? DESIGNS.length : DESIGNS.filter((d) => d.faith === f).length}</small>
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        {shown.map((d) => <DesignCard key={d.id} design={d} />)}
      </div>
    </>
  );
}
