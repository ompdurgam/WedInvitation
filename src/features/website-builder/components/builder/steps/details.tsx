"use client";

import { newId } from "../../../lib/defaults";
import { MAX_DAILY_PICS, type GalleryStyle, type Wish } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { hiddenSwitch, OptionalSection, PhotoList, type StepProps, Text } from "../fields";

const GALLERY_LOOKS: { id: GalleryStyle; label: string; hint: string }[] = [
  { id: "stack", label: "▤ Stacked cards", hint: "A pile of photo cards guests swipe through, one at a time." },
  { id: "grid", label: "▦ Normal grid", hint: "Every photo at once in a neat grid." },
];

/** Step 6: gallery photos. */
export function GalleryStep({ data, set }: StepProps) {
  const pics = data.picOfDay ?? [];
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="gallery" title="Photo gallery" first {...sw}>
      <p className={styles.hint}>Photos are resized in your browser before they&apos;re added, so your site stays fast.</p>
      <PhotoList label="Gallery photos" max={18} value={data.gallery} onChange={(gallery) => set({ gallery })} />
      <div className={styles.field}>
        <span className="field-label" id="gallery-style">How guests see them</span>
        <div className={styles.addRow} role="radiogroup" aria-labelledby="gallery-style">
          {GALLERY_LOOKS.map((l) => (
            <button key={l.id} type="button" role="radio" aria-checked={data.galleryStyle === l.id}
              className={`pill ${data.galleryStyle === l.id ? "on" : ""}`} onClick={() => set({ galleryStyle: l.id })}>
              {l.label}
            </button>
          ))}
        </div>
        <p className={styles.hint}>{GALLERY_LOOKS.find((l) => l.id === data.galleryStyle)?.hint}</p>
      </div>
      </OptionalSection>

      <OptionalSection k="picofday" title="Pic of the day" {...sw}>
      <p className={styles.hint}>
        Add up to {MAX_DAILY_PICS} photos. Your site shows a different one each day, counting down to the wedding, and the
        section disappears after the big day.
      </p>
      <PhotoList
        label="Daily photos"
        max={MAX_DAILY_PICS}
        value={pics.map((p) => p.photo)}
        onChange={(photos) => set({ picOfDay: photos.map((photo) => ({ photo, caption: pics.find((p) => p.photo === photo)?.caption ?? "" })) })}
      />
      {pics.map((p, i) => (
        <Text
          key={i}
          label={`Caption for photo ${i + 1} (optional)`}
          value={p.caption}
          onChange={(caption) => set({ picOfDay: pics.map((x, j) => (j === i ? { ...x, caption } : x)) })}
        />
      ))}
      </OptionalSection>
    </>
  );
}

/** Step 7: venue, directions and dress code. */
export function VenueStep({ data, set }: StepProps) {
  const palette = data.palette;
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="venue" title="Venue & directions" first {...sw}>
      <div className="row">
        <Text label="Main venue" value={data.venueName} onChange={(venueName) => set({ venueName })} />
        <Text label="Address" value={data.venueAddress} onChange={(venueAddress) => set({ venueAddress })} />
      </div>
      <Text label="Travel & stay notes" rows={3} value={data.travel} placeholder="Nearest airport, hotel block, parking…" onChange={(travel) => set({ travel })} />
      </OptionalSection>

      <OptionalSection k="dress" title="Dress code" {...sw}>
      <Text label="General note" rows={2} value={data.dressCode} onChange={(dressCode) => set({ dressCode })} />
      <span className="field-label">Colour palette</span>
      <div className={styles.palette}>
        {palette.map((c, i) => (
          <span key={i} className={styles.swatch}>
            <input type="color" aria-label={`Colour ${i + 1}`} value={c} onChange={(e) => set({ palette: palette.map((x, j) => (j === i ? e.target.value : x)) })} />
            <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => set({ palette: palette.filter((_, j) => j !== i) })}>✕</button>
          </span>
        ))}
        {palette.length < 8 && (
          <button type="button" className={styles.addSwatch} onClick={() => set({ palette: [...palette, "#d3af37"] })}>+</button>
        )}
      </div>
      <p className={styles.hint}>Per-event dress codes come from the Events step.</p>
      </OptionalSection>
    </>
  );
}

/** Step 8: RSVP, guest wishes and shagun. */
export function GuestsStep({ data, set }: StepProps) {
  const wishes = data.wishes;
  const update = (id: string, patch: Partial<Wish>) => set({ wishes: wishes.map((w) => (w.id === id ? { ...w, ...patch } : w)) });
  const sw = hiddenSwitch(data.hidden, set);
  return (
    <>
      <OptionalSection k="rsvp" title="RSVP" first {...sw}>
      <div className="row">
        <Text label="WhatsApp number" type="tel" value={data.wa} placeholder="91XXXXXXXXXX" onChange={(wa) => set({ wa })} />
        <Text label="Reply by" type="date" value={data.rsvpBy} onChange={(rsvpBy) => set({ rsvpBy })} />
      </div>
      <Text
        label="Or a Google Form link"
        type="url"
        value={data.form}
        placeholder="https://forms.gle/…"
        hint="With a WhatsApp number, guests fill an RSVP form (events, guests, meal) that arrives in your WhatsApp ready to read."
        onChange={(form) => set({ form })}
      />
      </OptionalSection>

      <OptionalSection k="wishes" title="Guest wishes" {...sw}>
      <p className={styles.hint}>Guests send wishes to your WhatsApp. Add your favourites here to show them on the wishes wall.</p>
      {wishes.map((w) => (
        <div className={styles.familyRow} key={w.id}>
          <input className="input" aria-label="From" placeholder="From" value={w.name} onChange={(e) => update(w.id, { name: e.target.value })} />
          <input className="input" aria-label="Wish" placeholder="Their wish" value={w.text} onChange={(e) => update(w.id, { text: e.target.value })} />
          <button type="button" className={styles.textBtn} aria-label="Remove wish" onClick={() => set({ wishes: wishes.filter((x) => x.id !== w.id) })}>✕</button>
        </div>
      ))}
      <button type="button" className="link-cta" onClick={() => set({ wishes: [...wishes, { id: newId("w"), name: "", text: "" }] })}>+ Add a wish</button>
      </OptionalSection>

      <OptionalSection k="gifts" title="Shagun & gifts" {...sw}>
      <div className="row">
        <Text label="UPI ID" value={data.upi} placeholder="name@bank" onChange={(upi) => set({ upi })} />
        <Text label="Gift registry link" type="url" value={data.registry} placeholder="https://…" onChange={(registry) => set({ registry })} />
      </div>
      </OptionalSection>

      <p className={styles.panelTitle} style={{ marginTop: 28 }}>Thank-you note</p>
      <Text label="Thank-you message" rows={2} value={data.thanks} onChange={(thanks) => set({ thanks })} />
    </>
  );
}
