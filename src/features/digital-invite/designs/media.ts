import type { MotifName } from "../illustrations/motifs";

/**
 * Sample photos and illustration motif for each design.
 * Photos live in /public/invites/photos (CC0 / public domain, see CREDITS.md there).
 * A couple's own photos (invite.cover / invite.memories[].src) always win over these.
 */
export type DesignMedia = {
  motif: MotifName;
  /** cover photo, plus optional CSS object-position to frame faces */
  cover: { src: string; focus?: string };
  /** sample photos for the memories grid (first one is shown wide) */
  memories: string[];
};

const p = (name: string) => `/invites/photos/${name}.webp`;

export const DESIGN_MEDIA: Record<string, DesignMedia> = {
  aquarelle: { motif: "florals", cover: { src: p("smiling-bride"), focus: "50% 25%" }, memories: [p("dahlia-couple"), p("bouquet"), p("floral-decor")] },
  lineart: { motif: "botanical", cover: { src: p("garden-couple"), focus: "45% 40%" }, memories: [p("couple-path"), p("rings"), p("dress-detail")] },
  canvas: { motif: "florals", cover: { src: p("dahlia-couple"), focus: "50% 30%" }, memories: [p("garden-couple"), p("zinnias"), p("bouquet")] },
  winter: { motif: "pine", cover: { src: p("bless-couple"), focus: "50% 45%" }, memories: [p("smiling-bride"), p("rings-2"), p("dress-detail")] },
  classic: { motif: "flourish", cover: { src: p("necklace-moment"), focus: "50% 40%" }, memories: [p("indian-couple"), p("henna-bangles"), p("floral-decor")] },
  coquette: { motif: "bow", cover: { src: p("bouquet"), focus: "50% 35%" }, memories: [p("smiling-bride"), p("dress-detail"), p("rings-2")] },
  elegant: { motif: "deco", cover: { src: p("indian-couple"), focus: "50% 30%" }, memories: [p("necklace-moment"), p("rings"), p("bless-couple")] },
  marquee: { motif: "deco", cover: { src: p("couple-path"), focus: "50% 50%" }, memories: [p("garden-couple"), p("rings"), p("henna-hand")] },
  kraft: { motif: "kraft", cover: { src: p("zinnias"), focus: "50% 40%" }, memories: [p("couple-path"), p("henna-hand"), p("rings")] },
  minimal: { motif: "botanical", cover: { src: p("rings"), focus: "50% 50%" }, memories: [p("garden-couple"), p("dress-detail"), p("rings-2")] },
  vintage: { motif: "flourish", cover: { src: p("floral-decor"), focus: "50% 30%" }, memories: [p("dahlia-couple"), p("necklace-moment"), p("bouquet")] },
  waves: { motif: "waves", cover: { src: p("rings-2"), focus: "50% 60%" }, memories: [p("smiling-bride"), p("garden-couple"), p("bouquet")] },
  wanderlust: { motif: "travel", cover: { src: p("couple-path"), focus: "50% 50%" }, memories: [p("hawa-mahal"), p("mysore-palace"), p("laxmi-vilas")] },
  marigold: { motif: "marigold", cover: { src: p("mehndi-red"), focus: "50% 45%" }, memories: [p("henna-bangles"), p("bride-lehenga"), p("henna-hand")] },
  royal: { motif: "royal", cover: { src: p("hawa-mahal"), focus: "50% 30%" }, memories: [p("indian-couple"), p("necklace-moment"), p("mysore-palace")] },
};

const FALLBACK: DesignMedia = DESIGN_MEDIA.aquarelle;

export const mediaFor = (designId: string): DesignMedia => DESIGN_MEDIA[designId] ?? FALLBACK;
