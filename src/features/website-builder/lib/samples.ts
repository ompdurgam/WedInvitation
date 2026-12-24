import { defaultSiteData, samplePhoto } from "./defaults";
import { THEME_KEYS } from "./themes";
import type { SiteData, ThemeKey } from "./types";

const slugFor = (k: ThemeKey) => `sample-${k}`;

export const SAMPLE_SLUGS = THEME_KEYS.map(slugFor);

/** Public sample site. Add `?embed` to skip the opening invitation (used in phone mockups). */
export const sampleUrl = (k: ThemeKey, embed = false) => `/w/${slugFor(k)}${embed ? "?embed" : ""}`;

const COVERS: Record<ThemeKey, string> = {
  classic: samplePhoto("necklace-moment"),
  royal: samplePhoto("couple-path"),
  botanical: samplePhoto("garden-couple"),
  blush: samplePhoto("smiling-bride"),
  coastal: samplePhoto("rings-2"),
  lavender: samplePhoto("bouquet"),
};

/** Demo content for the public sample sites, with every section filled in. */
export function sampleSiteData(slug: string): SiteData | null {
  const theme = THEME_KEYS.find((k) => slugFor(k) === slug);
  if (!theme) return null;
  return {
    ...defaultSiteData(new Date("2026-10-14T00:00:00Z")),
    theme,
    cover: COVERS[theme],
    wa: "919999999999",
    upi: "ananya.kabir@upi",
  };
}
