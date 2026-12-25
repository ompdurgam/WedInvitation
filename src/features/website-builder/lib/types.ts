export type ThemeKey = "classic" | "royal" | "botanical" | "blush" | "coastal" | "lavender";

export type SiteTheme = {
  name: string;
  desc: string;
  /** three swatch dots shown on the theme card */
  dots: [string, string, string];
  /** page background and text */
  bg: string;
  fg: string;
  muted: string;
  accent: string;
  /** hero background (gradient layers) and hero text colour */
  hero: string;
  heroFg: string;
  card: string;
};

export type WeddingEvent = {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  venue: string;
  /** what to wear for this event, e.g. "Yellow & white" */
  dress: string;
};

/** One step of the love-story timeline (how we met, first date, engagement…). */
export type Milestone = {
  id: string;
  when: string; // free text: "June 2019"
  title: string;
  text: string;
  /** up to MAX_STORY_PHOTOS photos (URL or data URL); several show as a swipeable stack */
  photos: string[];
};

export const MAX_STORY_PHOTOS = 4;

export const GALLERY_STYLES = ["stack", "grid"] as const;
export type GalleryStyle = (typeof GALLERY_STYLES)[number];

/** Older sites stored one `photo` per moment: move it into `photos`. */
export function upgradeMilestone(m: Milestone & { photo?: unknown }): Milestone {
  const { photo, ...rest } = m;
  const photos = Array.isArray(m.photos) ? m.photos : typeof photo === "string" && photo ? [photo] : [];
  return { ...rest, photos };
}

export type Partner = {
  name: string;
  bio: string;
  photo: string;
  /** e.g. "Daughter of Mrs. Meera & Mr. Rajesh Mehta" */
  parents: string;
};

export type FamilyMember = {
  id: string;
  side: "p1" | "p2";
  name: string;
  relation: string;
};

export type Wish = { id: string; name: string; text: string };

/** A page the couple adds themselves (e.g. "Things to do in Udaipur"); shown as its own tab. */
export type CustomPage = {
  id: string;
  /** tab label and page heading */
  title: string;
  /** optional small line above the heading */
  subtitle: string;
  /** free text; a blank line starts a new paragraph */
  text: string;
  photos: string[];
  /** optional button, e.g. a playlist or hashtag link */
  linkLabel: string;
  linkUrl: string;
};

export const MAX_CUSTOM_PAGES = 6;

/** One "Pic of the day" photo; the site shows one a day until the wedding. */
export type DailyPic = { photo: string; caption: string };
export const MAX_DAILY_PICS = 7;

/** Sections in the order guests see them (the site's flow). */
export const SECTION_ORDER = [
  "welcome",
  "couple",
  "story",
  "prewedding",
  "countdown",
  "picofday",
  "events",
  "family",
  "gallery",
  "venue",
  "dress",
  "rsvp",
  "wishes",
  "gifts",
] as const;

export type SectionKey = (typeof SECTION_ORDER)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  welcome: "Welcome",
  couple: "Meet the couple",
  story: "Love story",
  prewedding: "Pre-wedding",
  countdown: "Countdown",
  picofday: "Pic of the day",
  events: "Events & schedule",
  family: "Family",
  gallery: "Gallery",
  venue: "Venue & directions",
  dress: "Dress code",
  rsvp: "RSVP",
  wishes: "Wishes",
  gifts: "Shagun & gifts",
};

export type SiteData = {
  theme: ThemeKey;
  // hero / invitation
  p1: string;
  p2: string;
  /** whose name p1 is; p2 is the other. Missing on older pages: the bride. */
  firstRole?: "bride" | "groom";
  date: string; // main wedding day, YYYY-MM-DD
  city: string;
  cover: string;
  // welcome
  welcome: string;
  blessing: string;
  // meet the couple
  partner1: Partner;
  partner2: Partner;
  // love story
  story: string;
  milestones: Milestone[];
  // pre-wedding
  preweddingPhotos: string[];
  preweddingVideo: string;
  // events & schedule
  events: WeddingEvent[];
  // family
  family: FamilyMember[];
  // gallery
  gallery: string[];
  /** how the gallery shows its photos: a swipeable stack of cards, or a plain grid */
  galleryStyle: GalleryStyle;
  // venue & directions
  venueName: string;
  venueAddress: string;
  travel: string;
  // dress code
  dressCode: string;
  palette: string[];
  // rsvp
  wa: string;
  form: string;
  rsvpBy: string;
  // wishes
  wishes: Wish[];
  // gifts
  upi: string;
  registry: string;
  // pic of the day: up to 7 photos, one shown each day until the wedding (missing on older sites)
  picOfDay?: DailyPic[];
  // the couple's own pages, shown after the built-in sections (missing on older sites)
  customPages?: CustomPage[];
  // thank you
  thanks: string;
  /** sections the couple switched off */
  hidden: SectionKey[];
};
