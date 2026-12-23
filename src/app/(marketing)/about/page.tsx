import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { ProsePage } from "@/components/content/ProsePage";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description: `${siteConfig.name} makes wedding websites, animated invitations and invitation cards for Indian weddings of every tradition.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <ProsePage
      eyebrow="About us"
      title="Made for Indian weddings, made for phones"
      lead="Wedding websites, animated invitations and cards, ready in minutes from your phone."
    >
      <h2>Why we built it</h2>
      <p>
        Indian weddings run over several days and venues, and guests open everything on WhatsApp. We wanted one link
        with the schedule, maps, dress code and RSVP.
      </p>

      <h2>What we make</h2>
      <ul>
        <li><strong><Link href="/websites/create">Wedding websites</Link>:</strong> your story, events, family, gallery, venue, RSVP and shagun details at one link.</li>
        <li><strong><Link href="/invitations">Digital invitations</Link>:</strong> an envelope that opens into your invitation, with music, a countdown and RSVP.</li>
        <li><strong><Link href="/cards">Invitation cards</Link>:</strong> printable and WhatsApp-ready cards in 10 languages.</li>
      </ul>

      <h2>For every tradition</h2>
      <p>
        We design for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings, with blessings, ceremony names
        and artwork that respect each tradition.
      </p>

      <h2>Your data stays yours</h2>
      <p>
        We collect only what your pages need, never sell it, and delete it when you ask. See our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

      <h2>Talk to us</h2>
      <p>
        Questions, ideas or a design you&apos;d love to see? <Link href="/contact">Contact us</Link>.
      </p>
    </ProsePage>
  );
}
