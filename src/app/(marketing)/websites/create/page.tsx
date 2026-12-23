import type { Metadata } from "next";
import Link from "next/link";
import { Marquee, Petals } from "@/components/motion";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { HeroSample, WebsiteStudio } from "@/features/website-builder";
import { fullPrice, siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Wedding Website Maker" };

const { website: price, discountPercent } = siteConfig.prices;

const features = [
  { icon: "✦", title: "Your story", text: "Tell how you met in your own words, under a heading you choose." },
  { icon: "⌖", title: "Every event, mapped", text: "Haldi to reception: date, time, venue, dress code and a Google Maps pin for each." },
  { icon: "◷", title: "A live countdown", text: "Counts down to your first ceremony, and guests can add any event to their calendar." },
  { icon: "✓", title: "RSVP that works", text: "Guests reply on WhatsApp with a pre-filled message, or through your Google Form." },
  { icon: "₹", title: "Shagun & gifts", text: "A UPI QR code with a copy button, and links to your gift registry." },
  { icon: "▯", title: "Made for phones", text: "Fast and readable on any phone, because that's where guests open it." },
];

const faqs: FaqItem[] = [
  { q: "How much does it cost?", a: `₹${price}, paid once. Designing and previewing are free.` },
  { q: "How long does the site stay online?", a: "12 months from the day you publish." },
  { q: "Can I edit after it goes live?", a: "Yes. You get a private edit link, and changes show up straight away." },
  { q: "How do guests RSVP?", a: "On WhatsApp with a pre-filled message, or through a Google Form if you add one." },
  { q: "Will it show up on Google?", a: "No. Sites are hidden from search engines by default, so only people with the link can find it." },
  { q: "Are there ads?", a: "Never." },
];

export default function WebsitesPage() {
  return (
    <>
      <section className="hero">
        <Petals />
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Wedding Website Studio</p>
            <h1>Every detail, <em>one link</em></h1>
            <p className="lead">
              Your story, each ceremony with its venue, RSVP on WhatsApp and a shagun QR code, all on one elegant website. Share it once and every guest has what they need.
            </p>
            <div className="price"><strong>₹{price}</strong><s>₹{fullPrice(price)}</s><span className="tag">{discountPercent}% off · launch offer</span></div>
            <p className="price-note">Paid once, online for 12 months · UPI or card · Free to design and preview</p>
            <ul className="chips" aria-label="Highlights"><li>No ads</li><li>Live in minutes</li><li>Edit any time</li><li>Free preview</li></ul>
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
            <p className="eyebrow">Everything guests ask</p>
            <h2>Answers, <em>before they ask.</em></h2>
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
            <div className="card"><h3>Design it free</h3><p>Pick a look, add your details and watch the preview update as you type.</p></div>
            <div className="card"><h3>Pay ₹{price}</h3><p>Pay once by UPI or card, and your site goes live straight away.</p></div>
            <div className="card"><h3>Share the link</h3><p>Send it on WhatsApp, print it on your cards, or turn it into a QR code.</p></div>
          </div>
          <ul className="bullets">
            <li>Online for 12 months</li><li>Edit from a private link</li><li>Add-to-calendar for every event</li>
          </ul>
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
          <p>₹{price} (was ₹{fullPrice(price)}) · free to design</p>
          <Link className="btn btn-primary" href="#studio">Start building, free →</Link>
        </div>
      </div>
    </>
  );
}
