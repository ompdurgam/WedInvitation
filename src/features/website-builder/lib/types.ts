export type ThemeKey = "classic" | "royal" | "botanical";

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
  photo: string; // URL or data URL, optional
};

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

/** Sections in the order guests see them (the site's flow). */
export const SECTION_ORDER = [
  "welcome",
  "couple",
  "story",
  "prewedding",
  "countdown",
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
  // thank you
  thanks: string;
  /** sections the couple switched off */
  hidden: SectionKey[];
};
