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
};

export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];
