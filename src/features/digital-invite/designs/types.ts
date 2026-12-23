/** CSS custom properties a colour variant sets on the invitation root. */
export type PaletteVars = {
  "--paper": string; // column background
  "--page": string; // area around the column (desktop)
  "--accent": string; // headings, icons, highlights
  "--ink": string; // body text
  "--muted": string; // secondary text
  "--line": string; // borders, hairlines
  "--env": string; // envelope colour
  "--env-line": string; // envelope fold lines
  "--seal": string; // wax-seal colour
  "--wash1": string; // decorative tints
  "--wash2": string;
  "--wash3": string;
};

export type ColorVariant = {
  id: string;
  label: string;
  /** colour of the dot in the picker */
  swatch: string;
  vars: PaletteVars;
};

export type FontVars = {
  "--f-title": string; // section titles
  "--f-names": string; // couple names
  "--f-body": string; // paragraphs
  "--f-quote": string; // quotes
};

/** Which weddings a design is made for; "all" suits any wedding. */
export type Faith = "all" | "hindu" | "muslim" | "sikh" | "christian" | "jain" | "buddhist" | "parsi";

export const FAITH_LABELS: Record<Faith, string> = {
  all: "For every wedding",
  hindu: "Hindu",
  muslim: "Muslim · Nikah",
  sikh: "Sikh · Anand Karaj",
  christian: "Christian",
  jain: "Jain",
  buddhist: "Buddhist",
  parsi: "Parsi",
};

export type DesignSpec = {
  /** Stable id used in links and saved invitations. Never rename it; change `name` instead. */
  id: string;
  name: string;
  tagline: string;
  faith: Faith;
  /** Sacred opening line shown above the announcement, in its own script. */
  blessing?: string;
  /** Replaces "We are getting married!" */
  announce?: string;
  isNew?: boolean;
  fonts: FontVars;
  colors: ColorVariant[];
};
