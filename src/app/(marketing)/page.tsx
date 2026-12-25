import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd, faqLd, organizationLd, websiteLd } from "@/components/seo/JsonLd";
import { Faq, type FaqItem } from "@/components/ui/Faq";
import { pageMetadata } from "@/config/seo";
import { ExploreIconSvg } from "@/components/layout/ExploreIcons";
import { navLinks, siteConfig } from "@/config/site";
import { DESIGNS, designSlug, mediaFor, OPENINGS } from "@/features/digital-invite";
import { discountLine, inr, priceLabel, salePrice, wasPrice, type Pricing, type ProductKey } from "@/features/pricing";
import { getPricing } from "@/features/pricing/lib/store";
import { sampleUrl, THEMES } from "@/features/website-builder";
import { TEMPLATES } from "@/features/invitation-cards";
import { HeroColours, HeroDemo, HeroPhone } from "./HeroDemo";
import { PlanButton, type PlanProduct } from "./PlanButton";
import { WebsiteDemo } from "./WebsiteDemo";
import styles from "./home.module.css";

export const metadata: Metadata = pageMetadata({
  title: `${siteConfig.name}: Wedding Invitation Cards, E-Invites & Wedding Websites`,
  description: "Free wedding invitation cards, animated e-invites and wedding websites with WhatsApp RSVP. Designs for Hindu, Muslim, Sikh, Christian and every tradition.",
  path: "/",
  absolute: true,
});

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
  { icon: "✎", title: "Change details any time", text: "Venue moved? Edit once and every guest sees it." },
  { icon: "☺", title: "One link for everyone", text: "Opens on any phone. No app to install." },
  { icon: "◐", title: "You stay in control", text: "Take your page offline and back whenever you like." },
];

const steps = [
  { n: "1", title: "Pick a design", text: "A card, an invitation or a website, for every tradition." },
  { n: "2", title: "Add your details", text: "Names, events and photos. The preview updates as you type." },
  { n: "3", title: "Share the link", text: "Publish and send it on WhatsApp." },
];

type Plan = {
  tier: string;
  product: PlanProduct;
  title: string;
  price: number;
  was: number | null;
  href: string;
  cta: string;
  badge?: string;
  points: string[];
};

function buildPlans(p: Pricing): Plan[] {
  const sale = (k: ProductKey) => salePrice(p[k]);
  const saving = sale("website") + sale("invitation") - sale("combo");
  return [
  {
    tier: "Card",
    product: "card",
    title: "Invitation card",
    price: 0, was: null,
    href: "/cards#designs",
    cta: "Design a card",
    points: [`${TEMPLATES.length} designs, including every faith`, "10 languages", "WhatsApp-ready image", "Printable PDF"],
  },
  {
    tier: "Animated",
    product: "invitation",
    title: "Digital invitation",
    price: sale("invitation"), was: wasPrice(p.invitation),
    href: "/invitations",
    cta: "See invitations",
    points: [`${DESIGNS.length} designs, ${OPENINGS.length} opening animations`, "Background music", "Live countdown", "RSVP, maps and itinerary"],
  },
  {
    tier: "Website",
    product: "website",
    title: "Wedding website",
    price: sale("website"), was: wasPrice(p.website),
    href: "/websites/create",
    cta: "Create website",
    badge: "Most loved",
    points: ["Your own wedding address", "Events, maps and photo gallery", "RSVP on WhatsApp", "Shagun UPI QR code", "Edit any time"],
  },
  {
    tier: "Combo",
    product: "combo",
    title: "Website + invitation",
    price: sale("combo"), was: wasPrice(p.combo),
    href: "/websites/create",
    cta: "Get the combo",
    badge: "Best value",
    points: [
      "Wedding website and digital invitation",
      "Both on the same address",
      ...(saving > 0 ? [`Save ₹${inr(saving)} on buying separately`] : []),
      "Invitation card free as always",
    ],
  },
];
}

const faqs: FaqItem[] = [
  { q: "Do my guests need to install anything?", a: "No. Everything opens in the phone's browser." },
  { q: "Can I change details after sharing?", a: "Yes. Edit in your studio; the link stays the same." },
  { q: "Which languages and traditions are supported?", a: "Cards in 10 languages, with designs for Hindu, Muslim, Sikh, Christian, Jain, Buddhist and Parsi weddings." },
  { q: "How do I start?", a: "Create a free account, pick a design and start editing." },
];

export default async function HomePage() {
  const pricing = await getPricing();
  const plans = buildPlans(pricing);
  const offer = discountLine(pricing);
  const pick = ["shubh", "noor", "anand", "grace", "mandap", "jinendra", "banarasi", "lagan"];
  const heroDesign = DESIGNS.find((d) => d.id === "aquarelle") ?? DESIGNS[0];
  const heroColours = heroDesign.colors.map((c) => ({ id: c.id, label: c.label, swatch: c.swatch, slug: designSlug(heroDesign.id, c.id) }));
  const siteThemes = (["royal", "blush", "botanical"] as const).map((k) => ({ key: k, name: THEMES[k].name.replace(/^Minimal /, ""), dots: THEMES[k].dots, src: sampleUrl(k, true) }));
  const featured = pick.map((id) => DESIGNS.find((d) => d.id === id)).filter((d) => d !== undefined);

  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd(), faqLd(faqs)]} />
      {/* ---------- hero ---------- */}
      <section className={styles.hero}>
        <HeroDemo colours={heroColours}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div data-rise>
            <span className={styles.pill}><i aria-hidden /> India&apos;s wedding invitation studio</span>
            <h1 className={styles.title}>
              Create a wedding invite your guests will <span className={styles.love}>love</span>
            </h1>
            <p className={styles.lead}>
              Cards, animated invitations and wedding websites with RSVP on WhatsApp. Ready in minutes, on your phone.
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
            <HeroColours design={heroDesign.name} />
          </div>

          <div className={styles.heroArt}>
            <HeroPhone design={heroDesign.name} />
            <span className={`${styles.float} ${styles.f1}`}><b>⌖</b>Venue on the map</span>
            <span className={`${styles.float} ${styles.f2}`}><b>♥</b>Unlimited guests</span>
            <span className={`${styles.float} ${styles.f3}`}><b>◷</b>Save the date</span>
          </div>
        </div>
        </HeroDemo>
        <div className="wrap">
          <WebsiteDemo themes={siteThemes} />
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
            <p>Tap Demo to open one the way your guests will.</p>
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
                    <div className={styles.dots} role="img" aria-label={`${d.colors.length} colours`}>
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
            <h2>Why WedInvitation</h2>
            <p>No printing, no travelling to deliver cards, no calling every relative when a time changes.</p>
          </div>
          <div className={styles.promises}>
            {promises.map((p) => (
              <div key={p.title} className={styles.promise} data-reveal>
                <b aria-hidden>{p.icon}</b>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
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
                <h3>{s.title}</h3>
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
            <p>{offer ? `${offer} at launch. ` : ""}Pay once per wedding.</p>
          </div>
          <div className={styles.plans}>
            {plans.map((p) => (
              <div key={p.title} className={`${styles.plan} ${p.badge ? styles.featured : ""}`} data-reveal>
                {p.badge && <span className={styles.badge}>{p.badge}</span>}
                <small>{p.tier}</small>
                <h3>{p.title}</h3>
                <div className={styles.price}>
                  {p.was !== null && <s>₹{p.was.toLocaleString("en-IN")}</s>}
                  <strong>{priceLabel(p.price)}</strong>
                </div>
                <ul>
                  {p.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
                <PlanButton product={p.product} price={p.price} href={p.href} cta={p.cta} className={`btn ${p.badge ? "btn-primary" : styles.ctaGhost}`} />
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
          <div className={styles.ctas}>
            <Link className="btn btn-primary" href="/cards">Design a free card →</Link>
            <Link className={`btn ${styles.ctaGhost}`} href="/invitations">See invitations</Link>
          </div>
        </div>
      </section>
    </>
  );
}
