import { FAITHS } from "./faiths";
import type { CardTemplate } from "./templates";
import { foil } from "./card/helpers";
import { drawLayout, scheme } from "./card/layouts";
import { detailBlocks, headBlocks, placeBlocks, type TextSpec } from "./card/text";
import type { CardDetails, CardFonts } from "./card/types";
import { drawWatermark } from "./card/watermark";

export { CARD_H, CARD_W } from "./card/helpers";
export type { CardDetails, CardFonts } from "./card/types";
export { loadBrandMark } from "./card/watermark";

/** Reads the next/font families from CSS variables so the canvas uses the same fonts as the page. */
export function readCardFonts(): CardFonts {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => `${css.getPropertyValue(name).trim() || fallback}, 'Nirmala UI'`;
  return {
    serif: `${v("--font-serif", "Georgia")}, serif`,
    script: `${v("--font-script", "cursive")}, cursive`,
    sans: `${v("--font-sans", "system-ui")}, sans-serif`,
  };
}

/** Paints one invitation card: the layout first, then the wording in the space it leaves, then the logo watermark. */
export function drawCard(canvas: HTMLCanvasElement, t: CardTemplate, d: CardDetails, fonts: CardFonts, mark: HTMLImageElement | null = null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const s = scheme(ctx, t, foil(ctx));
  const place = drawLayout(ctx, t, s);
  const faith = FAITHS[t.faith];
  const spec: TextSpec = { ctx, d, fonts, faith, names: t.names, noEmblem: t.motif === faith.emblem };

  if (place.details) {
    placeBlocks(ctx, headBlocks(spec, place.head, false), place.head);
    placeBlocks(ctx, detailBlocks(spec, place.details, true), place.details);
  } else {
    placeBlocks(ctx, [...headBlocks(spec, place.head), ...detailBlocks(spec, place.head)], place.head);
  }
  drawWatermark(ctx, fonts, mark);
}

export function defaultCardDetails(now = new Date()): CardDetails {
  const d = new Date(now);
  d.setMonth(d.getMonth() + 3);
  return {
    bride: "Ananya",
    groom: "Kabir",
    family: "Daughter of Mr & Mrs Mehta · Son of Mr & Mrs Kapoor",
    date: d.toISOString().slice(0, 10),
    time: "10:30",
    venue: "Taj Lake Palace",
    city: "Udaipur",
    rsvp: "",
    lang: "en",
  };
}
