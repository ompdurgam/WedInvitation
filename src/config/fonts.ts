import {
  Cormorant_Garamond, Dancing_Script, Great_Vibes, Josefin_Sans, Montserrat, Parisienne, Playfair_Display, Special_Elite,
} from "next/font/google";

// Site fonts (preloaded)
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-serif" });
const sans = Montserrat({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-sans" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });

// Invitation design fonts (loaded on demand, not preloaded)
// Headings across the site (preloaded); also used by some invitation designs
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-playfair" });
const dancing = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin"], variable: "--font-josefin", preload: false });
const typewriter = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-typewriter", preload: false });
const parisienne = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-parisienne", preload: false });

/** className that exposes every font as a CSS variable. Put it on <html>. */
export const fontVariables = [serif, sans, script, playfair, dancing, josefin, typewriter, parisienne].map((f) => f.variable).join(" ");
