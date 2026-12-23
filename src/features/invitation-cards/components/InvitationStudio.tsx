"use client";

import { useEffect, useRef, useState } from "react";
import { priceLabel, siteConfig } from "@/config/site";
import { defaultCardDetails, type CardDetails } from "../lib/drawCard";
import { LANGUAGE_CODES, LANGUAGES, type LanguageCode } from "../lib/languages";
import { CATEGORIES, TEMPLATES, type CardTemplate } from "../lib/templates";
import { CardCanvas } from "./CardCanvas";
import styles from "./InvitationStudio.module.css";

type TextKey = Exclude<keyof CardDetails, "lang">;

const FIELDS: { key: TextKey; label: string; type?: string; placeholder?: string; half?: boolean }[] = [
  { key: "bride", label: "Bride", half: true },
  { key: "groom", label: "Groom", half: true },
  { key: "family", label: "Parents' line", placeholder: "Daughter of … · Son of …" },
  { key: "date", label: "Date", type: "date", half: true },
  { key: "time", label: "Muhurat time", type: "time", half: true },
  { key: "venue", label: "Venue" },
  { key: "city", label: "City", half: true },
  { key: "rsvp", label: "RSVP / contact", placeholder: "+91 …", half: true },
];

/** `initialLang` opens the card maker in that language (used by the /cards/<language> pages). */
export function InvitationStudio({ initialLang }: { initialLang?: LanguageCode } = {}) {
  const [details, setDetails] = useState<CardDetails>(() => ({ ...defaultCardDetails(), ...(initialLang ? { lang: initialLang } : {}) }));
  const [filter, setFilter] = useState(-1);
  const [editing, setEditing] = useState<CardTemplate | null>(null);

  const shown = TEMPLATES.filter((t) => filter < 0 || t.category === filter);

  return (
    <section id="designs" className="section" style={{ paddingTop: "1.5rem", scrollMarginTop: 90 }}>
      <div className="wrap">
        <div className={styles.galleryHead}>
          <div className={styles.galleryTitle}>
            <h2>Choose a design</h2>
            <span>{shown.length} designs</span>
          </div>
          <div className={styles.filters} role="tablist" aria-label="Filter designs">
            {[-1, ...CATEGORIES.map((_, i) => i)].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={filter === c}
                className={filter === c ? styles.on : ""}
                onClick={() => setFilter(c)}
              >
                {c < 0 ? "All" : CATEGORIES[c]}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.quick} aria-label="Your details">
          <p>See every design with <b>your</b> names</p>
          <div className={styles.quickFields}>
            <input className="input" aria-label="Bride's name" placeholder="Bride" value={details.bride} onChange={(e) => setDetails({ ...details, bride: e.target.value })} />
            <span aria-hidden>&amp;</span>
            <input className="input" aria-label="Groom's name" placeholder="Groom" value={details.groom} onChange={(e) => setDetails({ ...details, groom: e.target.value })} />
            <input className="input" type="date" aria-label="Wedding date" value={details.date} onChange={(e) => setDetails({ ...details, date: e.target.value })} />
          </div>
        </div>

        <div className={styles.gallery}>
          {shown.map((t) => (
            <button key={t.id} type="button" className={styles.tpl} data-reveal onClick={() => setEditing(t)} aria-label={`Customise ${t.name}`}>
              <div className={styles.thumb}>
                <CardCanvas template={t} details={details} lazy />
              </div>
              <span className={styles.tplInfo}>
                <span>
                  <b>{t.name}</b>
                  <small>{CATEGORIES[t.category]}</small>
                </span>
                <span className={styles.price}>{priceLabel(siteConfig.prices.card)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {editing && (
        <CardEditor template={editing} details={details} onChange={setDetails} onClose={() => setEditing(null)} />
      )}
    </section>
  );
}

function CardEditor({ template, details, onChange, onClose }: {
  template: CardTemplate;
  details: CardDetails;
  onChange: (d: CardDetails) => void;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const fileName = `${details.bride}-${details.groom}-invitation`.toLowerCase().replace(/\s+/g, "-");

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.download = `${fileName}.png`;
    a.href = canvasRef.current.toDataURL("image/png");
    a.click();
  };

  const printPdf = () => {
    if (!canvasRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    const img = w.document.createElement("img");
    img.src = canvasRef.current.toDataURL("image/png");
    img.onload = () => setTimeout(() => w.print(), 200);
    const style = w.document.createElement("style");
    style.textContent = "@page{size:5.625in 10in;margin:0}body{margin:0}img{width:100%;height:100vh;object-fit:contain}";
    w.document.title = fileName;
    w.document.head.append(style);
    w.document.body.append(img);
  };

  return (
    <div className={styles.modal} role="dialog" aria-modal="true" aria-label={`Customise ${template.name}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.editor}>
        <div className={styles.form}>
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>✕</button>
          <p className="eyebrow">{CATEGORIES[template.category]}</p>
          <h2>{template.name}</h2>
          <div className={styles.priceRow}><strong>{priceLabel(siteConfig.prices.card)}</strong><span className="tag">PNG + PDF download</span></div>

          <label className="field-label" htmlFor="lang">Language</label>
          <select id="lang" className="input" value={details.lang} onChange={(e) => onChange({ ...details, lang: e.target.value as LanguageCode })}>
            {LANGUAGE_CODES.map((c) => <option key={c} value={c}>{LANGUAGES[c].label}</option>)}
          </select>

          <div className={styles.fields}>
            {FIELDS.map((f) => (
              <div key={f.key} className={f.half ? "" : styles.full}>
                <label className="field-label" htmlFor={`f-${f.key}`}>{f.label}</label>
                <input
                  id={`f-${f.key}`}
                  className="input"
                  type={f.type ?? "text"}
                  placeholder={f.placeholder}
                  value={details[f.key]}
                  onChange={(e) => onChange({ ...details, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.pv}>
          <CardCanvas ref={canvasRef} template={template} details={details} />
          <button type="button" className="btn btn-primary" onClick={downloadPng}>Download PNG</button>
          <button type="button" className="btn btn-ghost" onClick={printPdf}>Printable PDF</button>
        </div>
      </div>
    </div>
  );
}
