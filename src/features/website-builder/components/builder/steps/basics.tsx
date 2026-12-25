"use client";

import { firstRoleOf, PARENTS_HINT, ROLE_LABEL, roleAt } from "../../../lib/roles";
import { THEME_KEYS, THEMES } from "../../../lib/themes";
import type { Partner, SiteData } from "../../../lib/types";
import { CoupleNames } from "../CoupleNames";
import styles from "../../WebsiteBuilder.module.css";
import { hiddenSwitch, OptionalSection, PhotoField, type StepProps, Text } from "../fields";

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
            <label key={k} className={`${styles.themeOpt} ${data.theme === k ? styles.themeOn : ""}`} title={t.desc}>
              <input type="radio" name="theme" className="sr-only" checked={data.theme === k} onChange={() => set({ theme: k })} />
              <Dots colors={t.dots} />
              <b>{t.name}</b>
            </label>
          );
        })}
      </div>
      <p className={styles.panelTitle} style={{ marginTop: 28 }}>Hero &amp; invitation</p>
      <CoupleNames
        first={firstRoleOf(data)}
        one={data.p1}
        two={data.p2}
        onNames={(p1, p2) => set({ p1, p2 })}
        onSwap={() => set(swapCouple(data))}
      />
      <div className="row">
        <Text label="Wedding day" type="date" value={data.date} onChange={(date) => set({ date })} />
        <Text label="City" value={data.city} onChange={(city) => set({ city })} />
      </div>
      <PhotoField label="Cover photo (behind your names)" value={data.cover} onChange={(cover) => set({ cover })} />
    </>
  );
}

/** Both names and everything tied to each side change places, so each detail stays with its person. */
function swapCouple(d: SiteData): Partial<SiteData> {
  return {
    firstRole: roleAt(firstRoleOf(d), 2),
    p1: d.p2,
    p2: d.p1,
    partner1: d.partner2,
    partner2: d.partner1,
    family: d.family.map((f) => ({ ...f, side: f.side === "p1" ? "p2" : "p1" })),
  };
}

/** Step 2: welcome message and meet the couple. */
export function CoupleStep({ data, set }: StepProps) {
  const sw = hiddenSwitch(data.hidden, set);
  const first = firstRoleOf(data);
  const partner = (key: "partner1" | "partner2", slot: 1 | 2) => {
    const p = data[key];
    const role = roleAt(first, slot);
    const who = ROLE_LABEL[role];
    const name = slot === 1 ? data.p1 : data.p2;
    const up = (patch: Partial<Partner>) => set({ [key]: { ...p, ...patch } });
    return (
      <div className={styles.item}>
        <p className={styles.itemTitle}>{who}{name ? ` · ${name}` : ""}</p>
        <div className="row">
          <Text label={`${who}'s full name`} value={p.name} onChange={(name) => up({ name })} />
          <Text label={`${who}'s parents`} value={p.parents} placeholder={PARENTS_HINT[role]} onChange={(parents) => up({ parents })} />
        </div>
        <Text label={`A few lines about the ${role}`} rows={2} value={p.bio} onChange={(bio) => up({ bio })} />
        <PhotoField label={`${who}'s photo`} round value={p.photo} onChange={(photo) => up({ photo })} />
      </div>
    );
  };
  return (
    <>
      <OptionalSection k="welcome" title="Welcome" first {...sw}>
        <Text label="Blessing line" value={data.blessing} placeholder="With the blessings of our grandparents" onChange={(blessing) => set({ blessing })} />
        <Text label="Welcome message" rows={3} value={data.welcome} onChange={(welcome) => set({ welcome })} />
      </OptionalSection>
      <OptionalSection k="couple" title="Meet the couple" {...sw}>
        {partner("partner1", 1)}
        {partner("partner2", 2)}
      </OptionalSection>
    </>
  );
}
