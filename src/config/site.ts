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
  prices: {
    website: 599,
    invitation: 299,
    invitationOriginal: 499,
    digitalInvite: 1499,
  },
} as const;

export type NavLink = { label: string; href: string };

export const navGroups: { title: string; links: NavLink[] }[] = [
  {
    title: "Studios",
    links: [
      { label: "Cards", href: "/cards" },
      { label: "Websites", href: "/websites/create" },
      { label: "Invitations", href: "/invitations" },
    ],
  },
];

export type ExploreIcon = "about" | "contact" | "privacy" | "terms" | "refund";

/** Plain links after the studios in the menu. */
export const navLinks: NavLink[] = [
  { label: "Pricing", href: "/#pricing" },
  { label: "Blogs", href: "/blog" },
];

/** The "Explore" section of the menu (with icons) and of the footer. */
export const exploreLinks: (NavLink & { icon: ExploreIcon })[] = [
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
      { label: "Blogs", href: "/blog" },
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
