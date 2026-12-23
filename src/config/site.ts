export const siteConfig = {
  name: "WedInvitation",
  /** Shown on invitation watermarks. */
  domain: "wedinvitation.in",
  tagline: "Thoughtful tools for planning a wedding without the chaos.",
  email: "hello@example.com",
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
      { label: "Invitations", href: "/invitations" },
      { label: "Websites", href: "/websites/create" },
      { label: "Digital invites", href: "/digital-invitations" },
    ],
  },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Planners",
    links: [
      { label: "Planner Kit", href: "#" },
      { label: "Budget Tracker", href: "#" },
      { label: "Guest List", href: "#" },
      { label: "Gift Tracker", href: "#" },
    ],
  },
  {
    title: "Studios",
    links: [
      { label: "Invitation cards", href: "/invitations" },
      { label: "Wedding websites", href: "/websites/create" },
      { label: "Digital invites", href: "/digital-invitations" },
      { label: "Pricing", href: "#" },
    ],
  },
  {
    title: "Free tools",
    links: [
      { label: "Checklist", href: "#" },
      { label: "Budget calculator", href: "#" },
      { label: "Hashtag generator", href: "#" },
      { label: "Vow writer", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Contact", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Refunds", href: "#" },
    ],
  },
];
