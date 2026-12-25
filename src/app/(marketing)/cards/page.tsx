import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { Petals } from "@/components/motion";
import { JsonLd, serviceLd } from "@/components/seo/JsonLd";
import { InvitationStudio, TEMPLATES, cardAlternates } from "@/features/invitation-cards";
import { LanguageLinks } from "./LanguageLinks";
import styles from "./cards.module.css";

const base = pageMetadata({
  title: "Free Wedding Invitation Card Maker",
  description: `Design a wedding invitation card online, free. ${TEMPLATES.length} designs for every Indian tradition, in 10 languages. Download for WhatsApp or as a printable PDF.`,
  path: "/cards",
});
export const metadata: Metadata = { ...base, alternates: { canonical: "/cards", languages: cardAlternates() } };

export default function CardsPage() {
  return (
    <>
      <JsonLd data={serviceLd({ name: "Wedding invitation card maker", description: "Free wedding invitation cards in 10 languages, as a WhatsApp image or printable PDF.", path: "/cards", price: 0 })} />
      <section className={styles.hero}>
        <Petals />
        <div className={styles.heroInner} data-rise>
          <p className="eyebrow" style={{ justifyContent: "center" }}>Invitation Card Studio</p>
          <h1>Design your wedding invitation <em>in minutes</em></h1>
          <p className={styles.heroLead}>
            Free to download as a WhatsApp image or printable PDF, in 10 languages.
          </p>
          <p className={styles.heroNote}>
            Want it to move? <Link href="/invitations" className={styles.inlineLink}>See animated invitations</Link>
          </p>
        </div>
      </section>

      <InvitationStudio />

      <LanguageLinks />
    </>
  );
}
