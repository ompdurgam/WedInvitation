import type { CustomPage, SectionKey, SiteData, SiteTheme } from "../types";
import {
  calendarLink,
  directionsLink,
  escapeHtml as e,
  formatDate,
  formatDay,
  formatTime,
  mapsEmbed,
  mapsLink,
  safeUrl,
  videoEmbed,
} from "./utils";

export type Ctx = { s: SiteData; t: SiteTheme; couple: string; img: (u: string) => string };

/** A rendered section, or null when the couple hasn't filled it in. */
export type Section = { key: SectionKey | `page-${string}`; nav: string; html: string } | null;

const head = (eyebrow: string, title: string, lead = "") =>
  `<div class="rv"><div class="eyebrow">${eyebrow}</div><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</div>`;

const photo = (src: string, alt: string, cls = "") => (src ? `<img class="${cls}" src="${e(src)}" alt="${e(alt)}" loading="lazy">` : "");

// ---------- 1. Welcome ----------
const welcome = ({ s }: Ctx): Section =>
  s.welcome.trim()
    ? {
        key: "welcome",
        nav: "Welcome",
        html: `<div class="rv">
  ${s.blessing ? `<div class="eyebrow">${e(s.blessing)}</div>` : ""}
  <h2>Welcome to our <em>wedding</em></h2>
  <div class="orn">❦</div>
  <p class="lead">${e(s.welcome)}</p></div>`,
      }
    : null;

// ---------- 2. Meet the couple ----------
function couple({ s, img }: Ctx): Section {
  const person = (p: SiteData["partner1"], fallback: string) => {
    const src = img(p.photo);
    const name = p.name || fallback;
    return `<div class="card person rv">
  ${src ? `<img class="avatar" src="${e(src)}" alt="${e(name)}" loading="lazy">` : `<div class="avatar mono" aria-hidden="true">${e(name.trim()[0] ?? "")}</div>`}
  <h3>${e(name.split(" ")[0])}</h3>
  ${p.parents ? `<div class="parents">${e(p.parents)}</div>` : ""}
  ${p.bio ? `<p>${e(p.bio)}</p>` : ""}
</div>`;
  };
  if (!s.partner1.bio && !s.partner2.bio && !s.partner1.photo && !s.partner2.photo) return null;
  return {
    key: "couple",
    nav: "The couple",
    html: `${head("The bride &amp; groom", "Meet the <em>couple</em>")}
<div class="couple">${person(s.partner1, s.p1)}<div class="and" aria-hidden="true">&amp;</div>${person(s.partner2, s.p2)}</div>`,
  };
}

// ---------- 3. Love story timeline ----------
function story({ s, img }: Ctx): Section {
  const items = s.milestones.filter((m) => m.title || m.text);
  if (!items.length) return null;
  return {
    key: "story",
    nav: "Our story",
    html: `${head("Our love story", "How it all <em>began</em>", e(s.story))}
<div class="timeline">${items
      .map(
        (m) => `<div class="ms rv">
  ${m.when ? `<div class="when">${e(m.when)}</div>` : ""}
  <h3>${e(m.title)}</h3>
  ${m.text ? `<p>${e(m.text)}</p>` : ""}
  ${photo(img(m.photo), m.title)}
</div>`,
      )
      .join("")}</div>`,
  };
}

// ---------- 4. Pre-wedding photoshoot & video ----------
function prewedding({ s, img }: Ctx): Section {
  const photos = s.preweddingPhotos.map(img).filter(Boolean);
  const video = videoEmbed(s.preweddingVideo);
  if (!photos.length && !video) return null;
  return {
    key: "prewedding",
    nav: "Pre-wedding",
    html: `${head("Before the big day", "Our <em>pre-wedding</em>")}
${photos.length ? `<div class="collage rv" data-gallery>${photos.map((p, i) => photo(p, `Pre-wedding photo ${i + 1}`)).join("")}</div>` : ""}
${video ? `<div class="video rv"><iframe src="${e(video)}" title="Our pre-wedding film" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>` : ""}`,
  };
}

// ---------- 5. Countdown ----------
const countdown = ({ s, couple }: Ctx): Section => {
  if (!s.date) return null;
  const main = s.events.find((ev) => ev.date === s.date) ?? s.events[0];
  return {
    key: "countdown",
    nav: "Countdown",
    html: `${head("Save the date", `${e(formatDate(s.date))}`, "Counting every moment until we say “I do”.")}
<div class="cd rv" id="cd" aria-live="off"></div>
<p style="margin-top:22px"><a class="link" target="_blank" rel="noopener" href="${calendarLink(`${couple}'s wedding`, s.date, main?.time ?? "18:00", main?.venue ?? s.city)}">Add the wedding to your calendar</a></p>`,
  };
};

// ---------- 5b. Pic of the day ----------
// All photos are in the page; the site script shows today's one, counting down to the
// wedding, so the same file works whenever it's opened. Without JavaScript the first shows.
function picofday({ s, img }: Ctx): Section {
  const pics = (s.picOfDay ?? []).map((p) => ({ src: img(p.photo), caption: p.caption.trim() })).filter((p) => p.src);
  if (!pics.length || !s.date) return null;
  return {
    key: "picofday",
    nav: "Pic of the day",
    html: `${head("A new photo every day", "Pic of the <em>day</em>")}
<div class="potd rv" data-potd="${e(s.date)}">
  <p class="potd-when" aria-live="polite"></p>
  ${pics.map((p, i) => `<figure class="potd-pic"${i ? " hidden" : ""}><img src="${e(p.src)}" alt="${e(p.caption || `Photo ${i + 1}`)}" loading="lazy">${p.caption ? `<figcaption>${e(p.caption)}</figcaption>` : ""}</figure>`).join("")}
  <div class="potd-dots" aria-hidden="true">${pics.map(() => "<i></i>").join("")}</div>
</div>`,
  };
}

// ---------- 6. Events & schedule (grouped by day) ----------
function events({ s, couple }: Ctx): Section {
  const list = [...s.events].filter((ev) => ev.name).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  if (!list.length) return null;
  const days = [...new Set(list.map((ev) => ev.date))];
  const tabs = days.length > 1
    ? `<div class="tabs" role="tablist">${days.map((d, i) => `<button type="button" role="tab" data-day="${i}" class="${i ? "" : "on"}">Day ${i + 1} · ${e(formatDay(d))}</button>`).join("")}</div>`
    : `<p class="note" style="margin-top:18px">${e(formatDate(days[0]))}</p>`;
  const panels = days
    .map(
      (d, i) => `<div class="day ${i ? "" : "on"}" data-panel="${i}">${list
        .filter((ev) => ev.date === d)
        .map(
          (ev) => `<article class="card ev">
  <div class="time">${e(formatTime(ev.time))}</div>
  <h3>${e(ev.name)}</h3>
  <p>${e(ev.venue)}${s.city ? `, ${e(s.city)}` : ""}</p>
  <div>${ev.dress ? `<span class="chip">👗 ${e(ev.dress)}</span>` : ""}</div>
  <div class="links">
    <a class="link" href="${mapsLink(`${ev.venue} ${s.city}`)}" target="_blank" rel="noopener">Map ↗</a>
    <a class="link" href="${calendarLink(`${ev.name} · ${couple}`, ev.date, ev.time, ev.venue)}" target="_blank" rel="noopener">Add to calendar</a>
  </div>
</article>`,
        )
        .join("")}</div>`,
    )
    .join("");
  return {
    key: "events",
    nav: "Events",
    html: `${head("The celebrations", "Events &amp; <em>schedule</em>")}<div class="rv">${tabs}${panels}</div>`,
  };
}

// ---------- 7. Family ----------
function family({ s }: Ctx): Section {
  const side = (k: "p1" | "p2") => s.family.filter((f) => f.side === k && f.name);
  const a = side("p1");
  const b = side("p2");
  if (!a.length && !b.length) return null;
  const col = (title: string, members: typeof a) =>
    members.length
      ? `<div class="card rv"><h3>${e(title)}</h3><ul>${members.map((m) => `<li><b>${e(m.name)}</b><span>${e(m.relation)}</span></li>`).join("")}</ul></div>`
      : "";
  return {
    key: "family",
    nav: "Family",
    html: `${head("With love from", "Our <em>families</em>", "The people who made us who we are, and who can't wait to welcome you.")}
<div class="families">${col(`${s.p1}'s family`, a)}${col(`${s.p2}'s family`, b)}</div>`,
  };
}

// ---------- 8. Photo & video gallery ----------
function gallery({ s, img }: Ctx): Section {
  const photos = s.gallery.map(img).filter(Boolean);
  if (!photos.length) return null;
  return {
    key: "gallery",
    nav: "Gallery",
    html: `${head("Moments", "Photo <em>gallery</em>", "Tap any photo to see it full size.")}
<div class="grid rv" data-gallery>${photos.map((p, i) => photo(p, `Photo ${i + 1}`)).join("")}</div>`,
  };
}

// ---------- 9. Venue & directions ----------
function venue({ s }: Ctx): Section {
  if (!s.venueName && !s.venueAddress) return null;
  const q = [s.venueName, s.venueAddress || s.city].filter(Boolean).join(", ");
  return {
    key: "venue",
    nav: "Venue",
    html: `${head("Getting there", "Venue &amp; <em>directions</em>")}
<div class="card venue rv">
  <iframe src="${mapsEmbed(q)}" title="Map of ${e(s.venueName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  <div class="info">
    <h3>${e(s.venueName)}</h3>
    ${s.venueAddress ? `<p>${e(s.venueAddress)}</p>` : ""}
    <div class="btns">
      <a class="btn btn-gold" href="${directionsLink(q)}" target="_blank" rel="noopener">Get directions</a>
      <a class="btn btn-line" href="${mapsLink(q)}" target="_blank" rel="noopener">Open in Maps</a>
    </div>
    ${s.travel ? `<div class="travel">✈ ${e(s.travel)}</div>` : ""}
  </div>
</div>`,
  };
}

// ---------- 10. Dress code ----------
function dress({ s }: Ctx): Section {
  const perEvent = s.events.filter((ev) => ev.name && ev.dress);
  const palette = s.palette.filter((c) => /^#[0-9a-f]{3,8}$/i.test(c));
  if (!s.dressCode && !perEvent.length && !palette.length) return null;
  return {
    key: "dress",
    nav: "Dress code",
    html: `${head("What to wear", "Dress <em>code</em>", e(s.dressCode))}
${palette.length ? `<div class="palette rv" aria-label="Colour palette">${palette.map((c) => `<i style="background:${c}" title="${c}"></i>`).join("")}</div>` : ""}
${perEvent.length ? `<div class="dress-list rv">${perEvent.map((ev) => `<div class="card"><b>${e(ev.name)}</b><span>${e(ev.dress)}</span></div>`).join("")}</div>` : ""}`,
  };
}

// ---------- 11. RSVP ----------
function rsvp({ s }: Ctx): Section {
  const wa = s.wa.replace(/\D/g, "");
  const form = safeUrl(s.form);
  if (!wa && form === "#") {
    return {
      key: "rsvp",
      nav: "RSVP",
      html: `${head("RSVP", "Will you <em>join us?</em>", "RSVP details are coming soon.")}`,
    };
  }
  const deadline = s.rsvpBy ? `Kindly reply by ${e(formatDate(s.rsvpBy))}.` : "We'd love to know you're coming.";
  if (!wa) {
    return {
      key: "rsvp",
      nav: "RSVP",
      html: `${head("RSVP", "Will you <em>join us?</em>", deadline)}<p class="rv" style="margin-top:24px"><a class="btn btn-gold" href="${e(form)}" target="_blank" rel="noopener">RSVP online →</a></p>`,
    };
  }
  const evs = s.events.filter((ev) => ev.name);
  return {
    key: "rsvp",
    nav: "RSVP",
    html: `${head("RSVP", "Will you <em>join us?</em>", deadline)}
<form id="rsvp-form" class="rv">
  <label>Your name<input name="name" required autocomplete="name"></label>
  <div class="row2">
    <label>Attending?<select name="attending"><option>Joyfully accepts</option><option>Regretfully declines</option></select></label>
    <label>Guests<select name="guests">${[1, 2, 3, 4, 5, 6].map((n) => `<option>${n}</option>`).join("")}</select></label>
  </div>
  ${evs.length ? `<div><label style="margin-bottom:8px">Which events?</label><div class="checks">${evs.map((ev) => `<label><input type="checkbox" name="events" value="${e(ev.name)}" checked>${e(ev.name)}</label>`).join("")}</div></div>` : ""}
  <label>Meal preference<select name="meal"><option>Vegetarian</option><option>Non-vegetarian</option><option>Jain</option><option>Vegan</option></select></label>
  <label>A note for the couple (optional)<textarea name="note" rows="3"></textarea></label>
  <button class="btn btn-gold" type="submit">Send RSVP on WhatsApp →</button>
  <p class="note">Opens WhatsApp with your reply ready to send.</p>
</form>`,
  };
}

// ---------- 12. Guest wishes ----------
function wishes({ s }: Ctx): Section {
  const wa = s.wa.replace(/\D/g, "");
  const list = s.wishes.filter((w) => w.text);
  if (!list.length && !wa) return null;
  return {
    key: "wishes",
    nav: "Wishes",
    html: `${head("Guestbook", "Wishes &amp; <em>blessings</em>", "Leave us a note. We'll treasure every one.")}
${list.length ? `<div class="wall">${list.map((w) => `<div class="card wish rv"><p>${e(w.text)}</p><b>${e(w.name)}</b></div>`).join("")}</div>` : ""}
${wa ? `<form id="wish-form" class="rv">
  <label>Your name<input name="name" required></label>
  <label>Your wish<textarea name="wish" rows="3" required></textarea></label>
  <button class="btn btn-gold" type="submit">Send your wishes →</button>
</form>` : ""}`,
  };
}

// ---------- 13. Shagun & gifts ----------
function gifts({ s, couple }: Ctx): Section {
  if (!s.upi && safeUrl(s.registry) === "#") return null;
  const qr = s.upi
    ? `https://api.qrserver.com/v1/create-qr-code/?size=190x190&margin=8&data=${encodeURIComponent(`upi://pay?pa=${s.upi}&pn=${couple}`)}`
    : "";
  return {
    key: "gifts",
    nav: "Shagun",
    html: `${head("Shagun", "With your <em>blessings</em>", "Your presence is our greatest gift. If you'd like to bless us with shagun, you can use the UPI details below.")}
${qr ? `<div class="rv"><img class="qr" alt="UPI QR code" src="${qr}"><div class="upi"><span>${e(s.upi)}</span><button type="button" data-copy="${e(s.upi)}">Copy</button></div></div>` : ""}
${safeUrl(s.registry) !== "#" ? `<p class="rv" style="margin-top:20px"><a class="link" href="${e(safeUrl(s.registry))}" target="_blank" rel="noopener">View our gift registry ↗</a></p>` : ""}`,
  };
}

/** Section builders in the order guests see them. */
export const SECTIONS: Record<SectionKey, (c: Ctx) => Section> = {
  welcome,
  couple,
  story,
  prewedding,
  countdown,
  picofday,
  events,
  family,
  gallery,
  venue,
  dress,
  rsvp,
  wishes,
  gifts,
};


// ---------- The couple's own pages ----------
export function customPage({ img }: Ctx, p: CustomPage): Section {
  const title = p.title.trim();
  if (!title) return null;
  const paras = p.text.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const photos = p.photos.map(img).filter(Boolean);
  const href = safeUrl(p.linkUrl);
  return {
    key: `page-${p.id.replace(/[^a-z0-9-]/gi, "")}`,
    nav: e(title),
    html: `${head(e(p.subtitle.trim() || "Just for you"), e(title))}
${paras.map((x) => `<p class="lead rv">${e(x).replace(/\n/g, "<br>")}</p>`).join("")}
${photos.length ? `<div class="grid rv" data-gallery>${photos.map((src, i) => photo(src, `${title} photo ${i + 1}`)).join("")}</div>` : ""}
${href !== "#" ? `<p class="rv" style="text-align:center;margin-top:1.5rem"><a class="btn btn-gold" href="${e(href)}" target="_blank" rel="noopener">${e(p.linkLabel.trim() || "Open link")} →</a></p>` : ""}`,
  };
}
