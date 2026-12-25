/** Everything a couple can edit on their digital invitation. Stored as JSONB in sites.content. */
export type IconName = "ceremony" | "cocktail" | "dinner" | "party";

export type InvitePlace = { id: string; title: string; name: string; address: string; time: string; maps: string };
export type ShuttleStop = { id: string; label: string; route: string; time: string; maps: string };
export type Hotel = { id: string; name: string; phone: string; maps: string };
export type ItineraryItem = { id: string; time: string; label: string; icon: IconName };
export type Memory = { id: string; src: string; caption: string };

export type InviteData = {
  /** design + colour from the catalogue, e.g. "aquarelle" + "blush" */
  design: string;
  color: string;
  /** opening animation (see designs/types.ts OPENINGS); empty uses the design's own */
  opening: string;
  one: string;
  two: string;
  /** whose name `one` is; `two` is the other. Missing on older invitations: the bride. */
  firstRole?: "bride" | "groom";
  /** local date and time of the wedding, "YYYY-MM-DDTHH:mm" (India time) */
  date: string;
  /** WhatsApp number that receives RSVPs, digits only, e.g. "919876543210" */
  whatsapp: string;
  /** cover photo (data URL or /path); empty uses the design's photo */
  cover: string;
  quote1: string;
  quote2: string;
  places: InvitePlace[];
  dressTitle: string;
  dressText: string;
  shuttleIntro: string;
  shuttle: ShuttleStop[];
  staysIntro: string;
  hotels: Hotel[];
  itinerary: ItineraryItem[];
  memories: Memory[];
  giftText: string;
  upi: string;
  holder: string;
  account: string;
  albumUrl: string;
  albumCode: string;
  /** sections the couple switched off */
  hidden: InviteSection[];
};

export const INVITE_SECTIONS = ["dress", "shuttle", "stays", "rsvp", "itinerary", "memories", "gift", "album"] as const;
export type InviteSection = (typeof INVITE_SECTIONS)[number];
export const INVITE_SECTION_LABELS: Record<InviteSection, string> = {
  dress: "Dress code",
  shuttle: "Shuttle",
  stays: "Stay",
  rsvp: "Attendance (RSVP)",
  itinerary: "Itinerary",
  memories: "Our memories",
  gift: "Gift",
  album: "Photo album",
};
