import type { Metadata } from "next";
import { pageMetadata } from "@/config/seo";
import Link from "next/link";
import { Marquee, Petals } from "@/components/motion";
import { JsonLd, faqLd, serviceLd } from "@/components/seo/JsonLd";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { HeroSample, WebsiteStudio } from "@/features/website-builder";
import { inr, salePrice, wasPrice } from "@/features/pricing";
import { getPricing } from "@/features/pricing/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const price = salePrice((await getPricing()).website);
  return pageMetadata({
    title: "Wedding Website Maker",
    description: `Make a wedding website with your story, events, venue maps, WhatsApp RSVP and a shagun UPI QR code. Free to design, ₹${inr(price)} to publish.`,
    path: "/websites/create",
  });
}

const features = [
  { icon: "✦", title: "Your story", text: "How you met, in your own words." },
  { icon: "⌖", title: "Every event, mapped", text: "Time, venue and a map pin for each event." },
  { icon: "◷", title: "Countdown & Pic of the day", text: "A new photo every day until the wedding." },
  { icon: "✓", title: "RSVP on WhatsApp", text: "Guests reply in one tap." },
  { icon: "₹", title: "Shagun & gifts", text: "A UPI QR code and registry links." },
  { icon: "▤", title: "Your own pages", text: "Add tabs for travel tips, playlists and more." },
];

const faqsFor = (price: number): FaqItem[] => [
  { q: "How much does it cost?", a: `₹${inr(price)}, paid once. Designing is free.` },
  { q: "How long does it stay online?", a: "12 months from the day you publish." },
  { q: "Can I edit after it goes live?", a: "Yes, from your studio. Changes show straight away." },
  { q: "Will it show up on Google?", a: "No. Only people with the link can find it." },
  { q: "Are there ads?", a: "Never." },
];

export default async function WebsitesPage() {
  const pricing = await getPricing();
  const price = salePrice(pricing.website);
  const was = wasPrice(pricing.website);
  const offer = was !== null ? `${pricing.website.discount}% off` : null;
  const faqs = faqsFor(price);
  return (
    <>
      <JsonLd
        data={[
          serviceLd({ name: "Wedding website", description: "A wedding website with your story, events, maps, RSVP and shagun QR.", path: "/websites/create", price }),
          faqLd(faqs),
        ]}
      />
      <section className="hero">
        <Petals />
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Wedding Website Studio</p>
            <h1>Every detail, <em>one link</em></h1>
            <p className="lead">
              Your story, every event with its venue, RSVP and shagun QR, on one website.
            </p>
            <div className="price"><strong>₹{inr(price)}</strong>{was !== null && <s>₹{inr(was)}</s>}{offer && <span className="tag">{offer} · launch offer</span>}</div>
            <p className="price-note">Paid once · online for 12 months · free to design</p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="#studio">Start building, free →</Link>
              <Link className="link-cta" href="#looks">See the three looks</Link>
            </div>
          </div>
          <HeroSample />
        </div>
      </section>

      <Marquee items={["Your love story", "Every event, mapped", "RSVP on WhatsApp", "Shagun UPI QR", "Live countdown", "Add to calendar", "No ads, ever", "Made for phones"]} />

      <WebsiteStudio />

      <section className="section">
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">Included</p>
            <h2>Everything guests <em>need to know</em></h2>
          </div>
          <div className="grid-3">
            {features.map((f) => (
              <div className="card card-lift" key={f.title}>
                <div className="icon-badge">{f.icon}</div>
                <h3 style={{ fontSize: "1.3rem" }}>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="center section-head">
            <p className="eyebrow">How it works</p>
            <h2>Live in <em>three steps</em></h2>
          </div>
          <div className="steps">
            <div className="card"><h3>Design it free</h3><p>Pick a look and add your details.</p></div>
            <div className="card"><h3>Pay ₹{inr(price)}</h3><p>Once, by UPI or card.</p></div>
            <div className="card"><h3>Share the link</h3><p>On WhatsApp or as a QR code on your cards.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ maxWidth: "48rem" }}>
          <div className="center section-head">
            <p className="eyebrow">FAQ</p>
            <h2>Good questions</h2>
          </div>
          <Faq items={faqs} />
        </div>
      </section>

      <div className="band-wrap">
        <div className="band">
          <h2>Give your guests <em>one place to look.</em></h2>
          <p>₹{inr(price)}{was !== null && <> (was ₹{inr(was)})</>} · free to design</p>
          <Link className="btn btn-primary" href="#studio">Start building, free →</Link>
        </div>
      </div>
    </>
  );
}
