/** All content for the demo digital invitation. Edit this file (or load it from a CMS/database) to customise it. */
export const invite = {
  couple: { one: "Ananya", two: "Kabir", initials: "A&K" },
  date: "2027-02-14T16:30:00+05:30",
  dateLabel: "— 14 · 02 · 2027 —",
  whatsapp: "", // e.g. "919876543210"; leave blank for a generic WhatsApp share
  // Put your own photos in /public/invites/... and reference them here. Empty strings show placeholders.
  cover: "",
  quotes: ["Love is the one thing that grows when it is shared", "Having you with us will make this day even more special"],
  places: [
    { title: "Ceremony", name: "Shri Jagdish Temple", lines: ["Jagdish Chowk, Old City", "Udaipur 313001"], time: "4:30 PM", maps: "Jagdish Temple Udaipur" },
    { title: "Reception", name: "The Lakeside Lawns", lines: ["Fateh Sagar Road", "Udaipur 313004"], time: "8:00 PM", maps: "Fateh Sagar Udaipur" },
  ],
  dressCode: {
    title: "Festive",
    text: "Bright, celebratory Indian wear. Red is reserved for the bride; every other colour is welcome!",
  },
  shuttle: {
    intro: "We've arranged a shuttle so the trip from the temple to the reception is easy.",
    stops: [
      { label: "Going", route: "Temple → Lakeside Lawns", time: "7:30 PM", maps: "Jagdish Temple Udaipur" },
      { label: "Return", route: "Lakeside Lawns → City Centre", time: "1:00 AM", maps: "Udaipur City Centre" },
    ],
  },
  stays: {
    intro: "A few places to stay close to the celebrations.",
    hotels: [
      { name: "Haveli Pichola", phone: "+91 00000 00000", maps: "Lake Pichola Udaipur" },
      { name: "Garden Retreat", phone: "+91 00000 00000", maps: "Fateh Sagar Udaipur" },
    ],
  },
  itinerary: [
    { time: "16:30h", label: "Ceremony", icon: "ceremony" },
    { time: "19:00h", label: "Cocktail", icon: "cocktail" },
    { time: "20:00h", label: "Dinner", icon: "dinner" },
    { time: "21:30h", label: "Party", icon: "party" },
  ],
  memories: [
    { src: "", caption: "2019" },
    { src: "", caption: "2022" },
    { src: "", caption: "2026" },
  ],
  gift: {
    text: "Your presence is the best gift. If you'd like to give shagun, you can use UPI or a bank transfer.",
    upi: "ananya.kabir@upi",
    holder: "Ananya Mehta",
    account: "XXXX XXXX XXXX 1234",
  },
  album: { url: "https://photos.google.com/", code: "AK-2027" },
} as const;

export type IconName = "ceremony" | "cocktail" | "dinner" | "party";

export const mapsUrl = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;
export const qrUrl = (data: string) => `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(data)}`;
