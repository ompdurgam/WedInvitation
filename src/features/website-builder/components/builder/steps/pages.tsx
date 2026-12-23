"use client";

import { newId } from "../../../lib/defaults";
import { MAX_CUSTOM_PAGES, type CustomPage } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { ItemTools, move, PhotoList, type StepProps, Text } from "../fields";

/** Ready-made starting points; the couple can rename and rewrite everything. */
const IDEAS: { title: string; subtitle: string; text: string; linkLabel?: string }[] = [
  { title: "Things to do", subtitle: "While you're in town", text: "Our favourite places to eat, shop and explore near the venue." },
  { title: "Travel tips", subtitle: "Getting here", text: "Nearest airport and railway station, taxis, and the best time to arrive." },
  { title: "Our playlist", subtitle: "Songs we love", text: "The songs that tell our story. Add your favourite and dance with us!", linkLabel: "Listen on Spotify" },
  { title: "Bridal party", subtitle: "Our favourite people", text: "The friends and cousins standing by our side." },
  { title: "Our pets", subtitle: "The real stars", text: "Say hello to the furry members of the family." },
  { title: "Share your photos", subtitle: "#OurWeddingHashtag", text: "Use our hashtag when you post, so we can see the day through your eyes.", linkLabel: "Upload photos" },
];

const blank = (idea?: (typeof IDEAS)[number]): CustomPage => ({
  id: newId("pg"),
  title: idea?.title ?? "",
  subtitle: idea?.subtitle ?? "",
  text: idea?.text ?? "",
  photos: [],
  linkLabel: idea?.linkLabel ?? "",
  linkUrl: "",
});

/** The couple's own pages, each shown as an extra tab on the site. */
export function PagesStep({ data, set }: StepProps) {
  const list = data.customPages ?? [];
  const save = (customPages: CustomPage[]) => set({ customPages });
  const update = (id: string, patch: Partial<CustomPage>) => save(list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const full = list.length >= MAX_CUSTOM_PAGES;
  const unused = IDEAS.filter((i) => !list.some((p) => p.title.toLowerCase() === i.title.toLowerCase()));

  return (
    <>
      <p className={styles.panelTitle}>Your own pages</p>
      <p className={styles.hint}>
        Add anything that matters to you: things to do in town, your playlist, your pets. Each page gets its own tab in your
        site&apos;s menu, after the other sections. Up to {MAX_CUSTOM_PAGES} pages.
      </p>
      {list.map((p, i) => (
        <div className={styles.item} key={p.id}>
          <ItemTools
            label={p.title || "page"}
            onUp={i ? () => save(move(list, i, -1)) : undefined}
            onDown={i < list.length - 1 ? () => save(move(list, i, 1)) : undefined}
            onRemove={() => save(list.filter((x) => x.id !== p.id))}
          />
          <div className="row">
            <Text label="Tab name" value={p.title} placeholder="Things to do" onChange={(title) => update(p.id, { title })} />
            <Text label="Small line above (optional)" value={p.subtitle} placeholder="While you're in town" onChange={(subtitle) => update(p.id, { subtitle })} />
          </div>
          <Text label="What you want to say" rows={4} value={p.text} hint="Leave an empty line to start a new paragraph." onChange={(text) => update(p.id, { text })} />
          <PhotoList label="Photos (optional)" max={6} value={p.photos} onChange={(photos) => update(p.id, { photos })} />
          <div className="row">
            <Text label="Button text (optional)" value={p.linkLabel} placeholder="Open link" onChange={(linkLabel) => update(p.id, { linkLabel })} />
            <Text label="Button link" type="url" value={p.linkUrl} placeholder="https://…" onChange={(linkUrl) => update(p.id, { linkUrl })} />
          </div>
        </div>
      ))}
      {full ? (
        <p className={styles.hint}>You&apos;ve added the most pages a site can have. Remove one to add another.</p>
      ) : (
        <div className={styles.addRow}>
          <button type="button" className="link-cta" onClick={() => save([...list, blank()])}>+ Add a blank page</button>
          {unused.slice(0, 4).map((idea) => (
            <button key={idea.title} type="button" className="pill" onClick={() => save([...list, blank(idea)])}>+ {idea.title}</button>
          ))}
        </div>
      )}
    </>
  );
}
