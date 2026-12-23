import Link from "next/link";

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="WedInvitation home">
      <span className="logo-mark" aria-hidden>W</span>
      <span className="logo-text">Wed<em>Invitation</em></span>
    </Link>
  );
}
