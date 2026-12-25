"use client";

import { newId } from "../../../lib/defaults";
import { MAX_STORY_PHOTOS, type Milestone } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { hiddenSwitch, ItemTools, move, OptionalSection, PhotoList, type StepProps, Text } from "../fields";

const IDEAS = ["How we met", "First conversation", "First date", "Our journey", "The proposal", "Engagement"];

/** Step 3: love-story timeline plus the pre-wedding shoot and film. */
export function StoryStep({ data, set }: StepProps) {
  const list = data.milestones;
  const update = (id: string, patch: Partial<Milestone>) => set({ milestones: list.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  const add = (title = "") => set({ milestones: [...list, { id: newId("m"), when: "", title, text: "", photos: [] }] });
  const missing = IDEAS.filter((i) => !list.some((m) => m.title.toLowerCase() === i.toLowerCase()));
  const sw = hiddenSwitch(data.hidden, set);

  return (
    <>
      <OptionalSection k="story" title="Our love story" first {...sw}>
      <Text label="Intro line" value={data.story} onChange={(story) => set({ story })} />
      {list.map((m, i) => (
        <div className={styles.item} key={m.id}>
          <ItemTools
            label={m.title || "milestone"}
            onUp={i ? () => set({ milestones: move(list, i, -1) }) : undefined}
            onDown={i < list.length - 1 ? () => set({ milestones: move(list, i, 1) }) : undefined}
            onRemove={() => set({ milestones: list.filter((x) => x.id !== m.id) })}
          />
          <div className="row">
            <Text label="Moment" value={m.title} onChange={(title) => update(m.id, { title })} />
            <Text label="When" value={m.when} placeholder="June 2019" onChange={(when) => update(m.id, { when })} />
          </div>
          <Text label="What happened" rows={2} value={m.text} onChange={(text) => update(m.id, { text })} />
          <PhotoList label="Photos (optional)" max={MAX_STORY_PHOTOS} value={m.photos} onChange={(photos) => update(m.id, { photos })} />
        </div>
      ))}
      <div className={styles.addRow}>
        <button type="button" className="link-cta" onClick={() => add()}>+ Add a moment</button>
        {missing.slice(0, 3).map((t) => (
          <button key={t} type="button" className="pill" onClick={() => add(t)}>+ {t}</button>
        ))}
      </div>
      </OptionalSection>

      <OptionalSection k="prewedding" title="Pre-wedding shoot" {...sw}>
      <PhotoList label="Pre-wedding photos" max={6} value={data.preweddingPhotos} onChange={(preweddingPhotos) => set({ preweddingPhotos })} />
      <Text
        label="Pre-wedding film"
        type="url"
        value={data.preweddingVideo}
        placeholder="https://youtu.be/…"
        hint="Paste a YouTube or Vimeo link; it plays right on your site."
        onChange={(preweddingVideo) => set({ preweddingVideo })}
      />
      </OptionalSection>
    </>
  );
}
