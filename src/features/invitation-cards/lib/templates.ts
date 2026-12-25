import type { Motif } from "./card/motifs";
import type { Faith } from "./faiths";

/** Filter chips, faiths first, then styles. A template's `category` indexes this list. */
export const CATEGORIES = [
  "Hindu",
  "Muslim · Nikah",
  "Sikh · Anand Karaj",
  "Christian",
  "Jain",
  "Buddhist",
  "Parsi",
  "Palace & Heritage",
  "Garden & Floral",
  "Engagement & Ring",
  "Haldi & Festive",
  "Beach & Destination",
  "Soft & Minimal",
] as const;

/** [background top, background bottom, ink, accent] */
export type Palette = readonly [string, string, string, string];

/**
 * arch: cream arch panel · fullbleed: text straight on the colour, double gold border ·
 * split: picture band on top, paper below · medallion: names in a big round seal ·
 * minimal: plain paper, small motif · border: ornaments round the edges
 */
export type Layout = "arch" | "fullbleed" | "split" | "medallion" | "minimal" | "border";
export type NameStyle = "script" | "caps" | "italic";

export type CardTemplate = {
  id: string;
  name: string;
  category: number;
  faith: Faith;
  palette: Palette;
  layout: Layout;
  motif: Motif;
  names: NameStyle;
  /** Arch shape: 0 Mughal arch · 1 cut-corner panel · 2 cusped arch */
  frame: 0 | 1 | 2;
  /** Seed for the small random details. */
  variant: number;
};

type Row = [name: string, layout: Layout, motif: Motif, names: NameStyle, palette: Palette, frame?: 0 | 1 | 2];

const FAITH_ROWS: [Faith, Row[]][] = [
  ["hindu", [
    ["Crimson Rose", "arch", "kalash", "script", ["#7a1020", "#3d0710", "#fbe9c8", "#e0a43c"], 0],
    ["Marigold", "medallion", "mandala", "caps", ["#c2410c", "#7c2d12", "#fff4e0", "#ffd166"]],
    ["Wisteria", "fullbleed", "diya", "italic", ["#2b0a3d", "#12041c", "#fde8c8", "#f0b34a"]],
  ]],
  ["muslim", [
    ["Tulip", "arch", "lanterns", "script", ["#0f3d32", "#06201a", "#f1f7ec", "#d4b36a"], 2],
    ["Iris", "fullbleed", "crescent", "caps", ["#0b2a3c", "#04131d", "#eef6f4", "#d9b871"]],
    ["Myrtle", "border", "star8", "italic", ["#f3f7ef", "#dce9d6", "#1f4a3a", "#2f7d5f"]],
  ]],
  ["sikh", [
    ["Cornflower", "split", "ikonkar", "caps", ["#16307a", "#0b1a45", "#fff7e6", "#f59f00"]],
    ["Saffron", "medallion", "mandala", "script", ["#f08c00", "#c2410c", "#3a1a00", "#ffe8a3"]],
    ["Calendula", "minimal", "florals", "italic", ["#fff8ec", "#ffe9c7", "#4a2a06", "#e8730c"]],
  ]],
  ["christian", [
    ["Lily", "arch", "doves", "script", ["#eaf1f8", "#c9d9ea", "#1d3557", "#7a9cc6"], 1],
    ["Bluebell", "fullbleed", "rings", "caps", ["#14213d", "#0a1022", "#f4f1ea", "#d4b06a"]],
    ["Lily of the Valley", "border", "leaves", "italic", ["#f4f6ef", "#dfe6d3", "#33452b", "#8aa36b"]],
  ]],
  ["jain", [
    ["Water Lily", "medallion", "lotus", "script", ["#fffdf6", "#f6ead0", "#5a3a0a", "#e08a1e"]],
    ["Chrysanthemum", "split", "kalash", "caps", ["#b45309", "#78350f", "#fff7ea", "#fcd34d"]],
    ["Frangipani", "minimal", "lotus", "italic", ["#ffffff", "#f5efe4", "#3d2f1a", "#c58b2a"]],
  ]],
  ["buddhist", [
    ["Hibiscus", "medallion", "wheel", "caps", ["#7f1d1d", "#450a0a", "#fff1dc", "#f4a722"]],
    ["Jade Vine", "split", "leaves", "italic", ["#2f5d3a", "#173222", "#f6f1e3", "#d9b44a"]],
    ["Lotus", "arch", "lotus", "script", ["#fdf0f3", "#f6d5de", "#5a2238", "#d0668a"], 2],
  ]],
  ["parsi", [
    ["Peony", "border", "florals", "script", ["#fdf4f1", "#f4dcd6", "#5b2c2c", "#c97b84"]],
    ["Gardenia", "arch", "fireurn", "caps", ["#fffaf1", "#f3e6cc", "#3b2a14", "#b8862b"], 0],
    ["Hyacinth", "minimal", "fish", "italic", ["#f5f8fb", "#e2ebf3", "#24364a", "#5b86b3"]],
  ]],
];

const STYLE_ROWS: Row[][] = [
  [ // Palace & Heritage
    ["Amaryllis", "arch", "palace", "script", ["#5a1520", "#2e0a10", "#fbe9c8", "#d9b064"], 0],
    ["Delphinium", "fullbleed", "peacock", "caps", ["#0f2a4a", "#081628", "#f4e6c4", "#c9a45c"]],
    ["Orchid", "arch", "palace", "italic", ["#3b1d4a", "#1d0d26", "#f3e3ff", "#d6b56a"], 2],
    ["Tiger Lily", "medallion", "mandala", "caps", ["#6b2d10", "#3a1607", "#ffeacc", "#e2b15a"]],
    ["Moonflower", "fullbleed", "palace", "script", ["#12382f", "#081d18", "#ecf3e1", "#cfae64"]],
    ["Fuchsia", "border", "paisley", "italic", ["#4a0e2c", "#240617", "#fde4ee", "#e0b86e"]],
  ],
  [ // Garden & Floral
    ["Camellia", "arch", "florals", "script", ["#fdf3f2", "#f6d9d6", "#5a2d31", "#c46a72"], 1],
    ["Jasmine", "minimal", "leaves", "italic", ["#f4f7ef", "#dfe9d3", "#2f4128", "#7c9a5e"]],
    ["Primrose", "border", "florals", "caps", ["#fffaf0", "#f6e7c8", "#4d3a1e", "#c79a4b"]],
    ["Lavender", "split", "florals", "script", ["#9a77c2", "#6b4f94", "#3e2d52", "#e5d8f0"]],
    ["Forget-me-not", "medallion", "lotus", "italic", ["#eef6f6", "#d3e8e6", "#21403d", "#5c9a94"]],
    ["Poppy", "arch", "paisley", "caps", ["#fff5ea", "#fbe0c5", "#5a3417", "#d48a4b"], 2],
  ],
  [ // Engagement & Ring
    ["Snowdrop", "fullbleed", "rings", "caps", ["#1d1d24", "#0c0c10", "#f2f2f2", "#c9c9d6"]],
    ["Daisy", "minimal", "rings", "italic", ["#fbf7f2", "#efe4d6", "#3a2c25", "#b08d6d"]],
    ["Lilac", "medallion", "mandala", "script", ["#22162e", "#110a18", "#f8eefd", "#d4aef0"]],
    ["Dahlia", "arch", "rings", "script", ["#f8f2ee", "#ead9cf", "#3e2a24", "#b5785f"], 1],
    ["Clematis", "split", "leaves", "caps", ["#0d2b2b", "#061616", "#e9f7f5", "#8fd0c5"]],
    ["Sunflower", "fullbleed", "sun", "italic", ["#2a1a12", "#140c08", "#fff1e3", "#e6a96a"]],
  ],
  [ // Haldi & Festive
    ["Buttercup", "split", "kalash", "script", ["#ffd65a", "#f59f00", "#6b3a00", "#d9480f"]],
    ["Zinnia", "medallion", "mandala", "caps", ["#ffe7cc", "#ffb36b", "#5c2300", "#c2410c"]],
    ["Honeysuckle", "border", "paisley", "italic", ["#e9f2d0", "#c8dd9a", "#2d4a10", "#4c7a2a"]],
    ["Carnation", "arch", "florals", "caps", ["#fde2e4", "#f9a8b0", "#5a1020", "#e0592a"], 2],
    ["Daffodil", "minimal", "kalash", "script", ["#fff8e1", "#ffe082", "#4e3400", "#e08e0b"]],
    ["Bougainvillea", "fullbleed", "paisley", "caps", ["#5c1037", "#2e081c", "#fff0d9", "#ffb627"]],
  ],
  [ // Beach & Destination
    ["Morning Glory", "arch", "beach", "script", ["#e6f6fb", "#a9dcec", "#0f3a4a", "#1f7fa3"], 0],
    ["Anemone", "minimal", "shells", "italic", ["#fff6e8", "#f5d7a8", "#4a3216", "#d2884a"]],
    ["Bird of Paradise", "split", "beach", "caps", ["#a6d8c8", "#2a8f73", "#103a2f", "#e8f4f0"]],
    ["Begonia", "border", "shells", "script", ["#fdf1ea", "#f4c2a8", "#4d2216", "#e0704a"]],
    ["Agapanthus", "fullbleed", "sun", "caps", ["#1e2650", "#0e1430", "#eef0fb", "#7b8ae0"]],
    ["Protea", "medallion", "sun", "italic", ["#f6f3ea", "#ddd2b4", "#3b3220", "#c08a3e"]],
  ],
  [ // Soft & Minimal: pale paper, quiet ink, a whisper of colour
    ["Magnolia", "minimal", "leaves", "italic", ["#fbf8f3", "#f1ebe1", "#4a3f35", "#b9a58c"]],
    ["Sweet Pea", "arch", "florals", "script", ["#fcf6f6", "#f3e4e4", "#5b3a40", "#c98f99"], 1],
    ["Baby's Breath", "border", "leaves", "caps", ["#f8f9f6", "#eceee8", "#3f4740", "#93a28d"]],
    ["Cherry Blossom", "arch", "florals", "italic", ["#fdf7f9", "#f6e6ec", "#5a3346", "#d08fa8"], 0],
    ["Edelweiss", "minimal", "rings", "caps", ["#f7f8fa", "#e9edf2", "#2f3a48", "#8798ad"]],
    ["Freesia", "split", "lotus", "italic", ["#fffaf2", "#f7ecd9", "#4d3b23", "#c9a463"]],
    ["Ranunculus", "arch", "paisley", "italic", ["#fbf5f0", "#f1e3d6", "#5a4030", "#c08a64"], 2],
    ["Hydrangea", "border", "florals", "script", ["#f6f6fb", "#e7e7f3", "#3d3b5a", "#9592c7"]],
  ],
];

const make = (row: Row, category: number, faith: Faith, variant: number): CardTemplate => {
  const [name, layout, motif, names, palette, frame = 0] = row;
  return { id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name, category, faith, layout, motif, names, palette, frame, variant };
};

export const TEMPLATES: CardTemplate[] = [
  ...FAITH_ROWS.flatMap(([faith, rows], category) => rows.map((r, i) => make(r, category, faith, category * 7 + i))),
  ...STYLE_ROWS.flatMap((rows, s) => rows.map((r, i) => make(r, FAITH_ROWS.length + s, "general", 60 + s * 7 + i))),
];
