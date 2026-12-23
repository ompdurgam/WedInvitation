export const CATEGORIES = [
  "Palace & Heritage",
  "Garden & Floral",
  "Engagement & Ring",
  "Haldi & Festive",
  "Beach & Destination",
] as const;

/** [background top, background bottom, ink, accent] */
export type Palette = readonly [string, string, string, string];

export type CardTemplate = {
  id: string;
  name: string;
  category: number;
  palette: Palette;
  variant: number;
};

const PALETTES: Palette[][] = [
  [["#5a1520", "#2e0a10", "#fbe9c8", "#d9b064"], ["#0f2a4a", "#081628", "#f4e6c4", "#c9a45c"], ["#3b1d4a", "#1d0d26", "#f3e3ff", "#d6b56a"], ["#6b2d10", "#3a1607", "#ffeacc", "#e2b15a"], ["#12382f", "#081d18", "#ecf3e1", "#cfae64"], ["#4a0e2c", "#240617", "#fde4ee", "#e0b86e"]],
  [["#fdf3f2", "#f6d9d6", "#5a2d31", "#c46a72"], ["#f4f7ef", "#dfe9d3", "#2f4128", "#7c9a5e"], ["#fffaf0", "#f6e7c8", "#4d3a1e", "#c79a4b"], ["#f5f0fa", "#e5d8f0", "#3e2d52", "#9a77c2"], ["#eef6f6", "#d3e8e6", "#21403d", "#5c9a94"], ["#fff5ea", "#fbe0c5", "#5a3417", "#d48a4b"]],
  [["#1d1d24", "#0c0c10", "#f2f2f2", "#c9c9d6"], ["#fbf7f2", "#efe4d6", "#3a2c25", "#b08d6d"], ["#22162e", "#110a18", "#f8eefd", "#d4aef0"], ["#f8f2ee", "#ead9cf", "#3e2a24", "#b5785f"], ["#0d2b2b", "#061616", "#e9f7f5", "#8fd0c5"], ["#2a1a12", "#140c08", "#fff1e3", "#e6a96a"]],
  [["#fff3c4", "#ffd65a", "#6b3a00", "#d9480f"], ["#ffe7cc", "#ffb36b", "#5c2300", "#c2410c"], ["#fff8e1", "#ffe082", "#4e3400", "#2e7d32"], ["#fde2e4", "#f9a8b0", "#5a1020", "#e0592a"], ["#e9f7d9", "#b9e48f", "#2d4a10", "#e08e0b"], ["#fff0d9", "#ffc46b", "#5a2a00", "#b5179e"]],
  [["#e6f6fb", "#a9dcec", "#0f3a4a", "#1f7fa3"], ["#fff6e8", "#f5d7a8", "#4a3216", "#d2884a"], ["#e8f4f0", "#a6d8c8", "#103a2f", "#2a8f73"], ["#fdf1ea", "#f4c2a8", "#4d2216", "#e0704a"], ["#eef0fb", "#bec6ef", "#1e2650", "#4a5ac7"], ["#f6f3ea", "#ddd2b4", "#3b3220", "#8b7a45"]],
];

const NAMES = [
  ["Rajwada", "Sheesh Mahal", "Hawa Mahal", "Mehrangarh", "Chandni", "Nizam"],
  ["Gulmohar", "Mogra", "Champa", "Lavender Vale", "Jasmine Lane", "Palash"],
  ["Solitaire", "Promise", "Sagai", "Velvet Ring", "Emerald Vow", "Golden Band"],
  ["Genda", "Kesari", "Mehendi", "Rangoli", "Turmeric", "Phulkari"],
  ["Konkan", "Seashell", "Palm Grove", "Coral", "Lagoon", "Dune"],
];

export const TEMPLATES: CardTemplate[] = NAMES.flatMap((row, category) =>
  row.map((name, variant) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    category,
    variant,
    palette: PALETTES[category][variant],
  })),
);
