import type { Metadata } from "next";
import Link from "next/link";
import { Petals } from "@/components/motion";
import { InvitationStudio } from "@/features/invitation-cards";
import styles from "./cards.module.css";

export const metadata: Metadata = { title: "Wedding Invitation Card Maker" };

export default function CardsPage() {
  return (
    <>
      <section className={styles.hero}>
        <Petals />
        <div className={styles.heroInner} data-rise>
          <p className="eyebrow" style={{ justifyContent: "center" }}>Invitation Card Studio</p>
          <h1>Design your wedding invitation <em>in minutes</em></h1>
          <p className={styles.heroLead}>
            Free to download as a WhatsApp image or printable PDF, in 8 Indian languages.
          </p>
          <p className={styles.heroNote}>
            Want it to move? <Link href="/invitations" className={styles.inlineLink}>See animated invitations</Link>
          </p>
        </div>
      </section>

      <InvitationStudio />
    </>
  );
}
