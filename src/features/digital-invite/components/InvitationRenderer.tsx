"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Petals } from "@/components/motion";
import { mediaFor } from "../designs/media";
import { designSlug } from "../designs/registry";
import type { ColorVariant, DesignSpec } from "../designs/types";
import { invite, mapsUrl, qrUrl } from "../lib/invite";
import { ArtCorner, ArtDivider } from "../illustrations/motifs";
import { Icon, Sprig } from "./icons";
import { BlurText, Carousel, Countdown, Envelope, Reveal, useChime } from "./parts";
import { RsvpForm } from "./RsvpForm";
import "../styles/base.css";
import "../styles/designs.css";

type Props = {
  design: DesignSpec;
  color: ColorVariant;
  /** skip the envelope (e.g. ?open) */
  startOpen?: boolean;
  /** render inside a preview frame: no envelope, no floating controls, no animations */
  embed?: boolean;
};

function Title({ children }: { children: string }) {
  return <Reveal><h2 className="title">{children}</h2></Reveal>;
}

/** One invitation, rendered in any design + colour. Looks come from CSS scoped by data-design. */
export function InvitationRenderer({ design, color, startOpen = false, embed = false }: Props) {
  const [copied, setCopied] = useState(false);
  // Entrance animations wait until the envelope has been opened.
  const [opened, setOpened] = useState(startOpen || embed);
  const chime = useChime();
  const { couple, gift } = invite;
  const media = mediaFor(design.id);

  const copyUpi = async () => {
    await navigator.clipboard.writeText(gift.upi);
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
    <div className={`inv${embed ? " embed" : ""}${opened ? " opened" : ""}`} data-design={design.id} data-color={color.id} style={style}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter id="inv-watercolor">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves={3} seed={7} />
          <feDisplacementMap in="SourceGraphic" scale={28} />
        </filter>
      </svg>

      {!startOpen && !embed && (
        <Envelope names={[couple.one, couple.two]} initials={couple.initials} onOpen={() => { setOpened(true); chime.start(); }} />
      )}

      <button type="button" className="music" aria-label={chime.playing ? "Pause music" : "Play music"} onClick={chime.toggle}>
        {chime.playing ? "❚❚" : "♪"}
      </button>

      <main className="inv-col">
        <div className="cover">
          <Image
            src={invite.cover || media.cover.src}
            alt={`${couple.one} and ${couple.two}`}
            fill
            preload={!embed}
            loading={embed ? "lazy" : "eager"}
            sizes="(max-width: 448px) 100vw, 448px"
            style={{ objectFit: "cover", objectPosition: invite.cover ? "center" : media.cover.focus }}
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
          <div className="rings"><Icon.rings /></div>
          <p className="marry">We are getting married!</p>
          <p className="date">{invite.dateLabel}</p>
        </Reveal>

        <div className="quote-wrap"><ArtDivider motif={media.motif} /><Reveal><p className="quote">{invite.quotes[0]}</p></Reveal></div>

        {invite.places.map((p, idx) => (
          <section className="block" key={p.title}>
            <Title>{p.title}</Title>
            <div className={`panel ${idx ? "panel--alt" : ""}`}>
              <BlurText className="accent" text={p.name} />
              <Reveal className="lines">{p.lines.map((l) => <p key={l}>{l}</p>)}</Reveal>
              <BlurText className="accent" text={p.time} />
              <a className="map-btn" href={mapsUrl(p.maps)} target="_blank" rel="noopener noreferrer">
                <Icon.pin />
                <small>(Tap to open in Maps)</small>
              </a>
            </div>
            {idx === 0 && <Sprig className="sprig" />}
          </section>
        ))}

        <section className="block">
          <Title>Dress code</Title>
          <Reveal className="panel">
            <div className="icon-sm"><Icon.dress /></div>
            <p className="accent" style={{ marginTop: 8 }}>{invite.dressCode.title}</p>
            <p className="lines">{invite.dressCode.text}</p>
          </Reveal>
          <Sprig className="sprig left" />
        </section>

        <section className="block">
          <Title>Shuttle</Title>
          <Reveal>
            <p className="lines">{invite.shuttle.intro}</p>
            <Carousel>
              {invite.shuttle.stops.map((s) => (
                <div key={s.label}>
                  <Icon.bus />
                  <h4>{s.label}</h4>
                  <p>{s.route}</p>
                  <p className="accent">{s.time}</p>
                  <a className="map-btn" href={mapsUrl(s.maps)} target="_blank" rel="noopener noreferrer"><small>(Tap to view the stop)</small></a>
                </div>
              ))}
            </Carousel>
          </Reveal>
        </section>

        <section className="block">
          <Title>Stay</Title>
          <Reveal>
            <p className="lines">{invite.stays.intro}</p>
            <Carousel>
              {invite.stays.hotels.map((h) => (
                <div key={h.name}>
                  <Icon.hotel />
                  <h4>{h.name}</h4>
                  <p>{h.phone}</p>
                  <a className="map-btn" href={mapsUrl(h.maps)} target="_blank" rel="noopener noreferrer"><small>(Tap to open in Maps)</small></a>
                </div>
              ))}
            </Carousel>
          </Reveal>
        </section>

        <div className="quote-wrap"><ArtDivider motif={media.motif} /><Reveal><p className="quote">{invite.quotes[1]}</p></Reveal></div>

        <section className="block">
          <Title>Attendance</Title>
          <Reveal className="panel">
            <RsvpForm couple={`${couple.one} & ${couple.two}`} whatsapp={invite.whatsapp} />
          </Reveal>
        </section>

        <section className="block">
          <Title>Itinerary</Title>
          <Reveal className="itinerary">
            {invite.itinerary.map((it) => {
              const I = Icon[it.icon];
              return (
                <div className="it" key={it.time}>
                  <I />
                  <b>{it.time}</b>
                  <span>{it.label}</span>
                </div>
              );
            })}
          </Reveal>
        </section>

        <section className="block">
          <Title>Our memories</Title>
          <Reveal className="memories">
            {invite.memories.map((m, i) => {
              const src = m.src || media.memories[i];
              return (
                <figure key={m.caption}>
                  {src && <Image src={src} alt={`Memory from ${m.caption}`} fill sizes="(max-width: 448px) 100vw, 448px" style={{ objectFit: "cover" }} />}
                  <figcaption className={src ? "on-photo" : undefined}>{m.caption}</figcaption>
                </figure>
              );
            })}
          </Reveal>
        </section>

        <section className="block">
          <Title>Gift</Title>
          <Reveal className="panel panel--alt">
            <div className="icon-sm"><Icon.gift /></div>
            <p className="lines">{gift.text}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- external QR image */}
            <img className="qr" alt="UPI QR code" src={qrUrl(`upi://pay?pa=${gift.upi}&pn=${couple.one} ${couple.two}`)} />
            <button type="button" className="copy" onClick={copyUpi}>{copied ? "Copied ✓" : `UPI: ${gift.upi}`}</button>
            <div className="account">
              <span>Account holder: <b>{gift.holder}</b></span>
              <span>A/C: {gift.account}</span>
            </div>
          </Reveal>
        </section>

        <section className="block">
          <Title>Photo album</Title>
          <Reveal>
            <p className="accent">Help us capture every moment!</p>
            <div className="icon-sm" style={{ marginTop: 12 }}><Icon.camera /></div>
            <p className="lines">Scan the QR code or tap it to upload your photos to our shared album.</p>
            <a href={invite.album.url} target="_blank" rel="noopener noreferrer" aria-label="Open the shared album">
              {/* eslint-disable-next-line @next/next/no-img-element -- external QR image */}
              <img className="qr" alt="Album QR code" src={qrUrl(invite.album.url)} />
            </a>
            <p className="code">Album code: <b>{invite.album.code}</b></p>
          </Reveal>
        </section>

        <section className="see-you">
          <ArtCorner motif={media.motif} className="tl" />
          <ArtCorner motif={media.motif} className="tr" />
          <Title>See you in…</Title>
          <Countdown target={invite.date} />
          <p className="heart">♥</p>
          {!embed && (
            <button type="button" className="inv-btn share-btn" onClick={share}>Share this invitation ↗</button>
          )}
        </section>
      </main>

      <nav className="color-pick" aria-label="Colours">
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
        <Link className="back" href="/digital-invitations">All designs</Link>
      </nav>
    </div>
  );
}
