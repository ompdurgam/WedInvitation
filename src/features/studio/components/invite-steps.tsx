"use client";

import { useMemo, useState } from "react";
import { DESIGNS, designSlug, FAITH_LABELS, OPENING_LABELS, OPENINGS, type Faith, type InviteData, type InviteSection } from "@/features/digital-invite";
import { INVITE_SECTION_LABELS, INVITE_SECTIONS, type IconName } from "@/features/digital-invite/lib/types";
import { CoupleNames, editorStyles as f, firstRoleOf, hiddenSwitch, ItemTools, move, OptionalSection, PhotoField, roleAt, SectionToggles, SHOW_PREVIEW_EVENT, Text } from "@/features/website-builder";
import { PLAY_OPENING_EVENT } from "./InvitePreviewFrame";
import styles from "./studio.module.css";

export type InviteStepProps = { data: InviteData; set: (patch: Partial<InviteData>) => void };

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Update one item of a list field by id. */
function listOps<K extends "places" | "shuttle" | "hotels" | "itinerary" | "memories">(data: InviteData, set: InviteStepProps["set"], key: K) {
  type Item = InviteData[K][number];
  const list = data[key] as Item[];
  const put = (next: Item[]) => set({ [key]: next } as Partial<InviteData>);
  return {
    list,
    update: (id: string, patch: Partial<Item>) => put(list.map((x) => (x.id === id ? { ...x, ...patch } : x))),
    remove: (id: string) => put(list.filter((x) => x.id !== id)),
    up: (i: number) => put(move(list, i, -1)),
    down: (i: number) => put(move(list, i, 1)),
    add: (item: Omit<Item, "id">) => put([...list, { ...item, id: uid(key[0]) } as Item]),
  };
}

// ---------- 1. design ----------
/** How many designs show before "Show all", so phones don't scroll past 34 cards. */
const FIRST_DESIGNS = 8;

export function DesignStep({ data, set }: InviteStepProps) {
  const [faith, setFaith] = useState<Faith | "any">("any");
  const [all, setAll] = useState(false);
  const current = DESIGNS.find((d) => d.id === data.design) ?? DESIGNS[0];
  const colour = current.colors.find((c) => c.id === data.color) ?? current.colors[0];
  // only offer filters for faiths that have designs
  const faiths = useMemo(() => [...new Set(DESIGNS.map((d) => d.faith))].filter((x) => x !== "all"), []);
  const matching = faith === "any" ? DESIGNS : DESIGNS.filter((d) => d.faith === faith);
  const shown = all || faith !== "any" ? matching : matching.slice(0, FIRST_DESIGNS);

  return (
    <>
      <p className={f.panelTitle}>Design &amp; colour</p>
      <div className={styles.current}>
        <i style={{ background: colour.swatch }} aria-hidden />
        <div>
          <small>Your design</small>
          <b>{current.name} · {colour.label}</b>
        </div>
        <a href={`/demo/${designSlug(current.id, colour.id)}${data.opening ? `?opening=${data.opening}` : ""}`} target="_blank" rel="noopener noreferrer">See it full size ↗</a>
      </div>

      <div className={styles.filters} role="radiogroup" aria-label="Show designs for">
        {(["any", "all", ...faiths] as const).map((x) => (
          <button key={x} type="button" role="radio" aria-checked={faith === x} className={`pill ${faith === x ? "on" : ""}`} onClick={() => { setFaith(x); setAll(false); }}>
            {x === "any" ? "All designs" : x === "all" ? "Any wedding" : FAITH_LABELS[x].split(" · ")[0]}
          </button>
        ))}
      </div>

      <div className={styles.designs}>
        {shown.map((d) => {
          const on = d.id === data.design;
          return (
            <div key={d.id} className={`${styles.designOpt} ${on ? styles.designOn : ""}`}>
              <button type="button" className={styles.designName} onClick={() => set({ design: d.id, color: d.colors[0].id })} aria-pressed={on}>
                <b>{d.name}</b>
                <span>{d.faith !== "all" && <em>{FAITH_LABELS[d.faith]} · </em>}{d.tagline}</span>
              </button>
              <div className={styles.dots}>
                {d.colors.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={styles.dot}
                    style={{ background: c.swatch }}
                    aria-label={`${d.name}, ${c.label}`}
                    aria-pressed={on && colour.id === c.id}
                    title={c.label}
                    onClick={() => set({ design: d.id, color: c.id })}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {shown.length < matching.length && (
        <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => setAll(true)}>
          Show all {matching.length} designs
        </button>
      )}
      <OpeningPicker data={data} set={set} />
    </>
  );
}

/** Play the chosen opening in the live preview (on phones, the preview sheet opens first). */
const watchOpening = () => {
  window.dispatchEvent(new Event(SHOW_PREVIEW_EVENT));
  window.dispatchEvent(new Event(PLAY_OPENING_EVENT));
};

/** The opening animation: the design's own, or any other the couple prefers. */
function OpeningPicker({ data, set }: InviteStepProps) {
  const design = DESIGNS.find((d) => d.id === data.design) ?? DESIGNS[0];
  const own = design.opening ?? "envelope";
  const current = (OPENINGS as readonly string[]).includes(data.opening) ? data.opening : own;
  return (
    <>
      <p className={f.panelTitle} style={{ marginTop: 20 }}>Opening animation</p>
      <p className={f.hint}>What guests see first, before they tap. Pick one and it plays in the preview.</p>
      <div className={styles.chips} role="radiogroup" aria-label="Opening animation">
        {OPENINGS.map((o) => {
          const on = current === o;
          return (
            <button key={o} type="button" role="radio" aria-checked={on} className={`pill ${on ? "on" : ""}`}
              onClick={() => {
                set({ opening: o === own ? "" : o });
                // on a big screen the preview is beside the form: play it straight away
                if (window.matchMedia("(min-width: 1024px)").matches) window.dispatchEvent(new Event(PLAY_OPENING_EVENT));
              }}>
              {OPENING_LABELS[o]}{o === own && <small> · design&apos;s own</small>}
            </button>
          );
        })}
      </div>
      <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={watchOpening}>
        ▶ Watch “{OPENING_LABELS[current as keyof typeof OPENING_LABELS]}” with your names
      </button>
    </>
  );
}

// ---------- 2. couple ----------
export function CoupleStep({ data, set }: InviteStepProps) {
  return (
    <>
      <p className={f.panelTitle}>Couple &amp; date</p>
      <CoupleNames
        first={firstRoleOf(data)}
        one={data.one}
        two={data.two}
        onNames={(one, two) => set({ one, two })}
        onSwap={() => set({ firstRole: roleAt(firstRoleOf(data), 2), one: data.two, two: data.one })}
      />
      <Text label="Wedding date and time" type="datetime-local" value={data.date} onChange={(date) => set({ date })} hint="The countdown runs to this moment (India time)." />
      <PhotoField label="Cover photo" value={data.cover} onChange={(cover) => set({ cover })} />
      <p className={f.hint}>Leave empty to use the design&apos;s own photo.</p>
      <Text label="Opening quote" rows={2} value={data.quote1} onChange={(quote1) => set({ quote1 })} />
      <Text label="Second quote" rows={2} value={data.quote2} onChange={(quote2) => set({ quote2 })} />
    </>
  );
}

// ---------- 3. venues ----------
export function VenuesStep({ data, set }: InviteStepProps) {
  const p = listOps(data, set, "places");
  return (
    <>
      <p className={f.panelTitle}>Ceremony &amp; reception</p>
      {p.list.map((x, i) => (
        <div className={f.item} key={x.id}>
          <ItemTools label={x.title || "venue"} onUp={i ? () => p.up(i) : undefined} onDown={i < p.list.length - 1 ? () => p.down(i) : undefined} onRemove={() => p.remove(x.id)} />
          <div className="row">
            <Text label="Heading" value={x.title} onChange={(title) => p.update(x.id, { title })} placeholder="Ceremony" />
            <Text label="Time" value={x.time} onChange={(time) => p.update(x.id, { time })} placeholder="4:30 PM" />
          </div>
          <Text label="Venue name" value={x.name} onChange={(name) => p.update(x.id, { name })} />
          <Text label="Address" rows={2} value={x.address} onChange={(address) => p.update(x.id, { address })} />
          <Text label="Google Maps search" value={x.maps} onChange={(maps) => p.update(x.id, { maps })} hint="What guests' Maps app should search for, e.g. “Jagdish Temple Udaipur”." />
        </div>
      ))}
      <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => p.add({ title: "", name: "", address: "", time: "", maps: "" })}>+ Add a venue</button>
    </>
  );
}

// ---------- 4. travel ----------
export function TravelStep({ data, set }: InviteStepProps) {
  const s = listOps(data, set, "shuttle");
  const h = listOps(data, set, "hotels");
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="dress" title="Dress code" first {...sw}>
        <Text label="Style" value={data.dressTitle} onChange={(dressTitle) => set({ dressTitle })} placeholder="Festive" />
        <Text label="Details" rows={2} value={data.dressText} onChange={(dressText) => set({ dressText })} />
      </OptionalSection>

      <OptionalSection k="shuttle" title="Shuttle" {...sw}>
      <Text label="Intro" rows={2} value={data.shuttleIntro} onChange={(shuttleIntro) => set({ shuttleIntro })} />
      {s.list.map((x) => (
        <div className={f.item} key={x.id}>
          <ItemTools label={x.label || "stop"} onRemove={() => s.remove(x.id)} />
          <div className="row">
            <Text label="Label" value={x.label} onChange={(label) => s.update(x.id, { label })} placeholder="Going" />
            <Text label="Time" value={x.time} onChange={(time) => s.update(x.id, { time })} />
          </div>
          <Text label="Route" value={x.route} onChange={(route) => s.update(x.id, { route })} />
          <Text label="Pick-up point (Maps search)" value={x.maps} onChange={(maps) => s.update(x.id, { maps })} />
        </div>
      ))}
      <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => s.add({ label: "", route: "", time: "", maps: "" })}>+ Add a shuttle</button>
      </OptionalSection>

      <OptionalSection k="stays" title="Where to stay" {...sw}>
      <Text label="Intro" rows={2} value={data.staysIntro} onChange={(staysIntro) => set({ staysIntro })} />
      {h.list.map((x) => (
        <div className={f.item} key={x.id}>
          <ItemTools label={x.name || "hotel"} onRemove={() => h.remove(x.id)} />
          <div className="row">
            <Text label="Hotel" value={x.name} onChange={(name) => h.update(x.id, { name })} />
            <Text label="Phone" type="tel" value={x.phone} onChange={(phone) => h.update(x.id, { phone })} />
          </div>
          <Text label="Maps search" value={x.maps} onChange={(maps) => h.update(x.id, { maps })} />
        </div>
      ))}
      <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => h.add({ name: "", phone: "", maps: "" })}>+ Add a hotel</button>
      </OptionalSection>
    </>
  );
}

// ---------- 5. day plan & photos ----------
const ICONS: { id: IconName; label: string }[] = [
  { id: "ceremony", label: "Ceremony" },
  { id: "cocktail", label: "Drinks" },
  { id: "dinner", label: "Dinner" },
  { id: "party", label: "Party" },
];

export function PlanStep({ data, set }: InviteStepProps) {
  const it = listOps(data, set, "itinerary");
  const m = listOps(data, set, "memories");
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="itinerary" title="Itinerary" first {...sw}>
      {it.list.map((x, i) => (
        <div className={f.item} key={x.id}>
          <ItemTools label={x.label || "item"} onUp={i ? () => it.up(i) : undefined} onDown={i < it.list.length - 1 ? () => it.down(i) : undefined} onRemove={() => it.remove(x.id)} />
          <div className="row">
            <Text label="Time" value={x.time} onChange={(time) => it.update(x.id, { time })} placeholder="19:00h" />
            <Text label="What happens" value={x.label} onChange={(label) => it.update(x.id, { label })} />
          </div>
          <div className={f.field}>
            <span className="field-label">Icon</span>
            <div className={styles.chips}>
              {ICONS.map((ic) => (
                <button key={ic.id} type="button" className={`pill ${x.icon === ic.id ? "on" : ""}`} onClick={() => it.update(x.id, { icon: ic.id })}>{ic.label}</button>
              ))}
            </div>
          </div>
        </div>
      ))}
      <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => it.add({ time: "", label: "", icon: "party" })}>+ Add to the day</button>
      </OptionalSection>

      <OptionalSection k="memories" title="Our memories" {...sw}>
      <p className={f.hint}>Three photos look best. Empty photos use the design&apos;s pictures.</p>
      {m.list.map((x) => (
        <div className={f.item} key={x.id}>
          <ItemTools label={x.caption || "photo"} onRemove={() => m.remove(x.id)} />
          <PhotoField label="Photo" value={x.src} onChange={(src) => m.update(x.id, { src })} />
          <Text label="Caption" value={x.caption} onChange={(caption) => m.update(x.id, { caption })} placeholder="2019" />
        </div>
      ))}
      {m.list.length < 6 && (
        <button type="button" className={`btn btn-ghost btn-sm ${styles.add}`} onClick={() => m.add({ src: "", caption: "" })}>+ Add a memory</button>
      )}
      </OptionalSection>
    </>
  );
}

// ---------- 6. gift & album ----------
export function GiftStep({ data, set }: InviteStepProps) {
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="rsvp" title="RSVP" first {...sw}>
      <Text label="WhatsApp number for replies" type="tel" value={data.whatsapp} onChange={(whatsapp) => set({ whatsapp: whatsapp.replace(/[^\d]/g, "") })} placeholder="919876543210" hint="With country code, digits only. Guests' replies open a WhatsApp chat with this number." />
      </OptionalSection>

      <OptionalSection k="gift" title="Gift (shagun)" {...sw}>
      <Text label="Message" rows={2} value={data.giftText} onChange={(giftText) => set({ giftText })} />
      <Text label="UPI ID" value={data.upi} onChange={(upi) => set({ upi: upi.trim() })} placeholder="name@upi" />
      <div className="row">
        <Text label="Account holder" value={data.holder} onChange={(holder) => set({ holder })} />
        <Text label="Account number" value={data.account} onChange={(account) => set({ account })} />
      </div>
      </OptionalSection>

      <OptionalSection k="album" title="Shared photo album" {...sw}>
      <Text label="Album link" type="url" value={data.albumUrl} onChange={(albumUrl) => set({ albumUrl: albumUrl.trim() })} placeholder="https://photos.app.goo.gl/…" />
      <Text label="Album code (optional)" value={data.albumCode} onChange={(albumCode) => set({ albumCode })} />
      </OptionalSection>
    </>
  );
}

// ---------- 7. sections & publish ----------
export function FinishStep({ data, set, onPublish, live }: InviteStepProps & { onPublish: () => void; live: boolean }) {
  const sw = hiddenSwitch<InviteSection>(data.hidden, set);
  return (
    <>
      <p className={f.panelTitle}>Sections</p>
      <p className={f.hint}>Switch off anything you don&apos;t need. Empty lists are hidden automatically.</p>
      <div style={{ marginTop: 12 }}>
        <SectionToggles className={styles.chips} keys={INVITE_SECTIONS} labels={INVITE_SECTION_LABELS} {...sw} />
      </div>
      <button type="button" className="btn btn-primary" style={{ marginTop: 24, width: "100%" }} onClick={onPublish}>
        {live ? "Share your invitation →" : "Publish your invitation →"}
      </button>
    </>
  );
}
