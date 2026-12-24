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
    name: "Peony",
    faith: "all",
    tagline: "Soft watercolour washes and hand-lettered titles.",
    fonts: fonts(F.vibes, F.vibes, F.inter),
    colors: [
      v("pink", "Rose Pink", "#cb717e", { paper: "#fffdfc", page: "#f6eef0", accent: "#cb717e", ink: "#78635c", line: "#d0a9b0", env: "#f2cbd1", wash: ["#f4c4cc", "#fbe3e2", "#e7b3bf"] }),
      v("emerald", "Teal", "#3f8a86", { paper: "#fbfdfc", page: "#e9f1ef", accent: "#3f8a86", ink: "#4d5f5b", line: "#9cc5c0", env: "#cfe5e1", wash: ["#bfe0da", "#e3f2ef", "#a5d2cb"] }),
      v("blue", "Cornflower Blue", "#5d8fd1", { paper: "#fbfcff", page: "#eaf0f8", accent: "#5d8fd1", ink: "#56606f", line: "#a9c1e4", env: "#d4e2f5", wash: ["#c6d9f3", "#e6eefa", "#adc7ec"] }),
      v("beige", "Taupe", "#b89d84", { paper: "#fffdf9", page: "#f3eee7", accent: "#a88a6f", ink: "#6f6357", line: "#d6c6b5", env: "#eadfd2", wash: ["#e7d8c6", "#f5eee5", "#dbc8b2"] }),
    ],
  },
  {
    id: "lineart",
    name: "Iris",
    faith: "all",
    tagline: "Fine ink drawings on crisp white paper.",
    fonts: fonts(F.cormorant, F.parisienne, F.cormorant),
    colors: [
      v("black", "Charcoal", "#222222", { paper: "#ffffff", page: "#efefef", accent: "#222222", ink: "#333333", muted: "#6b6b6b", line: "#2a2a2a", env: "#f4f2ee", envLine: "#bdb8ae", wash: ["#efefef", "#f7f7f7", "#e5e5e5"] }),
      v("gold", "Antique Gold", "#b0904a", { paper: "#fffefb", page: "#f3efe6", accent: "#a58232", ink: "#3d3527", muted: "#7a6f5c", line: "#b0904a", env: "#f6f0e2", envLine: "#d4c194", wash: ["#f3ead4", "#faf6ec", "#ece0c1"] }),
      v("green", "Forest Green", "#4d6b4f", { paper: "#fefffd", page: "#eef2ec", accent: "#4d6b4f", ink: "#2f3a2f", muted: "#66725f", line: "#4d6b4f", env: "#eef2e9", envLine: "#b7c6b2", wash: ["#e4ece0", "#f3f7f1", "#d6e2d1"] }),
    ],
  },
  {
    id: "canvas",
    name: "Anemone",
    faith: "all",
    tagline: "Painted details on a linen texture.",
    isNew: true,
    fonts: fonts(F.dancing, F.dancing, F.cormorant),
    colors: [
      v("green", "Sage Green", "#8fa47f", { paper: "#fbf9f3", page: "#ece8dc", accent: "#5f7a4f", ink: "#4a4a3a", line: "#c9cdb5", env: "#e8e3d2", wash: ["#c6d3b5", "#e6ebdc", "#a9bd96"] }),
      v("blue", "Steel Blue", "#5f7fa3", { paper: "#f9fafb", page: "#e6e9ee", accent: "#4f6f95", ink: "#3c4552", line: "#bfcbd8", env: "#e1e6ec", wash: ["#bccbe0", "#e3e9f2", "#9fb4cf"] }),
      v("brown", "Camel", "#a1835f", { paper: "#fbf8f3", page: "#ece5da", accent: "#8a6a45", ink: "#4d4034", line: "#d6c5ad", env: "#eadfcd", wash: ["#dcc8ab", "#f1e9dc", "#c8ad88"] }),
    ],
  },
  {
    id: "winter",
    name: "Camellia",
    faith: "all",
    tagline: "Torn-paper blocks in deep festive colours.",
    fonts: fonts(F.dancing, F.dancing, F.cormorant),
    colors: [
      v("ruby", "Ruby Red", "#8e1b2c", { paper: "#fbf6ef", page: "#efe5da", accent: "#8e1b2c", ink: "#4a2c2a", line: "#d9b9a8", env: "#8e1b2c", envLine: "#6c1220", seal: "#d4b26a", wash: ["#8e1b2c", "#f4e8dc", "#2f5a3f"] }),
      v("pine", "Pine Green", "#1f5a43", { paper: "#f8f6ef", page: "#e5ebe4", accent: "#1f5a43", ink: "#2c3a33", line: "#b9cfc2", env: "#1f5a43", envLine: "#164333", seal: "#d4b26a", wash: ["#1f5a43", "#eef1e8", "#8e1b2c"] }),
    ],
  },
  {
    id: "classic",
    name: "Rose",
    faith: "all",
    tagline: "Timeless serif type with fine ornaments.",
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.playfair),
    colors: [
      v("rose", "Dusty Rose", "#b07a7f", { paper: "#fffcfb", page: "#f3eaea", accent: "#9c6168", ink: "#4b3a3b", line: "#dcbfc1", env: "#ead3d4", wash: ["#f0dcdd", "#faf2f2", "#e3c6c8"] }),
      v("beige", "Ivory", "#b9a283", { paper: "#fffdf8", page: "#f2ede4", accent: "#8f7553", ink: "#463c30", line: "#dccdb6", env: "#ebe1d0", wash: ["#ece0cc", "#f8f3ea", "#dfcfb3"] }),
      v("mint", "Mint Green", "#7fb3a0", { paper: "#fcfffd", page: "#e9f2ee", accent: "#4f8a75", ink: "#34433d", line: "#b9d8cc", env: "#d6ebe2", wash: ["#d3eae0", "#eff7f3", "#bcddd0"] }),
    ],
  },
  {
    id: "coquette",
    name: "Sweet Pea",
    faith: "all",
    tagline: "Ribbons, bows and sweet romantic details.",
    fonts: fonts(F.parisienne, F.parisienne, F.cormorant),
    colors: [
      v("pink", "Blush Pink", "#e8a1b3", { paper: "#fffafb", page: "#fbeef1", accent: "#d97b93", ink: "#5b4248", line: "#f0c4cf", env: "#f8dbe2", wash: ["#f8d4dd", "#fdf0f3", "#f2bccb"] }),
      v("beige", "Sand", "#cdb49a", { paper: "#fffcf8", page: "#f4ede4", accent: "#b08e6c", ink: "#55473b", line: "#e2d1bd", env: "#efe3d4", wash: ["#efdfcb", "#faf4ec", "#e4cfb5"] }),
      v("navy", "Navy Blue", "#2f3e6b", { paper: "#fbfcff", page: "#e9ecf4", accent: "#2f3e6b", ink: "#2f3550", line: "#b9c2dc", env: "#dfe4f1", wash: ["#cfd7ec", "#eff2f9", "#b4bfde"] }),
      v("olive", "Olive Green", "#7c7d4a", { paper: "#fdfdf8", page: "#eeeee2", accent: "#6b6c39", ink: "#43432e", line: "#cfcfae", env: "#e7e7d3", wash: ["#dcdcc0", "#f3f3e8", "#c8c8a3"] }),
    ],
  },
  {
    id: "elegant",
    opening: "iris",
    name: "Orchid",
    faith: "all",
    tagline: "Art-deco lines with a glamorous gold finish.",
    fonts: fonts(F.playfair, F.playfair, F.josefin, F.cormorant),
    colors: [
      v("noir", "Jet Black", "#1b1b1b", { paper: "#16151a", page: "#0c0b0e", accent: "#d4b26a", ink: "#ece6da", muted: "#b9b1a3", line: "#d4b26a", env: "#1f1d24", envLine: "#d4b26a", seal: "#d4b26a", wash: ["#26232c", "#1d1b22", "#2e2a35"] }),
      v("beige", "Champagne", "#d8c7ad", { paper: "#fbf7f0", page: "#efe7da", accent: "#a8843d", ink: "#3c3327", line: "#c8a86a", env: "#efe5d5", envLine: "#c8a86a", wash: ["#f1e7d6", "#faf5ec", "#e7d8bd"] }),
      v("terracotta", "Terracotta", "#c06a4a", { paper: "#fdf7f3", page: "#f1e2d9", accent: "#b0583a", ink: "#4a2f25", line: "#d9a68f", env: "#f0d8cb", envLine: "#d9a68f", wash: ["#f2d6c8", "#fbf0ea", "#e8bda7"] }),
    ],
  },
  {
    id: "marquee",
    opening: "curtain",
    name: "Dahlia",
    faith: "all",
    tagline: "Cinema lights and red-carpet glamour.",
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.playfair),
    colors: [
      v("black", "Black", "#111111", { paper: "#121212", page: "#050505", accent: "#e5c372", ink: "#f2ede4", muted: "#bdb6a8", line: "#e5c372", env: "#1a1a1a", envLine: "#e5c372", seal: "#e5c372", wash: ["#2a2418", "#1a1a1a", "#3a2e17"] }),
      v("beige", "Cream", "#e2d3b8", { paper: "#fbf6ec", page: "#ede3d1", accent: "#9a7a33", ink: "#2f2a22", line: "#b9974c", env: "#efe3cc", envLine: "#b9974c", wash: ["#efe1c3", "#f8f2e5", "#e2cc9e"] }),
    ],
  },
  {
    id: "kraft",
    name: "Daisy",
    faith: "all",
    tagline: "Recycled paper, twine and typewriter notes.",
    fonts: fonts(F.dancing, F.dancing, F.typewriter, F.dancing),
    colors: [
      v("kraft", "Tan", "#c9a77c", { paper: "#e9d7b9", page: "#d8c3a0", accent: "#6b4a2b", ink: "#3d2c1c", line: "#a98257", env: "#c9a77c", envLine: "#a98257", seal: "#8e1b2c", wash: ["#d9c19c", "#f3e7d2", "#bf9c6e"] }),
      v("brown", "Chocolate Brown", "#8a6440", { paper: "#d9c2a0", page: "#b99a72", accent: "#4f3520", ink: "#33241a", line: "#8a6440", env: "#a5845d", envLine: "#7a5737", seal: "#2f5a3f", wash: ["#c7a983", "#e9dac2", "#a8875f"] }),
      v("yellow", "Mustard Yellow", "#e0b84f", { paper: "#f4e6c4", page: "#e6cf98", accent: "#7a5a12", ink: "#3d2f12", line: "#c9a24a", env: "#e9cf8a", envLine: "#c9a24a", seal: "#8e1b2c", wash: ["#efd99f", "#faf1db", "#e3c477"] }),
    ],
  },
  {
    id: "minimal",
    name: "Baby's Breath",
    faith: "all",
    tagline: "Big type, lots of space, nothing extra.",
    fonts: fonts(F.josefin, F.playfair, F.josefin, F.playfair),
    colors: [
      v("black", "Onyx", "#111111", { paper: "#ffffff", page: "#f1f1f1", accent: "#111111", ink: "#1d1d1d", muted: "#6d6d6d", line: "#1d1d1d", env: "#f3f3f3", envLine: "#cfcfcf", seal: "#1d1d1d", wash: ["#f3f3f3", "#fafafa", "#e7e7e7"] }),
      v("garnet", "Garnet", "#7b1f2f", { paper: "#fffdfd", page: "#f3e9ea", accent: "#7b1f2f", ink: "#2b1d1f", muted: "#7a6466", line: "#7b1f2f", env: "#f4e6e7", envLine: "#d6b3b8", seal: "#7b1f2f", wash: ["#f2e0e2", "#fbf5f5", "#e7cdd1"] }),
      v("navy", "Midnight Blue", "#1f2d52", { paper: "#fdfdff", page: "#e9ecf3", accent: "#1f2d52", ink: "#1c2233", muted: "#646b80", line: "#1f2d52", env: "#e8ebf3", envLine: "#b8c0d6", seal: "#1f2d52", wash: ["#e1e6f1", "#f5f7fb", "#cfd6e8"] }),
    ],
  },
  {
    id: "vintage",
    opening: "scroll",
    name: "Lavender",
    faith: "all",
    tagline: "Lace borders, postage stamps and old-world charm.",
    fonts: fonts(F.parisienne, F.parisienne, F.cormorant, F.cormorant),
    colors: [
      v("mint", "Mint", "#9cc7b4", { paper: "#fbfaf4", page: "#e7eee8", accent: "#4f7f6b", ink: "#3f4a43", line: "#b6d3c5", env: "#dcebe3", seal: "#b9926a", wash: ["#d5e8de", "#f1f6f2", "#bcd9cb"] }),
      v("pastel", "Pastel Pink", "#e7b8c4", { paper: "#fdf9f6", page: "#f3e8ea", accent: "#a8667a", ink: "#4d3d42", line: "#e4c3cc", env: "#f2dce2", seal: "#b9926a", wash: ["#f1d5dd", "#fbf1f4", "#e6bfca"] }),
      v("beige", "Beige", "#d4bf9e", { paper: "#fcf8ef", page: "#ece3d2", accent: "#8b6c43", ink: "#4a3f30", line: "#d8c6a6", env: "#ebdfc8", seal: "#8e1b2c", wash: ["#eadcc1", "#f8f2e6", "#dccaa6"] }),
    ],
  },
  {
    id: "waves",
    name: "Frangipani",
    faith: "all",
    tagline: "Flowing waves for a beach or destination wedding.",
    fonts: fonts(F.playfair, F.dancing, F.josefin, F.dancing),
    colors: [
      v("blue", "Ocean Blue", "#3e7fa8", { paper: "#fbfdfe", page: "#e5eff5", accent: "#2f6f96", ink: "#2e3f4a", line: "#a8cbe0", env: "#d5e7f1", wash: ["#b7d6e8", "#eaf4f9", "#8fbfdb"] }),
      v("terracotta", "Burnt Orange", "#c8734f", { paper: "#fffaf6", page: "#f5e6dc", accent: "#b25a36", ink: "#4a3328", line: "#e5b9a2", env: "#f3dccf", wash: ["#efc6b1", "#fcf1ea", "#e3a587"] }),
      v("white", "Off White", "#e9e4da", { paper: "#ffffff", page: "#efece6", accent: "#6e8a8f", ink: "#38403f", line: "#d3dcdc", env: "#f3f1ec", wash: ["#e3ebeb", "#f7f9f9", "#d2dfdf"] }),
    ],
  },
  {
    id: "wanderlust",
    opening: "gatefold",
    name: "Poppy",
    faith: "all",
    tagline: "Boarding passes and stamps for travel lovers.",
    fonts: fonts(F.josefin, F.dancing, F.josefin, F.dancing),
    colors: [
      v("green", "Moss Green", "#5f7d5a", { paper: "#fbfaf5", page: "#e9ece2", accent: "#4f6d4a", ink: "#2f382c", line: "#bccab5", env: "#e3e9da", seal: "#c9a24a", wash: ["#d5e0cc", "#f1f4ec", "#bccdae"] }),
      v("lightblue", "Sky Blue", "#7fb2d6", { paper: "#fbfdff", page: "#e6eff6", accent: "#3f7fae", ink: "#2c3a46", line: "#b5d0e4", env: "#dcebf5", seal: "#c9a24a", wash: ["#c9def0", "#eef5fb", "#a9cbe6"] }),
    ],
  },
  {
    id: "marigold",
    name: "Marigold",
    faith: "hindu",
    tagline: "Haldi yellow, marigold torans and festive colour.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.cormorant),
    colors: [
      v("yellow", "Sunflower Yellow", "#f2b705", { paper: "#fffbea", page: "#fbeeb8", accent: "#c2410c", ink: "#4a2a0a", muted: "#7a5a2a", line: "#f2b705", env: "#f9d65c", envLine: "#e0a800", seal: "#c2410c", wash: ["#ffe08a", "#fff6d6", "#f59f00"] }),
      v("orange", "Tangerine", "#ea7a12", { paper: "#fff7ee", page: "#fbe1c6", accent: "#b5179e", ink: "#4a230a", muted: "#7a4a2a", line: "#ea7a12", env: "#f7b267", envLine: "#e07a10", seal: "#b5179e", wash: ["#ffc078", "#fff0e0", "#f76707"] }),
    ],
  },
  {
    id: "royal",
    opening: "doors",
    name: "Magnolia",
    faith: "all",
    tagline: "Palace arches, jaali screens and rich jewel tones.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("maroon", "Maroon", "#6d1426", { paper: "#fff9f0", page: "#4a0d19", accent: "#8a1c2f", ink: "#3d1a16", muted: "#7a5a50", line: "#c9a24a", env: "#6d1426", envLine: "#c9a24a", seal: "#d4b26a", wash: ["#6d1426", "#fbefd9", "#c9a24a"] }),
      v("emerald", "Emerald Green", "#0f4d3a", { paper: "#fbfaf2", page: "#0b3a2c", accent: "#0f5a43", ink: "#1f3329", muted: "#5a6e62", line: "#c9a24a", env: "#0f4d3a", envLine: "#c9a24a", seal: "#d4b26a", wash: ["#0f4d3a", "#f1f3e6", "#c9a24a"] }),
    ],
  },
  // ---------- faith designs ----------
  {
    id: "shubh",
    name: "Jasmine",
    tagline: "Maroon and gold with a kalash, mango leaves and marigold strings.",
    faith: "hindu",
    blessing: "॥ श्री गणेशाय नमः ॥",
    announce: "Shubh Vivah",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("maroon", "Burgundy", "#7a1020", { paper: "#fffaf2", page: "#5a0c18", accent: "#8a1c2f", ink: "#3d1a16", muted: "#7a5a50", line: "#c9a24a", env: "#7a1020", envLine: "#c9a24a", seal: "#d4a32a", wash: ["#f6d7a7", "#fff3e0", "#c9a24a"] }),
      v("red", "Scarlet", "#b3261e", { paper: "#fff8f0", page: "#8f1d17", accent: "#b3261e", ink: "#3d1712", muted: "#7a5248", line: "#d9a441", env: "#b3261e", envLine: "#e8c170", seal: "#e0a43c", wash: ["#ffd9a8", "#fff4e6", "#e8a33c"] }),
    ],
  },
  {
    id: "mandap",
    name: "Tuberose",
    tagline: "Saffron and red under a marigold-draped mandap arch.",
    faith: "hindu",
    blessing: "॥ ॐ गं गणपतये नमः ॥",
    announce: "Vivah Sanskar",
    isNew: true,
    fonts: fonts(F.cormorant, F.vibes, F.josefin, F.cormorant),
    colors: [
      v("saffron", "Saffron", "#e8730c", { paper: "#fff9ef", page: "#fde1bd", accent: "#c2410c", ink: "#4a230a", muted: "#7a4a2a", line: "#f0a020", env: "#f7b267", envLine: "#e07a10", seal: "#b91c1c", wash: ["#ffd08a", "#fff3df", "#f59f00"] }),
      v("rani", "Magenta", "#c2185b", { paper: "#fff7f9", page: "#f8d3e0", accent: "#ad1457", ink: "#4a1028", muted: "#7a4a5e", line: "#f0a020", env: "#f48fb1", envLine: "#e0a800", seal: "#e0a43c", wash: ["#ffc1d6", "#fff0f5", "#f59f00"] }),
    ],
  },
  {
    id: "saptapadi",
    opening: "iris",
    name: "Amaryllis",
    tagline: "Seven vows by diya light on a deep midnight sky.",
    faith: "hindu",
    blessing: "॥ ॐ ॥",
    announce: "Seven steps, seven vows",
    isNew: true,
    fonts: fonts(F.playfair, F.parisienne, F.cormorant, F.cormorant),
    colors: [
      v("night", "Deep Purple", "#2b0a3d", { paper: "#1c0828", page: "#12041c", accent: "#f0b34a", ink: "#fde8c8", muted: "#d9c2a8", line: "#a07a3a", env: "#2b0a3d", envLine: "#a07a3a", seal: "#f0b34a", wash: ["#3d1456", "#2b0a3d", "#f0b34a"] }),
      v("peacock", "Peacock Blue", "#0c3b5e", { paper: "#0b2438", page: "#06192a", accent: "#e8b84a", ink: "#eaf3f8", muted: "#b8cbd6", line: "#8a7a3a", env: "#0c3b5e", envLine: "#8a7a3a", seal: "#e8b84a", wash: ["#124a72", "#0b2438", "#e8b84a"] }),
    ],
  },
  {
    id: "banarasi",
    opening: "gatefold",
    name: "Hibiscus",
    tagline: "Silk brocade, paisley buttis and zari borders.",
    faith: "hindu",
    blessing: "॥ श्री गणेशाय नमः ॥",
    announce: "Shubh Vivah",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("purple", "Plum", "#4a1450", { paper: "#fdf6fb", page: "#3a0f40", accent: "#6d1f72", ink: "#2e0f33", muted: "#6a4a6e", line: "#c9a24a", env: "#4a1450", envLine: "#c9a24a", seal: "#d4a32a", wash: ["#e9c9ec", "#fbf0fb", "#c9a24a"] }),
      v("green", "Bottle Green", "#0f4d3a", { paper: "#f7fbf6", page: "#0b3a2c", accent: "#0f5a43", ink: "#173229", muted: "#4e6a5e", line: "#c9a24a", env: "#0f4d3a", envLine: "#c9a24a", seal: "#d4a32a", wash: ["#cfe5d4", "#f1f8f2", "#c9a24a"] }),
    ],
  },
  {
    id: "mehendi",
    name: "Myrtle",
    tagline: "Henna green, paisley swirls and a night of songs.",
    faith: "hindu",
    announce: "Mehendi & Sangeet",
    isNew: true,
    fonts: fonts(F.dancing, F.dancing, F.josefin, F.dancing),
    colors: [
      v("henna", "Henna Green", "#4c7a2a", { paper: "#fbfdf3", page: "#dfeac2", accent: "#3f6b1f", ink: "#2d3a14", muted: "#5a6a3a", line: "#a8c06a", env: "#c8dd9a", envLine: "#7a9a3a", seal: "#b5541c", wash: ["#d6e8a8", "#f3f8e4", "#e8a33c"] }),
      v("rust", "Rust", "#b5541c", { paper: "#fff8f0", page: "#f6dcc4", accent: "#a2461a", ink: "#3d2412", muted: "#7a5a40", line: "#e0a070", env: "#f0b88a", envLine: "#c07040", seal: "#4c7a2a", wash: ["#f6c89a", "#fff1e3", "#7a9a3a"] }),
    ],
  },
  {
    id: "noor",
    opening: "scroll",
    name: "Tulip",
    tagline: "Emerald and gold with a crescent moon and glowing lanterns.",
    faith: "muslim",
    blessing: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
    announce: "Nikah Mubarak",
    isNew: true,
    fonts: fonts(F.playfair, F.parisienne, F.cormorant, F.cormorant),
    colors: [
      v("emerald", "Dark Emerald", "#0f3d32", { paper: "#f7fbf7", page: "#0b2e25", accent: "#0f5a43", ink: "#16302a", muted: "#4e6a60", line: "#c9a24a", env: "#0f3d32", envLine: "#c9a24a", seal: "#d4b26a", wash: ["#cfe5da", "#eff7f2", "#c9a24a"] }),
      v("night", "Midnight Navy", "#0b2a3c", { paper: "#f4f8fb", page: "#071c29", accent: "#14506f", ink: "#13283a", muted: "#4e6272", line: "#d9b871", env: "#0b2a3c", envLine: "#d9b871", seal: "#d9b871", wash: ["#cfe0ea", "#eef5f9", "#d9b871"] }),
    ],
  },
  {
    id: "anand",
    opening: "doors",
    name: "Saffron",
    tagline: "Royal blue and kesri, with Ik Onkar at its heart.",
    faith: "sikh",
    blessing: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ",
    announce: "Anand Karaj",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.cormorant),
    colors: [
      v("blue", "Royal Blue", "#16307a", { paper: "#f8faff", page: "#0f2257", accent: "#16307a", ink: "#14224a", muted: "#4e5a7a", line: "#f59f00", env: "#16307a", envLine: "#f59f00", seal: "#f59f00", wash: ["#d6e0fb", "#f2f5ff", "#f59f00"] }),
      v("kesri", "Amber", "#f08c00", { paper: "#fffaf0", page: "#fde3b8", accent: "#c25e00", ink: "#3a2000", muted: "#7a5a2a", line: "#16307a", env: "#f9c46b", envLine: "#e08a00", seal: "#16307a", wash: ["#ffd98a", "#fff5e0", "#16307a"] }),
    ],
  },
  {
    id: "grace",
    name: "Lily",
    tagline: "Ivory and sky blue with doves and olive branches.",
    faith: "christian",
    blessing: "“Love is patient, love is kind” · 1 Corinthians 13:4",
    announce: "Holy Matrimony",
    isNew: true,
    fonts: fonts(F.playfair, F.parisienne, F.cormorant, F.parisienne),
    colors: [
      v("sky", "Powder Blue", "#7a9cc6", { paper: "#fbfdff", page: "#e6eef8", accent: "#3f6aa0", ink: "#1d3557", muted: "#5a6a80", line: "#b9cde6", env: "#d4e2f5", envLine: "#9ab4d8", seal: "#c9a24a", wash: ["#cfdff2", "#f0f6fd", "#9cb86a"] }),
      v("sage", "Sage", "#8aa36b", { paper: "#fbfcf7", page: "#e8eedc", accent: "#5a7a3a", ink: "#2f3d22", muted: "#5e6a50", line: "#c3d3a8", env: "#dbe6c8", envLine: "#a8bf88", seal: "#c9a24a", wash: ["#d8e6c2", "#f4f8ec", "#c9a24a"] }),
    ],
  },
  {
    id: "jinendra",
    name: "Water Lily",
    tagline: "Pure white and saffron with lotus blooms.",
    faith: "jain",
    blessing: "॥ जय जिनेन्द्र ॥",
    announce: "Shubh Vivah",
    isNew: true,
    fonts: fonts(F.cormorant, F.vibes, F.josefin, F.cormorant),
    colors: [
      v("saffron", "Golden Orange", "#e08a1e", { paper: "#ffffff", page: "#fbf1e2", accent: "#c56a0e", ink: "#3d2f1a", muted: "#7a6a50", line: "#f0c070", env: "#fbe3c0", envLine: "#e0a050", seal: "#c56a0e", wash: ["#ffe2b8", "#fffaf2", "#f0a040"] }),
      v("rose", "Deep Pink", "#d0668a", { paper: "#ffffff", page: "#fbe8ee", accent: "#b84a70", ink: "#3d1f2a", muted: "#7a5a66", line: "#f0b0c4", env: "#f8d3df", envLine: "#e090aa", seal: "#c9a24a", wash: ["#f8c8d8", "#fff5f8", "#e8a33c"] }),
    ],
  },
  {
    id: "padma",
    name: "Lotus",
    tagline: "Monk maroon and saffron with lotus and the dharma wheel.",
    faith: "buddhist",
    blessing: "With the blessings of the Triple Gem",
    announce: "Together in the Dhamma",
    isNew: true,
    fonts: fonts(F.cormorant, F.parisienne, F.josefin, F.cormorant),
    colors: [
      v("maroon", "Crimson", "#7f1d1d", { paper: "#fffaf3", page: "#5e1414", accent: "#9a2a1a", ink: "#3a1a12", muted: "#7a5a4a", line: "#f4a722", env: "#7f1d1d", envLine: "#f4a722", seal: "#f4a722", wash: ["#ffd9a0", "#fff4e4", "#f4a722"] }),
      v("bodhi", "Hunter Green", "#2f5d3a", { paper: "#fbfaf2", page: "#1f4128", accent: "#2f5d3a", ink: "#1e2e20", muted: "#5a6a58", line: "#d9b44a", env: "#2f5d3a", envLine: "#d9b44a", seal: "#d9b44a", wash: ["#d8e6c8", "#f6f8ee", "#d9b44a"] }),
    ],
  },
  {
    id: "lagan",
    name: "Gardenia",
    tagline: "White and blush with soft garlands, for a Parsi lagan.",
    faith: "parsi",
    blessing: "Ushta Te",
    announce: "Lagan",
    isNew: true,
    fonts: fonts(F.playfair, F.parisienne, F.cormorant, F.parisienne),
    colors: [
      v("blush", "Dusty Pink", "#c97b84", { paper: "#fffdfc", page: "#f6e4e2", accent: "#b25a66", ink: "#4a2a2e", muted: "#7a5e62", line: "#e6b8bc", env: "#f4d4d6", envLine: "#d9a0a6", seal: "#c9a24a", wash: ["#f4c8cc", "#fff4f4", "#e0b26a"] }),
      v("pearl", "Pearl", "#b8a98a", { paper: "#fffefb", page: "#efe9dc", accent: "#8a7448", ink: "#3b3220", muted: "#6e6450", line: "#d8ccb0", env: "#eee5d2", envLine: "#c8b890", seal: "#c9a24a", wash: ["#e8dcc0", "#fbf8f0", "#d0b878"] }),
    ],
  },
  // ---------- 2026 winter collection: one for each opening ----------
  {
    id: "celestial",
    name: "Moonflower",
    faith: "all",
    opening: "iris",
    tagline: "A night sky of moons and stars that opens with a ring of light.",
    isNew: true,
    fonts: fonts(F.cormorant, F.parisienne, F.cormorant, F.parisienne),
    colors: [
      v("midnight", "Midnight", "#141c3a", { paper: "#10162e", page: "#070b1c", accent: "#d9c48a", ink: "#ece8f5", muted: "#b6b4cc", line: "#8f8a6a", env: "#1b2550", envLine: "#4a5590", seal: "#e6d29a", wash: ["#2a3566", "#161d3c", "#d9c48a"] }),
      v("dusk", "Dusk Plum", "#4b2a52", { paper: "#22132a", page: "#140a1a", accent: "#f0b7a4", ink: "#f7ecef", muted: "#cdb8c4", line: "#a27a86", env: "#4b2a52", envLine: "#7a4f82", seal: "#f0b7a4", wash: ["#5b3563", "#2d1a35", "#f0b7a4"] }),
      v("dawn", "Pale Dawn", "#b9c6e4", { paper: "#fbfbff", page: "#e6eaf6", accent: "#5a6aa8", ink: "#2a3152", muted: "#666e8f", line: "#b8c2e0", env: "#2f3b6e", envLine: "#5a6aa8", seal: "#d9c48a", wash: ["#dfe5f5", "#f3f5fc", "#c9b37a"] }),
    ],
  },
  {
    id: "boho",
    name: "Bougainvillea",
    faith: "all",
    opening: "gatefold",
    tagline: "Desert terracotta, pampas grass and sun-baked arches.",
    isNew: true,
    fonts: fonts(F.dancing, F.dancing, F.josefin, F.cormorant),
    colors: [
      v("terracotta", "Terracotta", "#c2673f", { paper: "#fbf3ea", page: "#efdccb", accent: "#b0532d", ink: "#4a2e22", muted: "#7d5c4c", line: "#ddb08f", env: "#c2673f", envLine: "#e0a07a", seal: "#e9c79a", wash: ["#efc4a6", "#f8eadc", "#9aa37a"] }),
      v("sage", "Desert Sage", "#8d9a74", { paper: "#f7f6ee", page: "#e2e4d2", accent: "#5f6d45", ink: "#343a28", muted: "#6a7058", line: "#c3c9a8", env: "#7d8a62", envLine: "#a9b48c", seal: "#e2c29a", wash: ["#d3d9bc", "#f0f1e6", "#d29a74"] }),
      v("clay", "Rose Clay", "#c98f86", { paper: "#fdf5f2", page: "#f1dfda", accent: "#a65d55", ink: "#4a2c29", muted: "#7c5d59", line: "#e2bcb5", env: "#b9786f", envLine: "#dca39a", seal: "#f0d6b4", wash: ["#efcbc4", "#faeeeb", "#c7a77a"] }),
    ],
  },
  {
    id: "haveli",
    name: "Champa",
    faith: "all",
    opening: "doors",
    tagline: "Carved haveli doors, jharokha windows and Pink City colours.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("rani", "Pink City", "#c43a6b", { paper: "#fff7f8", page: "#f6d6df", accent: "#b02a5b", ink: "#45162a", muted: "#7c5060", line: "#d9a441", env: "#9c2350", envLine: "#d9a441", seal: "#e8b84a", wash: ["#f8c6d6", "#fff0f4", "#e8b84a"] }),
      v("indigo", "Jodhpur Blue", "#2e5aa8", { paper: "#f6f9ff", page: "#d6e2f6", accent: "#1f4a94", ink: "#15264a", muted: "#4e5f80", line: "#d9a441", env: "#1f3f7a", envLine: "#d9a441", seal: "#e8b84a", wash: ["#c8d8f4", "#eef4fd", "#e8b84a"] }),
      v("ochre", "Jaisalmer Gold", "#c8962e", { paper: "#fffaf0", page: "#f1e2bf", accent: "#9a6a12", ink: "#3d2a0a", muted: "#75603a", line: "#b5179e", env: "#8a5a14", envLine: "#e8c170", seal: "#b5179e", wash: ["#f3dc9c", "#fdf6e4", "#b5179e"] }),
    ],
  },
  {
    id: "velvet",
    name: "Carnation",
    faith: "all",
    opening: "curtain",
    tagline: "Velvet stage curtains, gold fringe and an opening-night feel.",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.josefin, F.playfair),
    colors: [
      v("burgundy", "Burgundy Velvet", "#6e1224", { paper: "#fbf5ee", page: "#3a0912", accent: "#7d1528", ink: "#33141a", muted: "#6e5054", line: "#c9a24a", env: "#7d1528", envLine: "#a8283f", seal: "#d9b25a", wash: ["#f2dcc8", "#fbf1e6", "#c9a24a"] }),
      v("sapphire", "Sapphire", "#1c3a7a", { paper: "#f6f7fc", page: "#0d1d42", accent: "#1c3a7a", ink: "#141f3d", muted: "#55607e", line: "#c9a24a", env: "#1c3a7a", envLine: "#2f56a8", seal: "#d9b25a", wash: ["#d8def0", "#eff2fa", "#c9a24a"] }),
      v("emerald", "Emerald", "#11533f", { paper: "#f5faf6", page: "#08291f", accent: "#11533f", ink: "#122a22", muted: "#4f6a5f", line: "#c9a24a", env: "#11533f", envLine: "#1f7a5d", seal: "#d9b25a", wash: ["#d2e6dc", "#eef6f1", "#c9a24a"] }),
    ],
  },
  {
    id: "manuscript",
    name: "Chrysanthemum",
    faith: "all",
    opening: "scroll",
    tagline: "Sepia ink on aged parchment, like a letter from another century.",
    isNew: true,
    fonts: fonts(F.cormorant, F.parisienne, F.cormorant, F.parisienne),
    colors: [
      v("sepia", "Sepia", "#9a7449", { paper: "#f6ecd8", page: "#d9c7a4", accent: "#7a4f24", ink: "#3b2a18", muted: "#6e5a40", line: "#b8976a", env: "#e9d9b6", envLine: "#b8976a", seal: "#8e1b2c", wash: ["#e6d2aa", "#f8f0de", "#c9a877"] }),
      v("indigo", "Indigo Ink", "#2f3f6e", { paper: "#f4efe2", page: "#d6d2c2", accent: "#2f3f6e", ink: "#1f2640", muted: "#5a5f72", line: "#a6a58a", env: "#e8e1cc", envLine: "#a6a58a", seal: "#9a7a3a", wash: ["#dcd8c2", "#f7f3e8", "#b7b190"] }),
    ],
  },
  {
    id: "wisteria",
    name: "Wisteria",
    faith: "all",
    opening: "curtain",
    tagline: "Hanging lilac blooms and a curtain of soft silk.",
    isNew: true,
    fonts: fonts(F.parisienne, F.parisienne, F.cormorant, F.parisienne),
    colors: [
      v("lilac", "Lilac", "#a68cc8", { paper: "#fdfbff", page: "#efe8f7", accent: "#7d5fa8", ink: "#3f3352", muted: "#6e6280", line: "#cdbde4", env: "#9a7cc0", envLine: "#bba6d8", seal: "#e3c98f", wash: ["#dccdf0", "#f6f1fc", "#b9d3a8"] }),
      v("blush", "Peach Blush", "#e7a99a", { paper: "#fffbf9", page: "#f8e6e0", accent: "#c4705e", ink: "#4f322c", muted: "#80625b", line: "#efc8bd", env: "#dc9584", envLine: "#f0bfb2", seal: "#f3dcae", wash: ["#f7d3c8", "#fdf2ee", "#c8d8b0"] }),
    ],
  },
  {
    id: "kasavu",
    name: "Crossandra",
    faith: "hindu",
    opening: "doors",
    tagline: "Kasavu cream and temple gold, with banana leaves and brass lamps.",
    blessing: "॥ ॐ श्री गणेशाय नमः ॥",
    announce: "Subha Muhurtham",
    isNew: true,
    fonts: fonts(F.playfair, F.vibes, F.cormorant, F.cormorant),
    colors: [
      v("kasavu", "Kasavu Cream", "#e9dcbc", { paper: "#fffbf0", page: "#f1e7cc", accent: "#a77a12", ink: "#3a2c10", muted: "#74643f", line: "#d4a72c", env: "#6b4a12", envLine: "#d4a72c", seal: "#e8c04a", wash: ["#f4e3b0", "#fffaea", "#3f7a2a"] }),
      v("temple", "Temple Green", "#1e5a32", { paper: "#fbfcf4", page: "#dbe6cf", accent: "#1e5a32", ink: "#1c2e1c", muted: "#55684f", line: "#d4a72c", env: "#1e5a32", envLine: "#d4a72c", seal: "#e8c04a", wash: ["#d7e6c4", "#f3f8ea", "#d4a72c"] }),
      v("kumkum", "Kumkum Red", "#a3161c", { paper: "#fffaf2", page: "#f4d9c4", accent: "#a3161c", ink: "#3d1210", muted: "#77504a", line: "#d4a72c", env: "#8a1218", envLine: "#d4a72c", seal: "#e8c04a", wash: ["#f8d2b8", "#fff4ea", "#d4a72c"] }),
    ],
  },
  {
    id: "qamar",
    name: "Narcissus",
    faith: "muslim",
    opening: "iris",
    tagline: "Ivory, dusty rose and arabesque arches under a silver moon.",
    blessing: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
    announce: "Nikah",
    isNew: true,
    fonts: fonts(F.playfair, F.parisienne, F.cormorant, F.cormorant),
    colors: [
      v("rose", "Dusty Rose", "#c4919a", { paper: "#fffbfa", page: "#f3e3e2", accent: "#9a5a66", ink: "#3f262b", muted: "#775c61", line: "#d9b7a0", env: "#5a2a35", envLine: "#9a5a66", seal: "#e6cfa4", wash: ["#f1d3d4", "#fcf3f2", "#d9b7a0"] }),
      v("teal", "Pearl Teal", "#3c7a78", { paper: "#fafdfc", page: "#dcecea", accent: "#2c6664", ink: "#1a3231", muted: "#506866", line: "#c9b17a", env: "#1f4a48", envLine: "#3c7a78", seal: "#e6cfa4", wash: ["#cfe5e2", "#f0f8f7", "#c9b17a"] }),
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
