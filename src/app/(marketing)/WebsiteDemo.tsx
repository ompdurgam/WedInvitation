"use client";

// A second phone in the home page hero: a real sample wedding website, with dots to switch its theme.
import { useState } from "react";
import { AutoScrollFrame } from "@/components/motion";
import styles from "./home.module.css";

export type DemoTheme = { key: string; name: string; dots: readonly string[]; src: string };

export function WebsiteDemo({ themes }: { themes: DemoTheme[] }) {
  const [pick, setPick] = useState(themes[0]);
  return (
    <div className={styles.siteDemo}>
      <p className={styles.siteDemoTitle}>And your <em>wedding website</em></p>
      <div className={styles.heroColours} role="radiogroup" aria-label="Website themes: changes the website in the phone">
        {themes.map((t) => (
          <label key={t.key} className={`${styles.heroColour} ${t.key === pick.key ? styles.heroColourOn : ""}`}>
            <input type="radio" name="hero-site-theme" className="sr-only" checked={t.key === pick.key} onChange={() => setPick(t)} />
            {/* the theme's three colours in one dot */}
            <i style={{ background: `linear-gradient(135deg, ${t.dots[0]} 0 34%, ${t.dots[1]} 34% 66%, ${t.dots[2]} 66%)` }} aria-hidden />
            <span>{t.name}</span>
          </label>
        ))}
      </div>
      <AutoScrollFrame
        src={pick.src}
        title={`A sample wedding website, ${pick.name} theme`}
        caption="A real wedding website · scroll it too"
      />
    </div>
  );
}
