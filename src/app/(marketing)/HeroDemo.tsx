"use client";

// The home page hero's live invitation: colour dots under "Explore designs" switch the
// colour of the invitation playing in the phone. A context links the two, since they sit
// in different columns of the hero.
import { createContext, useContext, useState } from "react";
import { AutoScrollFrame } from "@/components/motion";
import styles from "./home.module.css";

export type HeroColour = { id: string; label: string; swatch: string; slug: string };

const Ctx = createContext<{ colours: HeroColour[]; pick: HeroColour; setPick: (c: HeroColour) => void } | null>(null);

const useHero = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("Hero demo parts must sit inside <HeroDemo>");
  return v;
};

/** Holds the chosen colour for the picker and the phone. Renders no markup of its own. */
export function HeroDemo({ colours, children }: { colours: HeroColour[]; children: React.ReactNode }) {
  const [pick, setPick] = useState(colours[0]);
  return <Ctx.Provider value={{ colours, pick, setPick }}>{children}</Ctx.Provider>;
}

/** The row of colour dots, as on the design pages. */
export function HeroColours({ design }: { design: string }) {
  const { colours, pick, setPick } = useHero();
  return (
    <>
      <p className={`${styles.siteDemoTitle} ${styles.inviteDemoTitle}`}>Your <em>invitation</em></p>
      <div className={styles.heroColours} role="radiogroup" aria-label={`${design} colours: changes the invitation in the phone`}>
        {colours.map((c) => (
          <label key={c.id} className={`${styles.heroColour} ${c.id === pick.id ? styles.heroColourOn : ""}`}>
            <input type="radio" name="hero-colour" className="sr-only" checked={c.id === pick.id} onChange={() => setPick(c)} />
            <i style={{ background: c.swatch }} aria-hidden />
            <span>{c.label}</span>
          </label>
        ))}
      </div>
    </>
  );
}

/** The phone mockup, playing the invitation in the chosen colour. */
export function HeroPhone({ design }: { design: string }) {
  const { pick } = useHero();
  return (
    <AutoScrollFrame
      src={`/demo/${pick.slug}?frame`}
      title={`A sample digital invitation, ${design} design in ${pick.label}`}
      caption="A real invitation · it scrolls itself, or scroll it"
    />
  );
}
