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
  shubh: { motif: "kalash", cover: { src: p("indian-couple"), focus: "50% 30%" }, memories: [p("bride-lehenga"), p("henna-bangles"), p("necklace-moment")] },
  mandap: { motif: "marigold", cover: { src: p("bless-couple"), focus: "50% 40%" }, memories: [p("mehndi-red"), p("floral-decor"), p("henna-hand")] },
  saptapadi: { motif: "diya", cover: { src: p("necklace-moment"), focus: "50% 40%" }, memories: [p("indian-couple"), p("rings"), p("henna-bangles")] },
  banarasi: { motif: "paisley", cover: { src: p("bride-lehenga"), focus: "50% 30%" }, memories: [p("necklace-moment"), p("henna-hand"), p("laxmi-vilas")] },
  mehendi: { motif: "paisley", cover: { src: p("henna-hand"), focus: "50% 50%" }, memories: [p("mehndi-red"), p("henna-bangles"), p("zinnias")] },
  noor: { motif: "crescent", cover: { src: p("floral-decor"), focus: "50% 40%" }, memories: [p("rings-2"), p("bouquet"), p("mysore-palace")] },
  anand: { motif: "ikonkar", cover: { src: p("couple-path"), focus: "50% 45%" }, memories: [p("bride-lehenga"), p("rings"), p("floral-decor")] },
  grace: { motif: "doves", cover: { src: p("garden-couple"), focus: "45% 40%" }, memories: [p("rings-2"), p("bouquet"), p("smiling-bride")] },
  jinendra: { motif: "lotus", cover: { src: p("zinnias"), focus: "50% 40%" }, memories: [p("floral-decor"), p("rings"), p("henna-hand")] },
  padma: { motif: "lotus", cover: { src: p("dahlia-couple"), focus: "50% 30%" }, memories: [p("zinnias"), p("rings-2"), p("couple-path")] },
  lagan: { motif: "florals", cover: { src: p("bouquet"), focus: "50% 35%" }, memories: [p("dahlia-couple"), p("dress-detail"), p("rings")] },
  celestial: { motif: "stars", cover: { src: p("rings-2"), focus: "50% 55%" }, memories: [p("couple-path"), p("rings"), p("bouquet")] },
  boho: { motif: "botanical", cover: { src: p("zinnias"), focus: "50% 45%" }, memories: [p("garden-couple"), p("bouquet"), p("dress-detail")] },
  haveli: { motif: "royal", cover: { src: p("hawa-mahal"), focus: "50% 35%" }, memories: [p("bride-lehenga"), p("laxmi-vilas"), p("henna-bangles")] },
  velvet: { motif: "deco", cover: { src: p("necklace-moment"), focus: "50% 35%" }, memories: [p("indian-couple"), p("rings"), p("floral-decor")] },
  manuscript: { motif: "flourish", cover: { src: p("dress-detail"), focus: "50% 40%" }, memories: [p("couple-path"), p("rings-2"), p("bouquet")] },
  wisteria: { motif: "florals", cover: { src: p("smiling-bride"), focus: "50% 25%" }, memories: [p("bouquet"), p("floral-decor"), p("dahlia-couple")] },
  kasavu: { motif: "kalash", cover: { src: p("indian-couple"), focus: "50% 30%" }, memories: [p("henna-hand"), p("necklace-moment"), p("mysore-palace")] },
  qamar: { motif: "crescent", cover: { src: p("bouquet"), focus: "50% 35%" }, memories: [p("rings"), p("floral-decor"), p("henna-bangles")] },
  royal: { motif: "royal", cover: { src: p("hawa-mahal"), focus: "50% 30%" }, memories: [p("indian-couple"), p("necklace-moment"), p("mysore-palace")] },
};

const FALLBACK: DesignMedia = DESIGN_MEDIA.aquarelle;

export const mediaFor = (designId: string): DesignMedia => DESIGN_MEDIA[designId] ?? FALLBACK;
