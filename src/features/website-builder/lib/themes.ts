import type { SiteTheme, ThemeKey } from "./types";

export const THEMES: Record<ThemeKey, SiteTheme> = {
  classic: {
    name: "Classic Ivory & Gold",
    desc: "Warm ivory, fine gold lines and script names: timeless and elegant.",
    dots: ["#fbf8f2", "#d3af37", "#1b1918"],
    bg: "#fdfbf7", fg: "#2a2420", muted: "#7a7066", accent: "#b8921f", card: "#ffffff",
    hero:
      "radial-gradient(60% 40% at 50% 18%,rgba(255,236,190,.9),transparent 70%)," +
      "radial-gradient(90% 60% at 50% 110%,rgba(211,175,55,.35),transparent 70%)," +
      "linear-gradient(180deg,#fffaf0 0%,#f4e6c8 100%)",
    heroFg: "#3a2e22",
  },
  royal: {
    name: "Royal Palace",
    desc: "Deep crimson and gold with jaali patterns: a palace wedding in colour.",
    dots: ["#8a1c3a", "#d3af37", "#fbf1d9"],
    bg: "#fbf6ee", fg: "#2b1a17", muted: "#7a625a", accent: "#b8921f", card: "#ffffff",
    hero:
      "radial-gradient(50% 30% at 50% 20%,rgba(255,200,120,.45),transparent 70%)," +
      "radial-gradient(120% 60% at 50% 120%,rgba(110,20,40,.95),transparent 70%)," +
      "linear-gradient(180deg,#3b2a4a 0%,#7a3a3a 45%,#4a1424 100%)",
    heroFg: "#fff8ec",
  },
  botanical: {
    name: "Minimal Botanical",
    desc: "Soft sage, clean lines and fine leaf drawings: calm and modern.",
    dots: ["#f6f8f3", "#7d9a6a", "#232a22"],
    bg: "#f7f9f4", fg: "#263023", muted: "#6c7768", accent: "#6d8a5d", card: "#ffffff",
    hero:
      "radial-gradient(60% 40% at 50% 15%,rgba(255,255,255,.85),transparent 70%)," +
      "radial-gradient(100% 50% at 50% 115%,rgba(125,154,106,.45),transparent 70%)," +
      "linear-gradient(180deg,#eef3ea 0%,#dbe6d3 100%)",
    heroFg: "#263023",
  },
  blush: {
    name: "Blush Garden",
    desc: "Soft blush and peach with rose-gold touches: light, warm and romantic.",
    dots: ["#fff6f3", "#e8b4ae", "#b45f6b"],
    bg: "#fffaf8", fg: "#3b2a2c", muted: "#7d676a", accent: "#b45f6b", card: "#ffffff",
    hero:
      "radial-gradient(55% 35% at 50% 16%,rgba(255,255,255,.95),transparent 70%)," +
      "radial-gradient(70% 45% at 12% 100%,rgba(244,190,180,.55),transparent 70%)," +
      "radial-gradient(70% 45% at 90% 95%,rgba(250,214,190,.6),transparent 70%)," +
      "linear-gradient(180deg,#fff5f1 0%,#fbe3dc 100%)",
    heroFg: "#4a2f33",
  },
  coastal: {
    name: "Coastal Breeze",
    desc: "Powder blue, soft sand and sea-glass tones: airy and fresh.",
    dots: ["#f4f8fb", "#a9cde0", "#3d7491"],
    bg: "#f8fbfd", fg: "#1f3140", muted: "#5c6e7c", accent: "#3d7491", card: "#ffffff",
    hero:
      "radial-gradient(60% 38% at 50% 14%,rgba(255,255,255,.9),transparent 70%)," +
      "radial-gradient(110% 45% at 50% 115%,rgba(236,222,196,.85),transparent 70%)," +
      "linear-gradient(180deg,#e6f1f8 0%,#d6e8f2 55%,#f1e9da 100%)",
    heroFg: "#1f3140",
  },
  lavender: {
    name: "Lavender Mist",
    desc: "Soft lilac and champagne with a dreamy glow: gentle and graceful.",
    dots: ["#faf7fd", "#cbb8e3", "#7a5aa6"],
    bg: "#fbf9fe", fg: "#2f2840", muted: "#6c6480", accent: "#7a5aa6", card: "#ffffff",
    hero:
      "radial-gradient(55% 35% at 50% 15%,rgba(255,255,255,.95),transparent 70%)," +
      "radial-gradient(75% 45% at 10% 100%,rgba(203,184,227,.6),transparent 70%)," +
      "radial-gradient(70% 40% at 92% 96%,rgba(240,222,190,.6),transparent 70%)," +
      "linear-gradient(180deg,#f7f2fc 0%,#e9e0f5 100%)",
    heroFg: "#3a3150",
  },
};

export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];
