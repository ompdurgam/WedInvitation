export const siteConfig = {
  name: "WedInvitation",
  /** Shown on invitation watermarks. */
  domain: "wedinvitation.in",
  tagline: "Thoughtful tools for planning a wedding without the chaos.",
  email: "hello@example.com",
  /** Legal name and address shown on the policy and contact pages. Fill in before going live. */
  legalName: "WedInvitation",
  address: "",
  /** Social profiles; empty ones are hidden. */
  instagram: "",
  facebook: "",
  // WhatsApp number in international format without "+", e.g. "919876543210"
  whatsapp: "",
  /** Stamp the logo (top-left) and website address (bottom-right) on invitation cards. */
  watermark: true,
  /**
   * Prices in rupees, already after the launch discount. The struck-through
   * "was" price shown next to each is worked out from discountPercent.
   */
  prices: {
    discountPercent: 30,
    card: 0,
    invitation: 299,
    website: 499,
    /** Website + digital invitation (the card is free anyway). */
    combo: 649,
  },
} as const;

/** The price before the launch discount, e.g. 299 → 427 at 30% off. */
export function fullPrice(price: number): number {
  return Math.round(price / (1 - siteConfig.prices.discountPercent / 100));
}

/** "Free" for 0, otherwise "₹299". */
export function priceLabel(price: number): string {
  return price === 0 ? "Free" : `₹${price}`;
}

export type NavLink = { label: string; href: string };

export type NavIcon =
  | "card" | "website" | "invitation" | "pricing"
  | "about" | "contact" | "privacy" | "terms" | "refund";

/** Main menu links. The icon and hint show only in the phone menu. */
export const navLinks: (NavLink & { icon: NavIcon; hint: string })[] = [
  { label: "Cards", href: "/cards", icon: "card", hint: "Free to download" },
  { label: "Websites", href: "/websites/create", icon: "website", hint: "Your own site" },
  { label: "Invitations", href: "/invitations", icon: "invitation", hint: "Animated invites" },
  { label: "Pricing", href: "/#pricing", icon: "pricing", hint: "30% launch offer" },
];

/** The "Explore" section of the menu (with icons) and of the footer. */
export const exploreLinks: (NavLink & { icon: NavIcon })[] = [
  { label: "About Us", href: "/about", icon: "about" },
  { label: "Contact Us", href: "/contact", icon: "contact" },
  { label: "Privacy Policy", href: "/privacy-policy", icon: "privacy" },
  { label: "Terms & Conditions", href: "/terms", icon: "terms" },
  { label: "Refund Policy", href: "/refund-policy", icon: "refund" },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Studios",
    links: [
      { label: "Cards", href: "/cards" },
      { label: "Wedding websites", href: "/websites/create" },
      { label: "Invitations", href: "/invitations" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
];
