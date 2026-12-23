import Image from "next/image";
import Link from "next/link";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { ExploreIconSvg } from "@/components/layout/ExploreIcons";
import { fullPrice, navLinks, priceLabel, siteConfig } from "@/config/site";
import { DESIGNS, mediaFor } from "@/features/digital-invite";
import { HeroSample } from "@/features/website-builder";
import styles from "./home.module.css";

const { prices } = siteConfig;

/** Hero tiles: the three studios, in this order. */
const heroTiles = ["/cards", "/invitations", "/websites/create"]
  .map((href) => navLinks.find((l) => l.href === href))
  .filter((l) => l !== undefined);

const heroChips = [
  { icon: "✓", label: "RSVP on WhatsApp" },
  { icon: "▣", label: "Photo gallery" },
  { icon: "◷", label: "Events timeline" },
  { icon: "⛓", label: "One shareable link" },
];

const faiths = ["Hindu", "Muslim · Nikah", "Sikh · Anand Karaj", "Christian", "Jain", "Buddhist", "Parsi"];

const promises = [
  { icon: "✎", title: "Change details any time", text: "Moved the sangeet or changed the venue? Edit it once and every guest sees the new details at once." },
  { icon: "☺", title: "One link for everyone", text: "Share a single link on WhatsApp. No app to install, and it opens on any phone." },
  { icon: "◐", title: "You stay in control", text: "Take the page offline whenever you like, and bring it back without losing anything." },
];

const features = [
  { icon: "▦", title: "Complete event timeline", text: "Roka, haldi, mehendi, sangeet, pheras and reception, each with its own time and place." },
  { icon: "⌖", title: "Venue navigation", text: "A Google Maps link for every venue, so guests reach on time without calling you." },
  { icon: "◉", title: "Photo gallery", text: "Your pre-wedding shoot and family photos, shown beautifully on every phone." },
  { icon: "✓", title: "RSVP on WhatsApp", text: "Guests reply with their headcount in a tap, straight to your WhatsApp." },
];

const steps = [
  { n: "1", title: "Pick a design", text: "Choose from websites, animated invitations and printable cards for every tradition." },
  { n: "2", title: "Add your story", text: "Names, events, venues and photos. The preview updates as you type." },
  { n: "3", title: "Share the link", text: "Publish to your own address, like /website/ananyawedskabir23032027, and send it on WhatsApp." },
];

type Plan = {
  tier: string;
  title: string;
  price: number;
  href: string;
  cta: string;
  badge?: string;
  points: string[];
};

const plans: Plan[] = [
  {
    tier: "Card",
    title: "Invitation card",
    price: prices.card,
    href: "/cards#designs",
    cta: "Design a card",
    points: ["51 designs, including every faith", "8 languages", "WhatsApp-ready image", "Printable PDF"],
  },
  {
    tier: "Animated",
    title: "Digital invitation",
    price: prices.invitation,
    href: "/invitations",
    cta: "See invitations",
    points: [`${DESIGNS.length} designs that open from an envelope`, "Background music", "Live countdown", "RSVP, maps and itinerary"],
  },
  {
    tier: "Website",
    title: "Wedding website",
    price: prices.website,
    href: "/websites/create",
    cta: "Create website",
    badge: "Most loved",
    points: ["Your own wedding address", "Events, maps and photo gallery", "RSVP on WhatsApp", "Shagun UPI QR code", "Edit any time"],
  },
  {
    tier: "Combo",
    title: "Website + invitation",
    price: prices.combo,
    href: "/websites/create",
    cta: "Get the combo",
    badge: "Best value",
    points: [
      "Wedding website and digital invitation",
      "Both on the same address",
      `Save ₹${prices.website + prices.invitation - prices.combo} on buying separately`,
      "Invitation card free as always",
    ],
  },
];

const faqs: FaqItem[] = [
  { q: "Do my guests need to install anything?", a: "No. Your website and invitation open in any phone browser from the link you share." },
  { q: "Can I change details after sharing?", a: "Yes. Edit in your studio and the live page updates straight away; the link stays the same." },
  { q: "Which languages and traditions are supported?", a: "Cards come in 8 Indian languages, with designs for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings." },
  { q: "How do I get my login?", a: "Our team creates your account and sends your User ID and password on WhatsApp. Then sign in and start designing." },
];

export default function HomePage() {
  const pick = ["shubh", "noor", "anand", "grace", "mandap", "jinendra", "banarasi", "lagan"];
  const featured = pick.map((id) => DESIGNS.find((d) => d.id === id)).filter((d) => d !== undefined);

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div data-rise>
            <span className={styles.pill}><i aria-hidden /> India&apos;s wedding invitation studio</span>
            <h1 className={styles.title}>
              Create a wedding invite your guests will <span className={styles.love}>love</span>
            </h1>
            <p className={styles.lead}>
              Design a wedding website, an animated digital invitation or a printable card, with RSVP on WhatsApp,
              venue maps and a photo gallery. Ready in minutes, right from your phone.
            </p>
            <nav className={styles.tiles} aria-label="Start with">
              {heroTiles.map((l) => (
                <Link key={l.href} className={styles.tile} href={l.href}>
                  <span className={styles.tileIco}><ExploreIconSvg name={l.icon} /></span>
                  <span className={styles.tileText}>
                    <b>{l.label}</b>
                    <small>{l.hint}</small>
                  </span>
                </Link>
              ))}
            </nav>
            <div className={styles.seeDesigns}>
              <Link className={`btn ${styles.ctaGhost}`} href="#designs">Explore designs ↓</Link>
            </div>
            <p className={styles.note}>Made for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings, in 8 languages.</p>
          </div>

          <div className={styles.heroArt}>
            <HeroSample />
            <span className={`${styles.float} ${styles.f1}`}><b>⌖</b>Venue on the map</span>
            <span className={`${styles.float} ${styles.f2}`}><b>♥</b>Unlimited guests</span>
            <span className={`${styles.float} ${styles.f3}`}><b>◷</b>Save the date</span>
          </div>
        </div>
        <ul className={`wrap ${styles.chips}`}>
          {heroChips.map((c) => (
            <li key={c.label}><b aria-hidden>{c.icon}</b>{c.label}</li>
          ))}
        </ul>
      </section>

      {/* ---------- designs ---------- */}
      <section id="designs" className={styles.designs}>
        <div className="wrap">
          <div className={styles.head}>
            <span className={styles.tag}>Handpicked designs</span>
            <h2>Our wedding invitation designs</h2>
            <p>Animated invitations that open from an envelope, with RSVP, maps, music and a countdown. Tap Demo to open one the way your guests will.</p>
          </div>
          <div className={styles.grid}>
            {featured.map((d) => {
              const m = mediaFor(d.id);
              return (
                <article key={d.id} className={styles.design} data-reveal>
                  <div className={styles.shot}>
                    <Image src={m.cover.src} alt="" fill sizes="(max-width: 640px) 50vw, 25vw" style={{ objectFit: "cover", objectPosition: m.cover.focus }} />
                    <div className={styles.shotText}>
                      <small>The wedding of</small>
                      <b>Ananya &amp; Kabir</b>
                    </div>
                    {d.isNew && <span className={styles.new}>New</span>}
                  </div>
                  <div className={styles.designBody}>
                    <div className={styles.dots} aria-label={`${d.colors.length} colours`}>
                      {d.colors.map((c) => <i key={c.id} style={{ background: c.swatch }} />)}
                    </div>
                    <h3>{d.name}</h3>
                    <p>{d.tagline}</p>
                    <div className={styles.designBtns}>
                      <Link className={styles.edit} href="/studio">✎ Customise</Link>
                      <Link className={styles.demo} href={`/demo/${d.id}`}>◉ Demo</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className={styles.more}>
            <Link className={`btn ${styles.ctaGhost}`} href="/invitations">See all {DESIGNS.length} designs ⌄</Link>
          </div>

          <div className={styles.faiths}>
            <p>Printable cards for every tradition</p>
            <div>
              {faiths.map((f) => <Link key={f} href="/cards#designs">{f}</Link>)}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- story ---------- */}
      <section className="section">
        <div className="wrap">
          <div className={styles.story}>
            <h2>Why we built WedInvitation</h2>
            <p>
              Indian weddings are beautiful, but handing out invitations is hard work. Families spend weeks travelling
              across cities to deliver cards, wait on printing, and phone every relative when a time changes. We built
              a simpler way: one beautiful link that carries your whole celebration, ready to share in seconds.
            </p>
          </div>

          <div className={styles.split}>
            <div>
              <h3>Stop running, start celebrating</h3>
              <p>
                In the middle of wedding planning, the last thing you need is the stress of physical cards. With
                WedInvitation you don&apos;t need to worry about relatives in other cities or a typo on a printed card,
                because <b>everything can be changed after you share it</b>.
              </p>
              <p>
                Whether the <b>Haldi, Mehendi or Sangeet</b> moves by an hour or the venue changes, your guests always
                see the latest details.
              </p>
            </div>
            <div className={styles.promises}>
              {promises.map((p) => (
                <div key={p.title} className={styles.promise} data-reveal>
                  <b aria-hidden>{p.icon}</b>
                  <h4>{p.title}</h4>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.features}>
            {features.map((f) => (
              <div key={f.title} className={styles.feature} data-reveal>
                <b aria-hidden>{f.icon}</b>
                <h4>{f.title}</h4>
                <p>{f.text}</p>
              </div>
            ))}
          </div>

          <p className={styles.banner}>
            Your <b>names, events and photos</b>, a <b>WhatsApp RSVP</b> and a <b>studio to edit everything</b>, all in one
            link. Save the printing, the travel and the phone calls.
          </p>
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className={styles.how}>
        <div className="wrap">
          <div className={styles.head}>
            <span className={styles.tag}>How it works</span>
            <h2>Ready in three simple steps</h2>
          </div>
          <ol className={styles.steps}>
            {steps.map((s) => (
              <li key={s.n} data-reveal>
                <span>{s.n}</span>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- pricing ---------- */}
      <section className="section" id="pricing">
        <div className="wrap">
          <div className={styles.head}>
            <h2>Choose what you need</h2>
            <p>Launch offer: {prices.discountPercent}% off everything. One-time payment for each wedding, no subscription.</p>
          </div>
          <div className={styles.plans}>
            {plans.map((p) => (
              <div key={p.title} className={`${styles.plan} ${p.badge ? styles.featured : ""}`} data-reveal>
                {p.badge && <span className={styles.badge}>{p.badge}</span>}
                <small>{p.tier}</small>
                <h3>{p.title}</h3>
                <div className={styles.price}>
                  {p.price > 0 && <s>₹{fullPrice(p.price)}</s>}
                  <strong>{priceLabel(p.price)}</strong>
                </div>
                <ul>
                  {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
                <Link className={`btn ${p.badge ? "btn-primary" : styles.ctaGhost}`} href={p.href}>{p.cta} →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- faq + final call ---------- */}
      <section className={styles.how}>
        <div className="wrap" style={{ maxWidth: "48rem" }}>
          <div className={styles.head}>
            <span className={styles.tag}>FAQ</span>
            <h2>Good questions</h2>
          </div>
          <Faq items={faqs} />
        </div>
      </section>
      <section className={styles.final}>
        <div className="wrap">
          <h2>Your wedding, <span className={styles.love}>one link</span> away</h2>
          <p>Start with a design you love. You can change everything later.</p>
          <div className={styles.ctas} style={{ justifyContent: "center" }}>
            <Link className={`btn btn-primary ${styles.cta}`} href="/websites/create">Create your website →</Link>
            <Link className={`btn ${styles.ctaGhost}`} href="/cards">Design a card</Link>
          </div>
        </div>
      </section>
    </>
  );
}
