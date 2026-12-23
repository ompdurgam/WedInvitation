import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `${siteConfig.name} makes wedding websites, animated invitations and invitation cards for Indian weddings.`,
};

export default function AboutPage() {
  return (
    <ProsePage
      eyebrow="About us"
      title="Made for Indian weddings, made for phones"
      lead={`${siteConfig.name} helps couples share their wedding beautifully: a wedding website, an animated digital invitation and a printable card, all ready in minutes from a phone.`}
    >
      <h2>Why we built it</h2>
      <p>
        Indian weddings run over several days, with many events, venues and guests who mostly open everything on their
        phones, usually on WhatsApp. Paper cards get lost, and long forwarded messages get buried. We wanted one place
        where every guest can find the schedule, the venue on a map, the dress code and a way to RSVP.
      </p>

      <h2>What we make</h2>
      <ul>
        <li><strong><Link href="/websites/create">Wedding websites</Link>:</strong> your story, events, family, gallery, venue, RSVP and shagun details at one link.</li>
        <li><strong><Link href="/invitations">Digital invitations</Link>:</strong> an envelope that opens into your invitation, with music, a countdown and RSVP.</li>
        <li><strong><Link href="/cards">Invitation cards</Link>:</strong> printable and WhatsApp-ready cards in 8 Indian languages.</li>
      </ul>

      <h2>For every tradition</h2>
      <p>
        We design for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings, with blessings, ceremony names
        and artwork that respect each tradition.
      </p>

      <h2>Your data stays yours</h2>
      <p>
        We only collect what is needed to make your pages, never sell your information, and you can ask us to delete it
        at any time. Read our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

      <h2>Talk to us</h2>
      <p>
        Questions, ideas or a design you&apos;d love to see? <Link href="/contact">Contact us</Link>.
      </p>
    </ProsePage>
  );
}
