import type { ColorVariant, DesignSpec, FontVars } from "./types";

// ---------- helpers ----------
type P = {
  paper: string; page: string; accent: string; ink: string; muted?: string; line: string;
  env: string; envLine?: string; seal?: string; wash: [string, string, string];
};

const v = (id: string, label: string, swatch: string, p: P): ColorVariant => ({
  id,
  label,
  swatch,
  vars: {
    "--paper": p.paper, "--page": p.page, "--accent": p.accent, "--ink": p.ink, "--muted": p.muted ?? p.ink,
    "--line": p.line, "--env": p.env, "--env-line": p.envLine ?? p.line, "--seal": p.seal ?? "#c9b27a",
    "--wash1": p.wash[0], "--wash2": p.wash[1], "--wash3": p.wash[2],
  },
});

const F = {
  cormorant: "var(--font-serif), Georgia, serif",
  vibes: "var(--font-script), cursive",
  inter: "var(--font-sans), system-ui, sans-serif",
  montserrat: "var(--font-sans), sans-serif",
  playfair: "var(--font-playfair), Georgia, serif",
  dancing: "var(--font-dancing), cursive",
  josefin: "var(--font-josefin), sans-serif",
  typewriter: "var(--font-typewriter), monospace",
  parisienne: "var(--font-parisienne), cursive",
};

const fonts = (title: string, names: string, body: string, quote = names): FontVars => ({
  "--f-title": title, "--f-names": names, "--f-body": body, "--f-quote": quote,
});

// ---------- designs ----------
export const DESIGNS: DesignSpec[] = [
  {
    id: "aquarelle",
    name: "Aquarelle",
    tagline: "Soft watercolour washes and hand-lettered titles.",
    fonts: fonts(F.vibes, F.vibes, F.inter),
    colors: [
      v("pink", "Pink", "#cb717e", { paper: "#fffdfc", page: "#f6eef0", accent: "#cb717e", ink: "#78635c", line: "#d0a9b0", env: "#f2cbd1", wash: ["#f4c4cc", "#fbe3e2", "#e7b3bf"] }),
      v("emerald", "Emerald", "#3f8a86", { paper: "#fbfdfc", page: "#e9f1ef", accent: "#3f8a86", ink: "#4d5f5b", line: "#9cc5c0", env: "#cfe5e1", wash: ["#bfe0da", "#e3f2ef", "#a5d2cb"] }),
      v("blue", "Blue", "#5d8fd1", { paper: "#fbfcff", page: "#eaf0f8", accent: "#5d8fd1", ink: "#56606f", line: "#a9c1e4", env: "#d4e2f5", wash: ["#c6d9f3", "#e6eefa", "#adc7ec"] }),
      v("beige", "Beige", "#b89d84", { paper: "#fffdf9", page: "#f3eee7", accent: "#a88a6f", ink: "#6f6357", line: "#d6c6b5", env: "#eadfd2", wash: ["#e7d8c6", "#f5eee5", "#dbc8b2"] }),
    ],
  },
  {
    id: "lineart",
    name: "Line Art",
    tagline: "Fine ink drawings on crisp white paper.",
    fonts: fonts(F.cormorant, F.parisienne, F.cormorant),
    colors: [
      v("black", "Black", "#222222", { paper: "#ffffff", page: "#efefef", accent: "#222222", ink: "#333333", muted: "#6b6b6b", line: "#2a2a2a", env: "#f4f2ee", envLine: "#bdb8ae", wash: ["#efefef", "#f7f7f7", "#e5e5e5"] }),
      v("gold", "Gold", "#b0904a", { paper: "#fffefb", page: "#f3efe6", accent: "#a58232", ink: "#3d3527", muted: "#7a6f5c", line: "#b0904a", env: "#f6f0e2", envLine: "#d4c194", wash: ["#f3ead4", "#faf6ec", "#ece0c1"] }),
      v("green", "Green", "#4d6b4f", { paper: "#fefffd", page: "#eef2ec", accent: "#4d6b4f", ink: "#2f3a2f", muted: "#66725f", line: "#4d6b4f", env: "#eef2e9", envLine: "#b7c6b2", wash: ["#e4ece0", "#f3f7f1", "#d6e2d1"] }),
    ],
  },
  {
    id: "canvas",
    name: "Canvas",
    tagline: "Painted details on a linen texture.",
    isNew: true,
    fonts: fonts(F.dancing, F.dancing, F.cormorant),
    colors: [
      v("green", "Green", "#8fa47f", { paper: "#fbf9f3", page: "#ece8dc", accent: "#5f7a4f", ink: "#4a4a3a", line: "#c9cdb5", env: "#e8e3d2", wash: ["#c6d3b5", "#e6ebdc", "#a9bd96"] }),
      v("blue", "Blue", "#5f7fa3", { paper: "#f9fafb", page: "#e6e9ee", accent: "#4f6f95", ink: "#3c4552", line: "#bfcbd8", env: "#e1e6ec", wash: ["#bccbe0", "#e3e9f2", "#9fb4cf"] }),
      v("brown", "Brown", "#a1835f", { paper: "#fbf8f3", page: "#ece5da", accent: "#8a6a45", ink: "#4d4034", line: "#d6c5ad", env: "#eadfcd", wash: ["#dcc8ab", "#f1e9dc", "#c8ad88"] }),
    ],
  },
  {
    id: "winter",
    name: "Winter Festive",
    tagline: "Torn-paper blocks in deep festive colours.",
    fonts: fonts(F.dancing, F.dancing, F.cormorant),
    colors: [
      v("ruby", "Ruby", "#8e1b2c", { paper: "#fbf6ef", page: "#efe5da", accent: "#8e1b2c", ink: "#4a2c2a", line: "#d9b9a8", env: "#8e1b2c", envLine: "#6c1220", seal: "#d4b26a", wash: ["#8e1b2c", "#f4e8dc", "#2f5a3f"] }),
      v("pine", "Pine", "#1f5a43", { paper: "#f8f6ef", page: "#e5ebe4", accent: "#1f5a43", ink: "#2c3a33", line: "#b9cfc2", env: "#1f5a43", envLine: "#164333", seal: "#d4b26a", wash: ["#1f5a43", "#eef1e8", "#8e1b2c"] }),
    ],
  },
  {
    id: "classic",
    name: "Classic",
    tagline: "Timeless serif type with fine ornaments.",
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.playfair),
    colors: [
      v("rose", "Rose", "#b07a7f", { paper: "#fffcfb", page: "#f3eaea", accent: "#9c6168", ink: "#4b3a3b", line: "#dcbfc1", env: "#ead3d4", wash: ["#f0dcdd", "#faf2f2", "#e3c6c8"] }),
      v("beige", "Beige", "#b9a283", { paper: "#fffdf8", page: "#f2ede4", accent: "#8f7553", ink: "#463c30", line: "#dccdb6", env: "#ebe1d0", wash: ["#ece0cc", "#f8f3ea", "#dfcfb3"] }),
      v("mint", "Mint", "#7fb3a0", { paper: "#fcfffd", page: "#e9f2ee", accent: "#4f8a75", ink: "#34433d", line: "#b9d8cc", env: "#d6ebe2", wash: ["#d3eae0", "#eff7f3", "#bcddd0"] }),
    ],
  },
  {
    id: "coquette",
    name: "Coquette",
    tagline: "Ribbons, bows and sweet romantic details.",
    fonts: fonts(F.parisienne, F.parisienne, F.cormorant),
    colors: [
      v("pink", "Pink", "#e8a1b3", { paper: "#fffafb", page: "#fbeef1", accent: "#d97b93", ink: "#5b4248", line: "#f0c4cf", env: "#f8dbe2", wash: ["#f8d4dd", "#fdf0f3", "#f2bccb"] }),
      v("beige", "Beige", "#cdb49a", { paper: "#fffcf8", page: "#f4ede4", accent: "#b08e6c", ink: "#55473b", line: "#e2d1bd", env: "#efe3d4", wash: ["#efdfcb", "#faf4ec", "#e4cfb5"] }),
      v("navy", "Navy", "#2f3e6b", { paper: "#fbfcff", page: "#e9ecf4", accent: "#2f3e6b", ink: "#2f3550", line: "#b9c2dc", env: "#dfe4f1", wash: ["#cfd7ec", "#eff2f9", "#b4bfde"] }),
      v("olive", "Olive", "#7c7d4a", { paper: "#fdfdf8", page: "#eeeee2", accent: "#6b6c39", ink: "#43432e", line: "#cfcfae", env: "#e7e7d3", wash: ["#dcdcc0", "#f3f3e8", "#c8c8a3"] }),
    ],
  },
  {
    id: "elegant",
    name: "Elegant",
    tagline: "Art-deco lines with a glamorous gold finish.",
    fonts: fonts(F.playfair, F.playfair, F.josefin, F.cormorant),
    colors: [
      v("noir", "Noir", "#1b1b1b", { paper: "#16151a", page: "#0c0b0e", accent: "#d4b26a", ink: "#ece6da", muted: "#b9b1a3", line: "#d4b26a", env: "#1f1d24", envLine: "#d4b26a", seal: "#d4b26a", wash: ["#26232c", "#1d1b22", "#2e2a35"] }),
      v("beige", "Beige", "#d8c7ad", { paper: "#fbf7f0", page: "#efe7da", accent: "#a8843d", ink: "#3c3327", line: "#c8a86a", env: "#efe5d5", envLine: "#c8a86a", wash: ["#f1e7d6", "#faf5ec", "#e7d8bd"] }),
      v("terracotta", "Terracotta", "#c06a4a", { paper: "#fdf7f3", page: "#f1e2d9", accent: "#b0583a", ink: "#4a2f25", line: "#d9a68f", env: "#f0d8cb", envLine: "#d9a68f", wash: ["#f2d6c8", "#fbf0ea", "#e8bda7"] }),
    ],
  },
  {
    id: "marquee",
    name: "Marquee",
    tagline: "Cinema lights and red-carpet glamour.",
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.playfair),
    colors: [
      v("black", "Black", "#111111", { paper: "#121212", page: "#050505", accent: "#e5c372", ink: "#f2ede4", muted: "#bdb6a8", line: "#e5c372", env: "#1a1a1a", envLine: "#e5c372", seal: "#e5c372", wash: ["#2a2418", "#1a1a1a", "#3a2e17"] }),
      v("beige", "Beige", "#e2d3b8", { paper: "#fbf6ec", page: "#ede3d1", accent: "#9a7a33", ink: "#2f2a22", line: "#b9974c", env: "#efe3cc", envLine: "#b9974c", wash: ["#efe1c3", "#f8f2e5", "#e2cc9e"] }),
    ],
  },
  {
    id: "kraft",
    name: "Kraft",
    tagline: "Recycled paper, twine and typewriter notes.",
    fonts: fonts(F.dancing, F.dancing, F.typewriter, F.dancing),
    colors: [
      v("kraft", "Kraft", "#c9a77c", { paper: "#e9d7b9", page: "#d8c3a0", accent: "#6b4a2b", ink: "#3d2c1c", line: "#a98257", env: "#c9a77c", envLine: "#a98257", seal: "#8e1b2c", wash: ["#d9c19c", "#f3e7d2", "#bf9c6e"] }),
      v("brown", "Brown", "#8a6440", { paper: "#d9c2a0", page: "#b99a72", accent: "#4f3520", ink: "#33241a", line: "#8a6440", env: "#a5845d", envLine: "#7a5737", seal: "#2f5a3f", wash: ["#c7a983", "#e9dac2", "#a8875f"] }),
      v("yellow", "Yellow", "#e0b84f", { paper: "#f4e6c4", page: "#e6cf98", accent: "#7a5a12", ink: "#3d2f12", line: "#c9a24a", env: "#e9cf8a", envLine: "#c9a24a", seal: "#8e1b2c", wash: ["#efd99f", "#faf1db", "#e3c477"] }),
    ],
  },
  {
    id: "minimal",
    name: "Minimal",
    tagline: "Big type, lots of space, nothing extra.",
    fonts: fonts(F.josefin, F.playfair, F.josefin, F.playfair),
    colors: [
      v("black", "Black", "#111111", { paper: "#ffffff", page: "#f1f1f1", accent: "#111111", ink: "#1d1d1d", muted: "#6d6d6d", line: "#1d1d1d", env: "#f3f3f3", envLine: "#cfcfcf", seal: "#1d1d1d", wash: ["#f3f3f3", "#fafafa", "#e7e7e7"] }),
      v("garnet", "Garnet", "#7b1f2f", { paper: "#fffdfd", page: "#f3e9ea", accent: "#7b1f2f", ink: "#2b1d1f", muted: "#7a6466", line: "#7b1f2f", env: "#f4e6e7", envLine: "#d6b3b8", seal: "#7b1f2f", wash: ["#f2e0e2", "#fbf5f5", "#e7cdd1"] }),
      v("navy", "Navy", "#1f2d52", { paper: "#fdfdff", page: "#e9ecf3", accent: "#1f2d52", ink: "#1c2233", muted: "#646b80", line: "#1f2d52", env: "#e8ebf3", envLine: "#b8c0d6", seal: "#1f2d52", wash: ["#e1e6f1", "#f5f7fb", "#cfd6e8"] }),
    ],
  },
  {
    id: "vintage",
    name: "Vintage",
    tagline: "Lace borders, postage stamps and old-world charm.",
    fonts: fonts(F.parisienne, F.parisienne, F.cormorant, F.cormorant),
    colors: [
      v("mint", "Mint", "#9cc7b4", { paper: "#fbfaf4", page: "#e7eee8", accent: "#4f7f6b", ink: "#3f4a43", line: "#b6d3c5", env: "#dcebe3", seal: "#b9926a", wash: ["#d5e8de", "#f1f6f2", "#bcd9cb"] }),
      v("pastel", "Pastel", "#e7b8c4", { paper: "#fdf9f6", page: "#f3e8ea", accent: "#a8667a", ink: "#4d3d42", line: "#e4c3cc", env: "#f2dce2", seal: "#b9926a", wash: ["#f1d5dd", "#fbf1f4", "#e6bfca"] }),
      v("beige", "Beige", "#d4bf9e", { paper: "#fcf8ef", page: "#ece3d2", accent: "#8b6c43", ink: "#4a3f30", line: "#d8c6a6", env: "#ebdfc8", seal: "#8e1b2c", wash: ["#eadcc1", "#f8f2e6", "#dccaa6"] }),
    ],
  },
  {
    id: "waves",
    name: "Coastal Waves",
    tagline: "Flowing waves for a beach or destination wedding.",
    fonts: fonts(F.playfair, F.dancing, F.josefin, F.dancing),
    colors: [
      v("blue", "Blue", "#3e7fa8", { paper: "#fbfdfe", page: "#e5eff5", accent: "#2f6f96", ink: "#2e3f4a", line: "#a8cbe0", env: "#d5e7f1", wash: ["#b7d6e8", "#eaf4f9", "#8fbfdb"] }),
      v("terracotta", "Terracotta", "#c8734f", { paper: "#fffaf6", page: "#f5e6dc", accent: "#b25a36", ink: "#4a3328", line: "#e5b9a2", env: "#f3dccf", wash: ["#efc6b1", "#fcf1ea", "#e3a587"] }),
      v("white", "White", "#e9e4da", { paper: "#ffffff", page: "#efece6", accent: "#6e8a8f", ink: "#38403f", line: "#d3dcdc", env: "#f3f1ec", wash: ["#e3ebeb", "#f7f9f9", "#d2dfdf"] }),
    ],
  },
  {
    id: "wanderlust",
    name: "Wanderlust",
    tagline: "Boarding passes and stamps for travel lovers.",
    fonts: fonts(F.josefin, F.dancing, F.josefin, F.dancing),
    colors: [
      v("green", "Green", "#5f7d5a", { paper: "#fbfaf5", page: "#e9ece2", accent: "#4f6d4a", ink: "#2f382c", line: "#bccab5", env: "#e3e9da", seal: "#c9a24a", wash: ["#d5e0cc", "#f1f4ec", "#bccdae"] }),
      v("lightblue", "Light blue", "#7fb2d6", { paper: "#fbfdff", page: "#e6eff6", accent: "#3f7fae", ink: "#2c3a46", line: "#b5d0e4", env: "#dcebf5", seal: "#c9a24a", wash: ["#c9def0", "#eef5fb", "#a9cbe6"] }),
    ],
  },
  {
    id: "marigold",
    name: "Marigold",
    tagline: "Haldi yellow, marigold torans and festive colour.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.cormorant),
    colors: [
      v("yellow", "Haldi yellow", "#f2b705", { paper: "#fffbea", page: "#fbeeb8", accent: "#c2410c", ink: "#4a2a0a", muted: "#7a5a2a", line: "#f2b705", env: "#f9d65c", envLine: "#e0a800", seal: "#c2410c", wash: ["#ffe08a", "#fff6d6", "#f59f00"] }),
      v("orange", "Marigold", "#ea7a12", { paper: "#fff7ee", page: "#fbe1c6", accent: "#b5179e", ink: "#4a230a", muted: "#7a4a2a", line: "#ea7a12", env: "#f7b267", envLine: "#e07a10", seal: "#b5179e", wash: ["#ffc078", "#fff0e0", "#f76707"] }),
    ],
  },
  {
    id: "royal",
    name: "Royal Jaali",
    tagline: "Palace arches, jaali screens and rich jewel tones.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("maroon", "Maroon", "#6d1426", { paper: "#fff9f0", page: "#4a0d19", accent: "#8a1c2f", ink: "#3d1a16", muted: "#7a5a50", line: "#c9a24a", env: "#6d1426", envLine: "#c9a24a", seal: "#d4b26a", wash: ["#6d1426", "#fbefd9", "#c9a24a"] }),
      v("emerald", "Emerald", "#0f4d3a", { paper: "#fbfaf2", page: "#0b3a2c", accent: "#0f5a43", ink: "#1f3329", muted: "#5a6e62", line: "#c9a24a", env: "#0f4d3a", envLine: "#c9a24a", seal: "#d4b26a", wash: ["#0f4d3a", "#f1f3e6", "#c9a24a"] }),
    ],
  },
];

// ---------- lookup ----------
export const DEFAULT_DESIGN = DESIGNS[0];

export const designSlug = (designId: string, colorId?: string) => {
  const d = DESIGNS.find((x) => x.id === designId) ?? DEFAULT_DESIGN;
  return !colorId || colorId === d.colors[0].id ? d.id : `${d.id}-${colorId}`;
};

/** Every demo URL slug: "aquarelle", "aquarelle-emerald", … */
export const ALL_SLUGS = DESIGNS.flatMap((d) => d.colors.map((c) => designSlug(d.id, c.id)));

/** "aquarelle-emerald" → { design, color }. Returns null for unknown slugs. */
export function resolveSlug(slug: string): { design: DesignSpec; color: ColorVariant } | null {
  for (const d of DESIGNS) {
    if (slug === d.id) return { design: d, color: d.colors[0] };
    if (slug.startsWith(`${d.id}-`)) {
      const color = d.colors.find((c) => `${d.id}-${c.id}` === slug);
      if (color) return { design: d, color };
    }
  }
  return null;
}

/** Design + colour by id, falling back to the first design/colour for unknown ids. */
export function resolveDesign(designId: string, colorId?: string): { design: DesignSpec; color: ColorVariant } {
  const design = DESIGNS.find((d) => d.id === designId) ?? DEFAULT_DESIGN;
  return { design, color: design.colors.find((c) => c.id === colorId) ?? design.colors[0] };
}
