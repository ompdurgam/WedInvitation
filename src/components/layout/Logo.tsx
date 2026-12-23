import Image from "next/image";
import Link from "next/link";

/** Brand mark (phone + paper plane, from /public/brand) with the WedInvitation wordmark. */
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="WedInvitation home">
      <Image className="logo-mark" src="/brand/mark.png" alt="" width={191} height={179} />
      <span className="logo-text">Wed<em>Invitation</em></span>
    </Link>
  );
}
