"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function RsvpForm({ couple, whatsapp }: { couple: string; whatsapp: string }) {
  const [open, setOpen] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const msg = [
      `RSVP for ${couple}`,
      `Name: ${f.name}`,
      `Attending: ${f.attend}`,
      `Guests: ${f.guests}`,
      `Diet: ${f.diet || "-"}`,
      `Shuttle: ${f.bus}`,
      `Note: ${f.msg || "-"}`,
    ].join("\n");
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  };

  return (
    <>
      <p className="accent">Will you join us?</p>
      <button type="button" className="env-icon" aria-expanded={open} onClick={() => setOpen((o) => !o)} style={{ marginTop: 12 }}>
        <Icon.envelope />
        <small>{open ? "Close" : "Tap the envelope"}</small>
      </button>
      {open && (
        <form onSubmit={submit}>
          <label htmlFor="rsvp-name">Your name</label>
          <input id="rsvp-name" name="name" required autoFocus />
          <label htmlFor="rsvp-attend">Will you attend?</label>
          <select id="rsvp-attend" name="attend"><option>Yes, happily!</option><option>Sadly, no</option></select>
          <label htmlFor="rsvp-guests">Number of guests</label>
          <input id="rsvp-guests" name="guests" type="number" min={1} max={10} defaultValue={1} />
          <label htmlFor="rsvp-diet">Dietary needs</label>
          <input id="rsvp-diet" name="diet" placeholder="Vegetarian, Jain, allergies…" />
          <label htmlFor="rsvp-bus">Need the shuttle?</label>
          <select id="rsvp-bus" name="bus"><option>Yes</option><option>No</option></select>
          <label htmlFor="rsvp-msg">A note for the couple</label>
          <textarea id="rsvp-msg" name="msg" rows={3} />
          <div style={{ textAlign: "center" }}><button className="inv-btn">Send RSVP on WhatsApp</button></div>
        </form>
      )}
    </>
  );
}
