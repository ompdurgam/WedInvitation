/**
 * Blog posts. Add a post by adding an entry here: it appears on /blog and at /blog/<slug>.
 * Body blocks keep posts as plain data (no HTML), so they are always safely escaped.
 */
export type Block = { h: string } | { p: string } | { list: string[] };

export type Post = {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  minutes: number;
  tag: string;
  body: Block[];
};

export const POSTS: Post[] = [
  {
    slug: "card-website-or-digital-invitation",
    title: "Card, website or digital invitation: which do you need?",
    description: "What each one is for, and how couples usually combine them.",
    date: "2026-12-20",
    minutes: 4,
    tag: "Getting started",
    body: [
      { p: "Most couples send more than one thing. Here is what each is best at, so you can pick what your wedding needs." },
      { h: "Invitation card" },
      { p: "A designed card image for WhatsApp, or a PDF for printing. It is the quickest way to announce the wedding, and perfect for elders who prefer something familiar." },
      { list: ["Best for: the first announcement, printing, family groups", "Includes: names, families, date, venue, in 8 Indian languages"] },
      { h: "Digital invitation" },
      { p: "A link that opens like an envelope into your invitation, with music, a countdown, venues on the map, the itinerary and RSVP. It feels special and works on every phone." },
      { list: ["Best for: inviting guests personally on WhatsApp", "Includes: countdown, maps, dress code, RSVP, gift details"] },
      { h: "Wedding website" },
      { p: "Your wedding's home on the internet: your story, every event, family, gallery, travel tips and RSVP. Guests come back to it again and again as the day gets closer." },
      { list: ["Best for: multi-day weddings, guests travelling from far, lots of details", "Includes: love story, events by day, family, gallery, Pic of the day, your own pages"] },
      { h: "A popular combination" },
      { p: "Send the card to family groups first, the digital invitation to each guest, and share the wedding website for everything else. All three use the same names and date, and the website and invitation share one easy address." },
    ],
  },
  {
    slug: "wedding-invitation-wording",
    title: "Wedding invitation wording for every tradition",
    description: "Simple, respectful wording you can copy for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings.",
    date: "2026-12-16",
    minutes: 5,
    tag: "Wording",
    body: [
      { p: "Good wording is warm, clear and tells guests exactly where and when to be. Start from these and make them your own." },
      { h: "The basic order" },
      { list: ["A blessing or invocation (optional)", "Who is inviting: the couple or their families", "The couple's names", "The ceremony, date and time", "The venue, with a map link", "A line asking guests to reply"] },
      { h: "Hindu" },
      { p: "॥ श्री गणेशाय नमः ॥ Mr. & Mrs. Sharma request the honour of your presence at the wedding of their daughter Ananya with Kabir, on Saturday, 14 February 2027, at 7 pm." },
      { h: "Muslim" },
      { p: "Bismillah ir-Rahman ir-Rahim. With the blessings of Allah, we invite you to the Nikah of Ayesha and Imran on Friday, 12 March 2027, after Asr prayers." },
      { h: "Sikh" },
      { p: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ. With the grace of Waheguru, we invite you to the Anand Karaj of Simran and Arjun at Gurdwara Sahib on Sunday, 4 April 2027, at 10 am." },
      { h: "Christian" },
      { p: "Together with their families, Grace and Daniel invite you to celebrate their Holy Matrimony at St. Mary's Church on Saturday, 8 May 2027, at 4 pm." },
      { h: "Jain, Buddhist and Parsi" },
      { p: "Open with “Jai Jinendra”, the Triple Gem, or “Ushta Te” respectively, then follow the same order. Keep the ceremony name your family uses, such as Lagan for a Parsi wedding." },
      { h: "Tips" },
      { list: ["Write dates in full: 'Saturday, 14 February 2027'", "Add the time each event starts, not when it ends", "Check spellings of every name with both families", "Use a map link instead of describing the route"] },
    ],
  },
  {
    slug: "rsvp-on-whatsapp",
    title: "How to collect RSVPs on WhatsApp without the chaos",
    description: "Get clear replies and an accurate headcount, without chasing every guest.",
    date: "2026-12-10",
    minutes: 3,
    tag: "Guests",
    body: [
      { p: "Most Indian guests reply on WhatsApp anyway. The trick is to make every reply look the same, so counting is easy." },
      { h: "Use a ready-made reply" },
      { p: "Our RSVP form fills in a WhatsApp message for the guest: their name, whether they're coming, how many people and which events. They just press send, and every reply arrives in the same format." },
      { h: "Set an RSVP date" },
      { p: "Ask for replies about three to four weeks before the wedding. That gives you time to confirm numbers with the caterer and venue." },
      { h: "Ask only what you need" },
      { list: ["Coming or not", "Number of guests", "Which events (for multi-day weddings)", "Dietary needs, if your menu depends on it"] },
      { h: "Follow up kindly" },
      { p: "A week before the RSVP date, share your wedding website link again with a friendly reminder. Guests who haven't replied often just forgot." },
    ],
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug) ?? null;

export const formatPostDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
