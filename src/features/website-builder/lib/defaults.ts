import type { SiteData } from "./types";

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Sample photos bundled with the app (CC0 / public domain, see public/invites/photos/CREDITS.md). */
export const samplePhoto = (name: string) => `/invites/photos/${name}.webp`;

let counter = 0;
/** Stable-enough ids for list items created in the builder. */
export const newId = (prefix = "id") => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

/** A complete example wedding, dated a few months after `now`, so every section has content. */
export function defaultSiteData(now = new Date()): SiteData {
  const wedding = new Date(now);
  wedding.setMonth(wedding.getMonth() + 4);
  const day = (offset: number) => {
    const d = new Date(wedding);
    d.setDate(d.getDate() + offset);
    return iso(d);
  };

  return {
    theme: "royal",
    p1: "Ananya",
    p2: "Kabir",
    date: day(0),
    city: "Udaipur",
    cover: samplePhoto("couple-path"),

    welcome:
      "Two families, three days of celebration and one very long baraat. We would be honoured to have you with us as we begin our forever.",
    blessing: "With the blessings of our grandparents",

    partner1: {
      name: "Ananya Mehta",
      bio: "Architect, chai loyalist and the planner of every trip. Can't say no to a good sunset or a plate of pani puri.",
      photo: "",
      parents: "Daughter of Mrs. Meera & Mr. Rajesh Mehta",
    },
    partner2: {
      name: "Kabir Rao",
      bio: "Software engineer, weekend cricketer and coffee snob. Has been practising his baraat dance for a year.",
      photo: "",
      parents: "Son of Mrs. Lata & Mr. Vikram Rao",
    },

    story: "Every love story is beautiful, but ours is our favourite.",
    milestones: [
      { id: "m1", when: "March 2019", title: "How we met", text: "A friend's terrace party in Pune. Ananya was guarding the last samosa; Kabir asked for half.", photos: [] },
      { id: "m2", when: "That same night", title: "First conversation", text: "Chai versus coffee. It lasted four hours and neither of us changed sides.", photos: [] },
      { id: "m3", when: "April 2019", title: "First date", text: "Sunrise at Sinhagad Fort. Kabir forgot the snacks; Ananya never let him forget it.", photos: [samplePhoto("garden-couple"), samplePhoto("couple-path"), samplePhoto("zinnias")] },
      { id: "m4", when: "2019 – 2025", title: "Our journey", text: "Two cities, countless video calls, a rescued cat named Biscuit and one very patient set of parents.", photos: [] },
      { id: "m5", when: "December 2025", title: "The proposal", text: "On a houseboat in Alleppey, with a ring hidden in a chai cup. She said yes before he finished the question.", photos: [samplePhoto("rings"), samplePhoto("rings-2")] },
    ],

    preweddingPhotos: [samplePhoto("dahlia-couple"), samplePhoto("indian-couple"), samplePhoto("smiling-bride")],
    preweddingVideo: "",

    events: [
      { id: "e1", name: "Haldi", date: day(-2), time: "10:00", venue: "Lake Pichola Ghat", dress: "Shades of yellow" },
      { id: "e2", name: "Mehendi", date: day(-2), time: "16:00", venue: "Bagore Ki Haveli", dress: "Greens & florals" },
      { id: "e3", name: "Sangeet", date: day(-1), time: "19:00", venue: "City Palace Lawns", dress: "Indo-western, bring your dancing shoes" },
      { id: "e4", name: "Wedding", date: day(0), time: "18:30", venue: "Jagmandir Island Palace", dress: "Traditional Indian wear" },
      { id: "e5", name: "Reception", date: day(1), time: "20:00", venue: "The Lakeside Lawns", dress: "Formal / black tie" },
    ],

    family: [
      { id: "f1", side: "p1", name: "Meera & Rajesh Mehta", relation: "Parents" },
      { id: "f2", side: "p1", name: "Ishaan Mehta", relation: "Brother" },
      { id: "f3", side: "p1", name: "Kamla Devi", relation: "Grandmother" },
      { id: "f4", side: "p2", name: "Lata & Vikram Rao", relation: "Parents" },
      { id: "f5", side: "p2", name: "Riya Rao", relation: "Sister" },
      { id: "f6", side: "p2", name: "Arjun & Neha Rao", relation: "Uncle & Aunt" },
    ],

    picOfDay: [
      { photo: samplePhoto("bride-lehenga"), caption: "The outfit search is finally over." },
      { photo: samplePhoto("henna-bangles"), caption: "Bangles, bangles and more bangles." },
      { photo: samplePhoto("mehndi-red"), caption: "Mehendi trial: the colour came out dark!" },
      { photo: samplePhoto("floral-decor"), caption: "A sneak peek at the decor." },
      { photo: samplePhoto("necklace-moment"), caption: "Something old, something gold." },
      { photo: samplePhoto("bouquet"), caption: "Almost time. Pack your dancing shoes!" },
      { photo: samplePhoto("rings"), caption: "See you at the mandap." },
    ],

    galleryStyle: "stack",
    gallery: [
      samplePhoto("necklace-moment"),
      samplePhoto("henna-bangles"),
      samplePhoto("bride-lehenga"),
      samplePhoto("floral-decor"),
      samplePhoto("mehndi-red"),
      samplePhoto("bouquet"),
    ],

    venueName: "Jagmandir Island Palace",
    venueAddress: "Lake Pichola, Udaipur, Rajasthan 313001",
    travel:
      "Nearest airport: Maharana Pratap Airport (UDR), 25 km. Boats to the island leave from Rameshwar Ghat every 15 minutes from 5 pm. We've reserved rooms at Lake Pichola Hotel; mention our names when you book.",

    dressCode: "We'd love to see you in festive Indian wear. Each event has its own colours; see the schedule above.",
    palette: ["#f2c14e", "#8a1c3a", "#d98c5f", "#3f6b4a", "#f3e1c7"],

    wa: "",
    form: "",
    rsvpBy: day(-30),

    wishes: [
      { id: "w1", name: "Riya", text: "My brother finally found someone who laughs at his jokes. Welcome to the family, Ananya!" },
      { id: "w2", name: "Ishaan", text: "Kabir, you have no idea what you've signed up for. Congratulations to you both!" },
    ],

    upi: "",
    registry: "",

    thanks: "Thank you for being part of our story. We can't wait to celebrate with you!",
    hidden: [],
  };
}
