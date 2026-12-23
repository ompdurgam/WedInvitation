import type { InviteData, InviteSection } from "./types";

/** The fields each switchable section shows. Nothing from a hidden section reaches guests. */
const SECTION_FIELDS: Record<InviteSection, (keyof InviteData)[]> = {
  dress: ["dressTitle", "dressText"],
  shuttle: ["shuttleIntro", "shuttle"],
  stays: ["staysIntro", "hotels"],
  rsvp: ["whatsapp"],
  itinerary: ["itinerary"],
  memories: ["memories"],
  gift: ["giftText", "upi", "holder", "account"],
  album: ["albumUrl", "albumCode"],
};

const EMPTY: Partial<InviteData> = {
  dressTitle: "", dressText: "", shuttleIntro: "", shuttle: [], staysIntro: "", hotels: [],
  whatsapp: "", itinerary: [], memories: [], giftText: "", upi: "", holder: "", account: "",
  albumUrl: "", albumCode: "",
};

/**
 * What a published invitation sends to a guest's browser: the couple's content with
 * every switched-off section emptied, so e.g. bank details of a hidden Gift section
 * never appear in the page's source.
 */
export function publicInviteData(data: InviteData): InviteData {
  const out: InviteData = { ...data };
  for (const section of data.hidden) {
    for (const field of SECTION_FIELDS[section] ?? []) {
      (out as Record<string, unknown>)[field] = EMPTY[field];
    }
  }
  return out;
}
