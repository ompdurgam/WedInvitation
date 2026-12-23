import type { Emblem } from "./card/motifs";

export type Faith = "general" | "hindu" | "muslim" | "sikh" | "christian" | "jain" | "buddhist" | "parsi";

export type FaithWording = {
  /** Sacred opening line, written in its own script. */
  blessing?: string;
  /** Font stack for the blessing when it is not Latin text. */
  blessingFont?: string;
  emblem?: Emblem;
  /** English line above the ceremony line. */
  top: string;
  /** English ceremony line, shown in spaced capitals. */
  ceremony: string;
  /** Label before the time ("MUHURAT 10:30 AM"). */
  time: string;
};

const DEVANAGARI = "'Nirmala UI', 'Mangal', 'Noto Sans Devanagari', serif";
const GURMUKHI = "'Raavi', 'Nirmala UI', 'Noto Sans Gurmukhi', serif";
const ARABIC = "'Segoe UI', 'Arial', 'Noto Naskh Arabic', serif";

export const FAITHS: Record<Faith, FaithWording> = {
  general: { top: "Together with their families", ceremony: "INVITE YOU TO THE WEDDING OF", time: "AT" },
  hindu: {
    blessing: "॥ श्री गणेशाय नमः ॥",
    blessingFont: DEVANAGARI,
    emblem: "om",
    top: "With the blessings of our elders",
    ceremony: "SHUBH VIVAH",
    time: "MUHURAT",
  },
  muslim: {
    blessing: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
    blessingFont: ARABIC,
    emblem: "crescent",
    top: "With the blessings of Allah",
    ceremony: "NIKAH CEREMONY OF",
    time: "NIKAH AT",
  },
  sikh: {
    blessing: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ",
    blessingFont: GURMUKHI,
    emblem: "ikonkar",
    top: "With the grace of Waheguru",
    ceremony: "ANAND KARAJ OF",
    time: "AT",
  },
  christian: {
    blessing: "“Love is patient, love is kind” · 1 Corinthians 13:4",
    emblem: "cross",
    top: "Together with their families",
    ceremony: "HOLY MATRIMONY OF",
    time: "AT",
  },
  jain: {
    blessing: "॥ जय जिनेन्द्र ॥",
    blessingFont: DEVANAGARI,
    emblem: "lotus",
    top: "With the blessings of our elders",
    ceremony: "SHUBH VIVAH",
    time: "MUHURAT",
  },
  buddhist: {
    blessing: "With the blessings of the Triple Gem",
    emblem: "wheel",
    top: "Together with their families",
    ceremony: "WEDDING CEREMONY OF",
    time: "AT",
  },
  parsi: {
    blessing: "Ushta Te",
    emblem: "fireurn",
    top: "With the blessings of Ahura Mazda",
    ceremony: "LAGAN OF",
    time: "AT",
  },
};
