"use client";

import { useState } from "react";
import { siteConfig } from "@/config/site";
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
            <p className="lead">Nine short steps, in the order your guests will read it: invitation, your story, events, family, photos, venue and RSVP. Everything you type appears in the live preview. Publishing is ₹{siteConfig.prices.website}.</p>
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
