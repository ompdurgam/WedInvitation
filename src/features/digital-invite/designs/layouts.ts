/**
 * How each design arranges its content, on top of its colours and fonts.
 * The renderer puts these on the root as data-* attributes; styles/layouts.css draws each option.
 */
export type InviteLayout = {
  /** fade: photo fading into the page · overlay: names on the photo · arch: photo in an arch window ·
   *  frame: photo in a fine double frame · split: names first, round photo · polaroid: tilted photo print */
  hero: "fade" | "overlay" | "arch" | "frame" | "split" | "polaroid";
  /** script: big lettering · caps: spaced capitals · rule: lines either side · numbered: 01, 02… · badge: pill */
  title: "script" | "caps" | "rule" | "numbered" | "badge";
  /** grid: icons in two columns · timeline: line with stops · list: rows with times on the right */
  itinerary: "grid" | "timeline" | "list";
  /** grid: big photo + two · polaroid: tilted prints · strip: swipe sideways · mosaic: tiled */
  memories: "grid" | "polaroid" | "strip" | "mosaic";
  /** boxes · circles · inline: big numbers with colons · flip: dark tiles like a flip clock */
  countdown: "boxes" | "circles" | "inline" | "flip";
};

const L = (hero: InviteLayout["hero"], title: InviteLayout["title"], itinerary: InviteLayout["itinerary"], memories: InviteLayout["memories"], countdown: InviteLayout["countdown"]): InviteLayout =>
  ({ hero, title, itinerary, memories, countdown });

export const DESIGN_LAYOUTS: Record<string, InviteLayout> = {
  aquarelle: L("fade", "script", "grid", "grid", "boxes"),
  lineart: L("frame", "rule", "timeline", "mosaic", "inline"),
  canvas: L("arch", "script", "list", "polaroid", "circles"),
  winter: L("overlay", "caps", "grid", "strip", "flip"),
  classic: L("split", "rule", "list", "grid", "inline"),
  coquette: L("fade", "badge", "timeline", "polaroid", "circles"),
  elegant: L("overlay", "caps", "list", "mosaic", "flip"),
  marquee: L("overlay", "badge", "timeline", "strip", "flip"),
  kraft: L("polaroid", "script", "list", "polaroid", "boxes"),
  minimal: L("split", "numbered", "list", "mosaic", "inline"),
  vintage: L("fade", "rule", "grid", "polaroid", "circles"),
  waves: L("fade", "caps", "timeline", "strip", "circles"),
  wanderlust: L("polaroid", "numbered", "timeline", "strip", "flip"),
  marigold: L("arch", "badge", "grid", "mosaic", "circles"),
  royal: L("fade", "script", "list", "grid", "flip"),
  // faith designs
  shubh: L("arch", "badge", "timeline", "polaroid", "flip"),
  mandap: L("overlay", "rule", "grid", "mosaic", "circles"),
  saptapadi: L("split", "caps", "timeline", "strip", "inline"),
  banarasi: L("frame", "rule", "list", "mosaic", "flip"),
  mehendi: L("polaroid", "script", "grid", "polaroid", "circles"),
  noor: L("arch", "caps", "list", "grid", "flip"),
  anand: L("overlay", "numbered", "timeline", "strip", "boxes"),
  grace: L("frame", "script", "timeline", "polaroid", "inline"),
  jinendra: L("split", "rule", "list", "mosaic", "circles"),
  padma: L("arch", "caps", "grid", "strip", "inline"),
  lagan: L("fade", "badge", "list", "polaroid", "circles"),
  // winter collection
  celestial: L("arch", "caps", "timeline", "strip", "flip"),
  boho: L("arch", "script", "list", "polaroid", "circles"),
  haveli: L("frame", "badge", "grid", "mosaic", "boxes"),
  velvet: L("overlay", "rule", "list", "grid", "flip"),
  manuscript: L("frame", "numbered", "timeline", "polaroid", "inline"),
  wisteria: L("fade", "script", "timeline", "mosaic", "circles"),
  kasavu: L("split", "rule", "list", "strip", "boxes"),
  qamar: L("frame", "rule", "timeline", "mosaic", "inline"),
};

export const layoutFor = (designId: string): InviteLayout => DESIGN_LAYOUTS[designId] ?? DESIGN_LAYOUTS.aquarelle;
