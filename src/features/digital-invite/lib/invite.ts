import type { IconName, InviteData } from "./types";

export type { IconName };

let n = 0;
const id = () => `s${++n}`;

/** Sample content: used by the demos and as the starting point of a new invitation. */
export function defaultInviteData(design = "aquarelle", color = ""): InviteData {
  return {
    design,
    color,
    opening: "",
    one: "Ananya",
    two: "Kabir",
    date: "2027-02-14T16:30",
    whatsapp: "",
    cover: "",
    quote1: "Love is the one thing that grows when it is shared",
    quote2: "Having you with us will make this day even more special",
    places: [
      { id: id(), title: "Ceremony", name: "Shri Jagdish Temple", address: "Jagdish Chowk, Old City\nUdaipur 313001", time: "4:30 PM", maps: "Jagdish Temple Udaipur" },
      { id: id(), title: "Reception", name: "The Lakeside Lawns", address: "Fateh Sagar Road\nUdaipur 313004", time: "8:00 PM", maps: "Fateh Sagar Udaipur" },
    ],
    dressTitle: "Festive",
    dressText: "Bright, celebratory Indian wear. Red is reserved for the bride; every other colour is welcome!",
    shuttleIntro: "We've arranged a shuttle so the trip from the temple to the reception is easy.",
    shuttle: [
      { id: id(), label: "Going", route: "Temple → Lakeside Lawns", time: "7:30 PM", maps: "Jagdish Temple Udaipur" },
      { id: id(), label: "Return", route: "Lakeside Lawns → City Centre", time: "1:00 AM", maps: "Udaipur City Centre" },
    ],
    staysIntro: "A few places to stay close to the celebrations.",
    hotels: [
      { id: id(), name: "Haveli Pichola", phone: "+91 00000 00000", maps: "Lake Pichola Udaipur" },
      { id: id(), name: "Garden Retreat", phone: "+91 00000 00000", maps: "Fateh Sagar Udaipur" },
    ],
    itinerary: [
      { id: id(), time: "16:30h", label: "Ceremony", icon: "ceremony" },
      { id: id(), time: "19:00h", label: "Cocktail", icon: "cocktail" },
      { id: id(), time: "20:00h", label: "Dinner", icon: "dinner" },
      { id: id(), time: "21:30h", label: "Party", icon: "party" },
    ],
    memories: [
      { id: id(), src: "", caption: "2019" },
      { id: id(), src: "", caption: "2022" },
      { id: id(), src: "", caption: "2026" },
    ],
    giftText: "Your presence is the best gift. If you'd like to give shagun, you can use UPI or a bank transfer.",
    upi: "ananya.kabir@upi",
    holder: "Ananya Mehta",
    account: "XXXX XXXX XXXX 1234",
    albumUrl: "https://photos.google.com/",
    albumCode: "AK-2027",
    hidden: [],
  };
}

/** The sample couple, for demo page titles. */
export const invite = defaultInviteData();

/** "2027-02-14T16:30" → "— 14 · 02 · 2027 —" */
export function dateLabel(date: string): string {
  const [d] = date.split("T");
  const [y, m, day] = (d ?? "").split("-");
  return y && m && day ? `— ${day} · ${m} · ${y} —` : "";
}

/** Countdown target with India's offset, so every guest counts down to the same moment. */
export const dateWithOffset = (date: string) => (date.length === 16 ? `${date}:00+05:30` : date);

export const initials = (a: string, b: string) => `${a.trim()[0] ?? ""}&${b.trim()[0] ?? ""}`.toUpperCase();

export const mapsUrl = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;
export const qrUrl = (data: string) => `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(data)}`;
