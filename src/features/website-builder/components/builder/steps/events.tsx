"use client";

import { newId } from "../../../lib/defaults";
import { firstRoleOf, ROLE_LABEL, roleAt, type Role } from "../../../lib/roles";
import type { FamilyMember, WeddingEvent } from "../../../lib/types";
import styles from "../../WebsiteBuilder.module.css";
import { hiddenSwitch, ItemTools, OptionalSection, type StepProps, Text } from "../fields";

const SUGGESTED = ["Haldi", "Mehendi", "Sangeet", "Wedding", "Reception", "Cocktail"];

/** Step 4: every event with its date, time, venue and dress code (grouped into days on the site). */
export function EventsStep({ data, set }: StepProps) {
  const list = data.events;
  const update = (id: string, patch: Partial<WeddingEvent>) => set({ events: list.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)) });
  const add = (name = "") => set({ events: [...list, { id: newId("e"), name, date: data.date, time: "19:00", venue: "", dress: "" }] });
  const missing = SUGGESTED.filter((n) => !list.some((ev) => ev.name.toLowerCase() === n.toLowerCase()));

  return (
    <>
      <OptionalSection k="events" title="Events & schedule" first {...hiddenSwitch(data.hidden, set)}>
      <p className={styles.hint}>Events on the same date are grouped into one day on your site, in time order.</p>
      {list.map((ev) => (
        <div className={styles.item} key={ev.id}>
          <ItemTools label={ev.name || "event"} onRemove={() => set({ events: list.filter((x) => x.id !== ev.id) })} />
          <div className="row">
            <Text label="Event" value={ev.name} onChange={(name) => update(ev.id, { name })} />
            <Text label="Venue" value={ev.venue} onChange={(venue) => update(ev.id, { venue })} />
          </div>
          <div className="row">
            <Text label="Date" type="date" value={ev.date} onChange={(date) => update(ev.id, { date })} />
            <Text label="Time" type="time" value={ev.time} onChange={(time) => update(ev.id, { time })} />
          </div>
          <Text label="Dress code" value={ev.dress} placeholder="Shades of yellow" onChange={(dress) => update(ev.id, { dress })} />
        </div>
      ))}
      <div className={styles.addRow}>
        <button type="button" className="link-cta" onClick={() => add()}>+ Add an event</button>
        {missing.slice(0, 3).map((n) => (
          <button key={n} type="button" className="pill" onClick={() => add(n)}>+ {n}</button>
        ))}
      </div>
      </OptionalSection>
    </>
  );
}

/** "Bride's family (Ananya)" */
const familyTitle = (role: Role, name: string) => `${ROLE_LABEL[role]}'s family${name ? ` (${name})` : ""}`;

/** Step 5: both families. */
export function FamilyStep({ data, set }: StepProps) {
  const list = data.family;
  const update = (id: string, patch: Partial<FamilyMember>) => set({ family: list.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const side = (key: "p1" | "p2", title: string) => (
    <div className={styles.familyCol}>
      <p className={styles.itemTitle}>{title}</p>
      {list.filter((f) => f.side === key).map((f) => (
        <div className={styles.familyRow} key={f.id}>
          <input className="input" aria-label="Name" placeholder="Name" value={f.name} onChange={(e) => update(f.id, { name: e.target.value })} />
          <input className="input" aria-label="Relation" placeholder="Relation" value={f.relation} onChange={(e) => update(f.id, { relation: e.target.value })} />
          <button type="button" className={styles.textBtn} aria-label={`Remove ${f.name || "member"}`} onClick={() => set({ family: list.filter((x) => x.id !== f.id) })}>✕</button>
        </div>
      ))}
      <button type="button" className="link-cta" onClick={() => set({ family: [...list, { id: newId("f"), side: key, name: "", relation: "" }] })}>+ Add family member</button>
    </div>
  );
  return (
    <>
      <OptionalSection k="family" title="Family introduction" first {...hiddenSwitch(data.hidden, set)}>
        {side("p1", familyTitle(roleAt(firstRoleOf(data), 1), data.p1))}
        {side("p2", familyTitle(roleAt(firstRoleOf(data), 2), data.p2))}
      </OptionalSection>
    </>
  );
}
