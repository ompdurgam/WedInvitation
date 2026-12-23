import Link from "next/link";
import { Marquee, Petals } from "@/components/motion";

const highlights = ["Invitation cards in 8 languages", "Wedding websites with RSVP", "Envelope-opening digital invites", "Shagun UPI QR", "Live countdowns", "Venue maps", "WhatsApp sharing", "Background music"];

const products = [
  { href: "/invitations", icon: "✉", title: "Invitation cards", text: "30 designs in 8 languages. Type your details, then download a WhatsApp PNG and a print-ready PDF." },
  { href: "/websites/create", icon: "◎", title: "Wedding websites", text: "One link for every guest: events, venue maps, RSVP on WhatsApp and a shagun QR code." },
  { href: "/digital-invitations", icon: "❀", title: "Digital invitations", text: "15 animated designs that open from an envelope, with RSVP, maps, countdown and music." },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <Petals />
        <div className="wrap center" data-rise style={{ padding: "5rem 1.5rem 6rem" }}>
          <div className="eyebrow">WedInvitation</div>
          <h1>Everything for your wedding, <em>beautifully online</em></h1>
          <p className="lead">Design your invitation card, build your wedding website and send a digital invite, all from your phone.</p>
          <div className="cta-row" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" href="/invitations#designs">Design an invitation →</Link>
            <Link className="link-cta" href="/websites/create">Build a wedding website →</Link>
          </div>
        </div>
      </section>
      <Marquee items={highlights} />
      <section className="section">
        <div className="wrap">
          <div className="center section-head">
            <div className="eyebrow">Studios</div>
            <h2>Pick where to <em>begin</em></h2>
          </div>
          <div className="grid-3">
            {products.map((p) => (
              <Link key={p.href} className="card" href={p.href} style={{ textDecoration: "none" }}>
                <div className="icon-badge">{p.icon}</div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <span className="link-cta" style={{ marginTop: "1rem" }}>Open →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
