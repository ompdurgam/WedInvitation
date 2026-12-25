"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Petals } from "@/components/motion";
import { mediaFor } from "../designs/media";
import { layoutFor } from "../designs/layouts";
import { designSlug } from "../designs/registry";
import { OPENINGS, type ColorVariant, type DesignSpec, type Opening } from "../designs/types";
import { dateLabel, dateWithOffset, defaultInviteData, initials, mapsUrl, qrUrl } from "../lib/invite";
import type { InviteData, InviteSection } from "../lib/types";
import { ArtCorner, ArtDivider } from "../illustrations/motifs";
import { Icon, Sprig } from "./icons";
import { BlurText, Carousel, Countdown, Opener, Reveal, useChime } from "./parts";
import { RsvpForm } from "./RsvpForm";
import "../styles/base.css";
import "../styles/designs.css";
import "../styles/layouts.css";
import "../styles/openers.css";

type Props = {
  design: DesignSpec;
  color: ColorVariant;
  /** skip the envelope (e.g. ?open) */
  startOpen?: boolean;
  /** render inside a preview frame: no envelope, no floating controls, no animations */
  embed?: boolean;
  /** the couple's content; the sample couple when omitted (demos) */
  data?: InviteData;
  /** show the colour switcher that links between demo pages */
  demo?: boolean;
  /** studio preview: play the opening once more each time this number goes up (0 = don't) */
  playOpening?: number;
};

const SAMPLE = defaultInviteData();

function Title({ children }: { children: string }) {
  return <Reveal><h2 className="title">{children}</h2></Reveal>;
}

/** One invitation, rendered in any design + colour. Looks come from CSS scoped by data-design. */
export function InvitationRenderer({ design, color, startOpen = false, embed = false, data = SAMPLE, demo = false, playOpening = 0 }: Props) {
  const [copied, setCopied] = useState(false);
  // Entrance animations wait until the envelope has been opened.
  const [opened, setOpened] = useState(startOpen || embed);
  const chime = useChime();
  const couple = { one: data.one || "Partner", two: data.two || "Partner" };
  const media = mediaFor(design.id);
  const layout = layoutFor(design.id);
  const show = (k: InviteSection) => !data.hidden.includes(k);
  // the couple's pick wins over the design's own opening
  const opening: Opening = OPENINGS.find((o) => o === data.opening) ?? design.opening ?? "envelope";

  const copyUpi = async () => {
    await navigator.clipboard.writeText(data.upi);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  /** Phone share sheet where available (WhatsApp, Instagram…), otherwise a WhatsApp link. */
  const share = async () => {
    const url = window.location.href.split("?")[0];
    const text = `${couple.one} & ${couple.two} are getting married! Open our invitation:`;
    if (navigator.share) {
      await navigator.share({ title: document.title, text, url }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener");
    }
  };

  const style = { ...design.fonts, ...color.vars } as React.CSSProperties;

  return (
    <div className={`inv${embed ? " embed" : ""}${opened ? " opened" : ""}`} data-design={design.id} data-color={color.id}
      data-hero={layout.hero} data-title={layout.title} data-itin={layout.itinerary} data-mem={layout.memories} data-count={layout.countdown}
      style={style}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id="inv-watercolor">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={7} />
          <feDisplacementMap in="SourceGraphic" scale={28} />
        </filter>
      </svg>

      {!startOpen && !embed && (
        <Opener kind={opening} names={[couple.one, couple.two]} initials={initials(couple.one, couple.two)} onOpen={() => { setOpened(true); chime.start(); }} />
      )}
      {/* studio preview: replay the chosen opening on request (no music) */}
      {embed && playOpening > 0 && (
        <Opener key={playOpening} kind={opening} names={[couple.one, couple.two]} initials={initials(couple.one, couple.two)} onOpen={() => {}} />
      )}

      <button type="button" className="music" aria-label={chime.playing ? "Pause music" : "Play music"} onClick={chime.toggle}>
        {chime.playing ? "❚❚" : "♪"}
      </button>

      <main className="inv-col">
        <header className="inv-hero">
        <div className="cover">
          <Image
            src={data.cover || media.cover.src}
            alt={`${couple.one} and ${couple.two}`}
            fill
            preload={!embed}
            loading={embed ? "lazy" : "eager"}
            sizes="(max-width: 448px) 100vw, 448px"
            style={{ objectFit: "cover", objectPosition: data.cover ? "center" : media.cover.focus }}
          />
          <div className="cover-fade" />
          {!embed && <Petals count={10} />}
          <ArtCorner motif={media.motif} className="bl" />
          <ArtCorner motif={media.motif} className="br" />
        </div>
        <h1 className="couple">
          <span className="br">[</span>{couple.one}<span className="amp">&amp;</span>{couple.two}<span className="br">]</span>
        </h1>
        <Reveal>
          {design.blessing && <p className="blessing" lang={design.faith === "muslim" ? "ar" : undefined}>{design.blessing}</p>}
          <div className="rings"><Icon.rings /></div>
          <p className="marry">{design.announce ?? "We are getting married!"}</p>
          <p className="date">{dateLabel(data.date)}</p>
        </Reveal>
        </header>

        <div className="quote-wrap"><ArtDivider motif={media.motif} /><Reveal><p className="quote">{data.quote1}</p></Reveal></div>

        {data.places.map((p, idx) => (
          <section className="block" key={p.id}>
            <Title>{p.title}</Title>
            <div className={`panel ${idx ? "panel--alt" : ""}`}>
              <BlurText className="accent" text={p.name} />
              <Reveal className="lines">{p.address.split("\n").map((l, i) => <p key={i}>{l}</p>)}</Reveal>
              <BlurText className="accent" text={p.time} />
              <a className="map-btn" href={mapsUrl(p.maps)} target="_blank" rel="noopener noreferrer">
                <Icon.pin />
                <small>(Tap to open in Maps)</small>
              </a>
            </div>
            {idx === 0 && <Sprig className="sprig" />}
          </section>
        ))}

        {show("dress") && <section className="block">
          <Title>Dress code</Title>
          <Reveal className="panel">
            <div className="icon-sm"><Icon.dress /></div>
            <p className="accent" style={{ marginTop: 8 }}>{data.dressTitle}</p>
            <p className="lines">{data.dressText}</p>
          </Reveal>
          <Sprig className="sprig left" />
        </section>}

        {show("shuttle") && data.shuttle.length > 0 && <section className="block">
          <Title>Shuttle</Title>
          <Reveal>
            <p className="lines">{data.shuttleIntro}</p>
            <Carousel>
              {data.shuttle.map((s) => (
                <div key={s.id}>
                  <Icon.bus />
                  <h3>{s.label}</h3>
                  <p>{s.route}</p>
                  <p className="accent">{s.time}</p>
                  <a className="map-btn" href={mapsUrl(s.maps)} target="_blank" rel="noopener noreferrer"><small>(Tap to view the stop)</small></a>
                </div>
              ))}
            </Carousel>
          </Reveal>
        </section>}

        {show("stays") && data.hotels.length > 0 && <section className="block">
          <Title>Stay</Title>
          <Reveal>
            <p className="lines">{data.staysIntro}</p>
            <Carousel>
              {data.hotels.map((h) => (
                <div key={h.id}>
                  <Icon.hotel />
                  <h3>{h.name}</h3>
                  <p>{h.phone}</p>
                  <a className="map-btn" href={mapsUrl(h.maps)} target="_blank" rel="noopener noreferrer"><small>(Tap to open in Maps)</small></a>
                </div>
              ))}
            </Carousel>
          </Reveal>
        </section>}

        <div className="quote-wrap"><ArtDivider motif={media.motif} /><Reveal><p className="quote">{data.quote2}</p></Reveal></div>

        {show("rsvp") && <section className="block">
          <Title>Attendance</Title>
          <Reveal className="panel">
            <RsvpForm couple={`${couple.one} & ${couple.two}`} whatsapp={data.whatsapp} />
          </Reveal>
        </section>}

        {show("itinerary") && data.itinerary.length > 0 && <section className="block">
          <Title>Itinerary</Title>
          <Reveal className="itinerary">
            {data.itinerary.map((it) => {
              const I = Icon[it.icon];
              return (
                <div className="it" key={it.id}>
                  <I />
                  <b>{it.time}</b>
                  <span>{it.label}</span>
                </div>
              );
            })}
          </Reveal>
        </section>}

        {show("memories") && data.memories.length > 0 && <section className="block">
          <Title>Our memories</Title>
          <Reveal className="memories">
            {data.memories.map((m, i) => {
              const src = m.src || media.memories[i];
              return (
                <figure key={m.id}>
                  {src && <Image src={src} alt={`Memory from ${m.caption}`} fill sizes="(max-width: 448px) 100vw, 448px" style={{ objectFit: "cover" }} />}
                  <figcaption className={src ? "on-photo" : undefined}>{m.caption}</figcaption>
                </figure>
              );
            })}
          </Reveal>
        </section>}

        {show("gift") && <section className="block">
          <Title>Gift</Title>
          <Reveal className="panel panel--alt">
            <div className="icon-sm"><Icon.gift /></div>
            <p className="lines">{data.giftText}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- external QR image */}
            <img className="qr" alt="UPI QR code" src={qrUrl(`upi://pay?pa=${data.upi}&pn=${couple.one} ${couple.two}`)} />
            <button type="button" className="copy" onClick={copyUpi}>{copied ? "Copied ✓" : `UPI: ${data.upi}`}</button>
            <div className="account">
              <span>Account holder: <b>{data.holder}</b></span>
              <span>A/C: {data.account}</span>
            </div>
          </Reveal>
        </section>}

        {show("album") && data.albumUrl && <section className="block">
          <Title>Photo album</Title>
          <Reveal>
            <p className="accent">Help us capture every moment!</p>
            <div className="icon-sm" style={{ marginTop: 12 }}><Icon.camera /></div>
            <p className="lines">Scan the QR code or tap it to upload your photos to our shared album.</p>
            <a href={data.albumUrl} target="_blank" rel="noopener noreferrer" aria-label="Open the shared album">
              {/* eslint-disable-next-line @next/next/no-img-element -- external QR image */}
              <img className="qr" alt="Album QR code" src={qrUrl(data.albumUrl)} />
            </a>
            {data.albumCode && <p className="code">Album code: <b>{data.albumCode}</b></p>}
          </Reveal>
        </section>}

        <section className="see-you">
          <ArtCorner motif={media.motif} className="tl" />
          <ArtCorner motif={media.motif} className="tr" />
          <Title>See you in…</Title>
          <Countdown target={dateWithOffset(data.date)} />
          <p className="heart">♥</p>
          {!embed && (
            <button type="button" className="inv-btn share-btn" onClick={share}>Share this invitation ↗</button>
          )}
        </section>
      </main>

      {demo && <nav className="color-pick" aria-label="Colours">
        {design.colors.map((c) => (
          <Link
            key={c.id}
            className="dot"
            href={`/demo/${designSlug(design.id, c.id)}${startOpen ? "?open" : ""}`}
            title={c.label}
            aria-label={`${c.label} colour`}
            aria-current={c.id === color.id}
            style={{ background: c.swatch }}
            scroll={false}
          />
        ))}
        <Link className="back" href="/invitations">All designs</Link>
      </nav>}
    </div>
  );
}
