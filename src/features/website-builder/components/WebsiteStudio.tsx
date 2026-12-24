"use client";

import { useEffect, useRef, useState } from "react";
import { readDraft, saveDraft } from "../lib/draft";
import { sampleUrl } from "../lib/samples";
import { defaultSiteData } from "../lib/defaults";
import { THEME_KEYS, THEMES } from "../lib/themes";
import { upgradeMilestone, type SiteData, type ThemeKey } from "../lib/types";
import { SignInGate } from "./SignInGate";
import { Dots, WebsiteBuilder } from "./WebsiteBuilder";

/** Builder section plus the "Three looks" grid, sharing one piece of state. */
export function WebsiteStudio() {
  const [data, setData] = useState(() => defaultSiteData());
  const [saved, setSaved] = useState(true);
  const loaded = useRef(false);

  // pick up where they left off in this browser
  useEffect(() => {
    const d = readDraft();
    if (d && typeof d === "object") {
      const draft = { ...defaultSiteData(), ...(d as Partial<SiteData>) };
      // drafts saved before story moments took several photos
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the browser's saved draft once, after hydration
      setData({ ...draft, milestones: Array.isArray(draft.milestones) ? draft.milestones.map(upgradeMilestone) : [] });
    }
    loaded.current = true;
  }, []);

  // keep the draft so it can move to their studio after they sign in
  useEffect(() => {
    if (loaded.current) setSaved(saveDraft(data));
  }, [data]);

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
            <p className="lead">Start with the intro and couple details, then sign in to customise the rest.</p>
          </div>
          <WebsiteBuilder data={data} onChange={setData} lockAfter={2} locked={() => <SignInGate saved={saved} />} />
        </div>
      </section>

      <section id="looks" className="section alt">
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">{THEME_KEYS.length} looks</p>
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
