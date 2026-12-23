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

export type DesignSpec = {
  id: string;
  name: string;
  tagline: string;
  isNew?: boolean;
  fonts: FontVars;
  colors: ColorVariant[];
};
