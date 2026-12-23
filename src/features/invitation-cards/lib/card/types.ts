import type { LanguageCode } from "../languages";

export type CardDetails = {
  bride: string;
  groom: string;
  family: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  rsvp: string;
  lang: LanguageCode;
};

export type CardFonts = { serif: string; script: string; sans: string };
