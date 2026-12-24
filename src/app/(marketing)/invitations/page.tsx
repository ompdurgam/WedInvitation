import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { AutoScrollFrame, Marquee, Petals } from "@/components/motion";
import { JsonLd, faqLd, serviceLd } from "@/components/seo/JsonLd";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { inr, salePrice, wasPrice } from "@/features/pricing";
import { getPricing } from "@/features/pricing/lib/store";
import { DESIGNS, DesignCatalog } from "@/features/digital-invite";

export async function generateMetadata(): Promise<Metadata> {
  const price = salePrice((await getPricing()).invitation);
  return pageMetadata({
    title: "Digital Wedding Invitations & Animated E-Invites",
    description: `Animated wedding e-invites that open from an envelope, curtains, palace doors or a scroll, with RSVP, venue maps, music and a countdown. ${DESIGNS.length} designs for every Indian tradition, from ₹${inr(price)}.`,
    path: "/invitations",
  });
}

const included = [
  { icon: "✓", title: "RSVP form", text: "Replies, meal choices and guest count." },
  { icon: "♪", title: "Background music", text: "Your song plays as the invitation opens." },
  { icon: "⌖", title: "Locations", text: "A map link for every venue." },
  { icon: "☰", title: "Itinerary", text: "The whole day, from pheras to after-party." },
  { icon: "◷", title: "Countdown", text: "Live days, hours and minutes to go." },
  { icon: "₹", title: "Shagun & gifts", text: "UPI QR, bank details or a registry link." },
  { icon: "♢", title: "Dress code", text: "What to wear for each event." },
  { icon: "⌂", title: "Stays", text: "Hotels with phone numbers and maps." },
  { icon: "⇄", title: "Shuttle", text: "Bus timings and pick-up points." },
  { icon: "◎", title: "Photo album", text: "One QR code for guests' photos." },
  { icon: "▦", title: "Photo carousel", text: "Your favourite photos, swipeable." },
  { icon: "☏", title: "Contact", text: "A number for last-minute questions." },
];

const faqs: FaqItem[] = [
  { q: "What is a digital wedding invitation?", a: "A web page with venues, timings, RSVP and gifts, shared as one link." },
  { q: "How soon is it ready?", a: "Design and preview straight away; it goes live the moment you publish." },
  { q: "Can I send it on WhatsApp?", a: "Yes. It's made for phones." },
  { q: "Can I change details after sharing?", a: "Yes. Everyone with the link sees the update." },
];

export default async function DigitalInvitationsPage() {
  const pricing = await getPricing();
  const price = salePrice(pricing.invitation);
  const was = wasPrice(pricing.invitation);
  const offer = was !== null ? `${pricing.invitation.discount}% off` : null;
  return (
    <>
      <JsonLd
        data={[
          serviceLd({ name: "Digital wedding invitation", description: "An animated wedding e-invite with RSVP, maps, music and a countdown.", path: "/invitations", price }),
          faqLd(faqs),
        ]}
      />
      <section className="hero">
        <Petals />
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Digital Invitation Studio</p>
            <h1><em>Online</em> wedding invitations</h1>
            <p className="lead">
              Opens from an envelope, velvet curtains, palace doors or a scroll, with RSVP, maps, music and a countdown. Try every design free.
            </p>
            <div className="price"><strong>₹{inr(price)}</strong>{was !== null && <s>₹{inr(was)}</s>}{offer && <span className="tag">{offer} · launch offer</span>}</div>
            <p className="price-note">{DESIGNS.length} designs · {DESIGNS.reduce((n, d) => n + d.colors.length, 0)} colour options · unlimited guests</p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="#designs">View designs →</Link>
              <Link className="link-cta" href="/demo/aquarelle" target="_blank">Try a live demo</Link>
            </div>
          </div>
          <AutoScrollFrame src="/demo/aquarelle?embed" title="Live demo of the Aquarelle design" caption="A live demo · it scrolls itself, or scroll it" />
        </div>
      </section>

      <Marquee items={["6 opening animations", "RSVP inside the invite", "Background music", "Live countdown", "Venue maps", "Shagun UPI QR", "Shared photo album", "Shuttle & stays"]} />

      <section id="designs" className="section" style={{ scrollMarginTop: 90 }}>
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Designs</p>
            <h2>Original <em>digital invitation</em> designs</h2>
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
          <p>₹{inr(price)}{was !== null && <> (was ₹{inr(was)})</>} · free to try</p>
          <Link className="btn btn-primary" href="#designs">View designs →</Link>
        </div>
      </div>
    </>
  );
}
