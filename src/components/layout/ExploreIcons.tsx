import type { NavIcon } from "@/config/site";

const paths: Record<NavIcon, React.ReactNode> = {
  // Cards: a card with a heart
  card: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M12 15.5s-3.5-2.1-3.5-4.4A1.9 1.9 0 0 1 12 10a1.9 1.9 0 0 1 3.5 1.1c0 2.3-3.5 4.4-3.5 4.4Z" />
    </>
  ),
  // Websites: a browser window
  website: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
      <path d="M6.5 6.5h.01M9 6.5h.01" />
    </>
  ),
  // Invitations: an envelope
  invitation: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </>
  ),
  // Pricing: a rupee coin
  pricing: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 8h6M9 10.5h6M10.5 8c2.4 0 2.4 3.5 0 3.5H9l4 4.5" />
    </>
  ),
  // About Us: an "i" in a circle
  about: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.5h.01" />
    </>
  ),
  // Contact Us: a speech bubble
  contact: (
    <>
      <path d="M21 12a8 8 0 0 1-11.7 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </>
  ),
  // Privacy Policy: a shield with a lock
  privacy: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
      <rect x="9" y="11" width="6" height="5" rx="1" />
      <path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" />
    </>
  ),
  // Terms & Conditions: a document with lines
  terms: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 12.5h7M8.5 16h7" />
    </>
  ),
  // Refund Policy: a rupee sign inside a "money back" arrow
  refund: (
    <>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
      <path d="M3.5 3.5V8H8" />
      <path d="M9.5 8.5h5M9.5 11h5M11 8.5c2.4 0 2.4 3.5 0 3.5H9.5l4 4" />
    </>
  ),
};

/** Small outline icons for the menu links. Decorative: the link text names them. */
export function ExploreIconSvg({ name }: { name: NavIcon }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
