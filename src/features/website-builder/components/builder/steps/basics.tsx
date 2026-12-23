"use client";

import { THEME_KEYS, THEMES } from "../../../lib/themes";
import type { Partner } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { PhotoField, type StepProps, Text } from "../fields";

export function Dots({ colors }: { colors: readonly string[] }) {
  return (
    <span className={styles.dots} aria-hidden>
      {colors.map((c) => <i key={c} style={{ background: c }} />)}
    </span>
  );
}

/** Step 1: theme and the cover / invitation screen. */
export function LookStep({ data, set }: StepProps) {
  return (
    <>
      <p className={styles.panelTitle}>Pick a look</p>
      <div className={styles.themes}>
        {THEME_KEYS.map((k) => {
          const t = THEMES[k];
          return (
            <label key={k} className={`${styles.themeOpt} ${data.theme === k ? styles.themeOn : ""}`}>
              <input type="radio" name="theme" className="sr-only" checked={data.theme === k} onChange={() => set({ theme: k })} />
              <Dots colors={t.dots} />
              <b>{t.name}</b>
              <span>{t.desc}</span>
            </label>
          );
        })}
      </div>
      <p className={styles.panelTitle} style={{ marginTop: 28 }}>Hero &amp; invitation</p>
      <div className="row">
        <Text label="Partner one (first name)" value={data.p1} onChange={(p1) => set({ p1 })} />
        <Text label="Partner two (first name)" value={data.p2} onChange={(p2) => set({ p2 })} />
      </div>
      <div className="row">
        <Text label="Wedding day" type="date" value={data.date} onChange={(date) => set({ date })} />
        <Text label="City" value={data.city} onChange={(city) => set({ city })} />
      </div>
      <PhotoField label="Cover photo (behind your names)" value={data.cover} onChange={(cover) => set({ cover })} />
    </>
  );
}

/** Step 2: welcome message and meet the couple. */
export function CoupleStep({ data, set }: StepProps) {
  const partner = (key: "partner1" | "partner2", label: string) => {
    const p = data[key];
    const up = (patch: Partial<Partner>) => set({ [key]: { ...p, ...patch } });
    return (
      <div className={styles.item}>
        <p className={styles.itemTitle}>{label}</p>
        <div className="row">
          <Text label="Full name" value={p.name} onChange={(name) => up({ name })} />
          <Text label="Parents" value={p.parents} placeholder="Daughter of Mrs. & Mr. …" onChange={(parents) => up({ parents })} />
        </div>
        <Text label="A few lines about them" rows={2} value={p.bio} onChange={(bio) => up({ bio })} />
        <PhotoField label="Portrait" round value={p.photo} onChange={(photo) => up({ photo })} />
      </div>
    );
  };
  return (
    <>
      <p className={styles.panelTitle}>Welcome</p>
      <Text label="Blessing line" value={data.blessing} placeholder="With the blessings of our grandparents" onChange={(blessing) => set({ blessing })} />
      <Text label="Welcome message" rows={3} value={data.welcome} onChange={(welcome) => set({ welcome })} />
      <p className={styles.panelTitle} style={{ marginTop: 24 }}>Meet the couple</p>
      {partner("partner1", data.p1 || "Partner one")}
      {partner("partner2", data.p2 || "Partner two")}
    </>
  );
}
