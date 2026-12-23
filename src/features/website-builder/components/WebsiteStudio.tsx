"use client";

import { useState } from "react";
import { sampleUrl } from "../lib/samples";
import { defaultSiteData } from "../lib/defaults";
import { THEME_KEYS, THEMES } from "../lib/themes";
import type { ThemeKey } from "../lib/types";
import { Dots, WebsiteBuilder } from "./WebsiteBuilder";

/** Builder section plus the "Three looks" grid, sharing one piece of state. */
export function WebsiteStudio() {
  const [data, setData] = useState(() => defaultSiteData());

  const chooseLook = (theme: ThemeKey) => {
    setData((d) => ({ ...d, theme }));
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section id="studio" className="section" style={{ scrollMarginTop: 96 }}>
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Build yours</p>
            <h2>Design it here. <em>Pay only to publish.</em></h2>
            <p className="lead">Fill in each step and watch the preview update.</p>
          </div>
          <WebsiteBuilder data={data} onChange={setData} />
        </div>
      </section>

      <section id="looks" className="section alt">
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Three looks</p>
            <h2>Pick the mood of your wedding</h2>
          </div>
          <div className="grid-3">
            {THEME_KEYS.map((k) => {
              const t = THEMES[k];
              return (
                <div className="card card-lift" key={k}>
                  <Dots colors={t.dots} />
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                  <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: "1.25rem" }}>
                    <a className="link-cta" href={sampleUrl(k)} target="_blank" rel="noopener">See the sample site →</a>
                    <button type="button" className="link-cta" onClick={() => chooseLook(k)}>Use this look</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
