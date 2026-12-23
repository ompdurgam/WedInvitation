import type { Metadata } from "next";
import Link from "next/link";
import { Petals } from "@/components/motion";
import { InvitationStudio } from "@/features/invitation-cards";
import styles from "./invitations.module.css";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Wedding Invitation Card Maker" };

export default function InvitationsPage() {
  const { invitation, invitationOriginal } = siteConfig.prices;

  return (
    <>
      <section className={styles.hero}>
        <Petals />
        <div className={styles.heroInner} data-rise>
          <p className="eyebrow" style={{ justifyContent: "center" }}>Invitation Card Studio</p>
          <h1>Design your wedding invitation <em>in minutes</em></h1>
          <p className={styles.heroLead}>
            Pick a design, type your details and watch the card update live. Download a 1080 × 1920 PNG for WhatsApp and a printable PDF for ₹{invitation}{" "}
            <s>₹{invitationOriginal}</s> <span className={styles.launch}>Launch price.</span>
          </p>
          <p className={styles.heroNote}>
            Write it in English, Hindi, Marathi, Gujarati, Punjabi, Bengali, Tamil or Telugu. We translate the wording and the date for you.
          </p>
          <p className={styles.heroNote}>
            Want it to move? <Link href="#" className={styles.inlineLink}>Make a video invitation</Link> for your WhatsApp status and Instagram stories.
          </p>
        </div>
      </section>

      <InvitationStudio />
    </>
  );
}
