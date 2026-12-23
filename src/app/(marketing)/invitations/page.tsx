import type { Metadata } from "next";
import Link from "next/link";
import { AutoScrollFrame, Marquee, Petals } from "@/components/motion";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { fullPrice, siteConfig } from "@/config/site";
import { DESIGNS, DesignCatalog } from "@/features/digital-invite";

export const metadata: Metadata = { title: "Digital Wedding Invitations" };

const { invitation: price, discountPercent } = siteConfig.prices;

const included = [
  { icon: "✓", title: "RSVP form", text: "Guests confirm inside the invitation. You see every reply, meal choice and guest count." },
  { icon: "♪", title: "Background music", text: "Your song starts as the envelope opens, so the first moment feels special." },
  { icon: "⌖", title: "Locations", text: "A map link for every venue so nobody gets lost on the way." },
  { icon: "☰", title: "Itinerary", text: "From the pheras to the after-party, a clear timeline for the whole day." },
  { icon: "◷", title: "Countdown", text: "A live countdown to the big day, right inside the invitation." },
  { icon: "₹", title: "Shagun & gifts", text: "A UPI QR code, bank details or a gift-registry link." },
  { icon: "♢", title: "Dress code", text: "Tell guests what to wear for each event, with colour hints." },
  { icon: "⌂", title: "Stays", text: "Recommended hotels with phone numbers and map links." },
  { icon: "⇄", title: "Shuttle", text: "Bus timings and pick-up points so everyone arrives on time." },
  { icon: "◎", title: "Photo album", text: "A QR code where guests upload their photos to one shared album." },
  { icon: "▦", title: "Photo carousel", text: "Your favourite moments together, in a swipeable gallery." },
  { icon: "☏", title: "Contact", text: "A number for last-minute questions, yours or your planner's." },
];

const faqs: FaqItem[] = [
  { q: "What is a digital wedding invitation?", a: "A mobile web page with everything guests need: venues, timings, RSVP, gifts and more. You share it as a link on WhatsApp, email or social media." },
  { q: "How soon is it ready?", a: "You can design and preview it straight away. Once you publish, the link is live within minutes." },
  { q: "Can I send it on WhatsApp?", a: "Yes. The link opens with a preview card, and the invitation is built for phones." },
  { q: "Can I change details after sharing?", a: "Yes. Edits appear instantly for everyone who has the link." },
];

export default function DigitalInvitationsPage() {
  return (
    <>
      <section className="hero">
        <Petals />
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Digital Invitation Studio</p>
            <h1><em>Online</em> wedding invitations</h1>
            <p className="lead">
              An animated invitation that opens from an envelope, with RSVP, maps, countdown, shagun QR and music built in. Try every design free and pay only when you love it.
            </p>
            <div className="price"><strong>₹{price}</strong><s>₹{fullPrice(price)}</s><span className="tag">{discountPercent}% off · launch offer</span></div>
            <p className="price-note">{DESIGNS.length} designs · {DESIGNS.reduce((n, d) => n + d.colors.length, 0)} colour options · unlimited guests</p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="#designs">View designs →</Link>
              <Link className="link-cta" href="/demo/aquarelle" target="_blank">Try a live demo</Link>
            </div>
          </div>
          <AutoScrollFrame src="/demo/aquarelle?embed" title="Live demo of the Aquarelle design" caption="A live demo · it scrolls itself, or scroll it" />
        </div>
      </section>

      <Marquee items={["Opens from an envelope", "RSVP inside the invite", "Background music", "Live countdown", "Venue maps", "Shagun UPI QR", "Shared photo album", "Shuttle & stays"]} />

      <section id="designs" className="section" style={{ scrollMarginTop: 90 }}>
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Designs</p>
            <h2>Original <em>digital invitation</em> designs</h2>
            <p className="lead">Find the style that suits your wedding, switch colours, and scroll each preview.</p>
          </div>
          <DesignCatalog />
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Included</p>
            <h2>What&apos;s in your <em>digital invitation?</em></h2>
          </div>
          <div className="grid-3">
            {included.map((f) => (
              <div className="card card-lift" key={f.title}>
                <div className="icon-badge">{f.icon}</div>
                <h3 style={{ fontSize: "1.3rem" }}>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ maxWidth: "48rem" }}>
          <div className="center section-head"><p className="eyebrow">FAQ</p><h2>Good questions</h2></div>
          <Faq items={faqs} />
        </div>
      </section>

      <div className="band-wrap">
        <div className="band">
          <h2>Pick a design, <em>make it yours.</em></h2>
          <p>₹{price} (was ₹{fullPrice(price)}) · free to try</p>
          <Link className="btn btn-primary" href="#designs">View designs →</Link>
        </div>
      </div>
    </>
  );
}
