/**
 * Strict cleaning of couple-edited content (sites.content JSONB).
 *
 * Everything a browser sends is untrusted: a tampered request can put numbers where text
 * belongs, scripts in links, or huge lists. These functions rebuild the content from scratch,
 * keeping only known fields with the right types, sensible lengths and safe URLs.
 * They run before saving AND before rendering, so older rows are protected too.
 * Pure functions with no server imports, so they can be unit-tested directly.
 */
import type { InviteData, InviteSection } from "@/features/digital-invite/lib/types";
import { INVITE_SECTIONS } from "@/features/digital-invite/lib/types";
import { resolveDesign } from "@/features/digital-invite/designs/registry";
import { OPENINGS } from "@/features/digital-invite/designs/types";
import { THEME_KEYS } from "@/features/website-builder/lib/themes";
import {
  MAX_CUSTOM_PAGES,
  MAX_DAILY_PICS,
  MAX_STORY_PHOTOS,
  GALLERY_STYLES,
  SECTION_ORDER,
  type SectionKey,
  type SiteData,
} from "@/features/website-builder/lib/types";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

// ---------- primitives ----------
/** Text: strings only, control characters (except tab/newline) removed, cut to `max`. */
export const text = (v: unknown, max = 500): string =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, max) : "";

export const date = (v: unknown): string => {
  const s = text(v, 40);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) ? s : "";
};
export const time = (v: unknown): string => {
  const s = text(v, 40);
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : "";
};
export const dateTime = (v: unknown): string => {
  const s = text(v, 40);
  return /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : "";
};
/** Phone / WhatsApp: digits only, at most 15 (E.164). */
export const digits = (v: unknown): string => text(v, 40).replace(/\D/g, "").slice(0, 15);
const id = (v: unknown, fallback: string): string => {
  const s = text(v, 64);
  return /^[\w-]{1,64}$/.test(s) ? s : fallback;
};

/** Links people tap: http(s) only, no credentials, no whitespace tricks. */
export const httpUrl = (v: unknown): string => {
  let s = text(v, 2000).trim();
  // "www.example.com" is what people type; treat it as https
  if (/^www\.[^\s/]+\.[a-z]{2,}/i.test(s)) s = `https://${s}`;
  if (!/^https?:\/\//i.test(s)) return "";
  try {
    const u = new URL(s);
    return (u.protocol === "http:" || u.protocol === "https:") && !u.username && !u.password ? u.toString() : "";
  } catch {
    return "";
  }
};

const MAX_IMAGE_CHARS = 3_000_000; // ~2.2 MB image as a data URL; the editor resizes to far less
const DATA_IMAGE = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/;
const SITE_PATH = /^\/(?!\/)[\w\-./%]*$/;

/**
 * Image sources: an uploaded data URL (raster formats only, never SVG), a path on this site,
 * or (when `allowRemote`) an https URL. Anything else becomes "".
 */
export const image = (v: unknown, allowRemote = true): string => {
  const s = text(v, MAX_IMAGE_CHARS).trim();
  if (DATA_IMAGE.test(s)) return s;
  if (SITE_PATH.test(s) && !s.includes("..")) return s;
  if (allowRemote && /^https:\/\//i.test(s)) return httpUrl(s);
  return "";
};

const list = <T>(v: unknown, max: number, each: (o: Obj, i: number) => T | null): T[] =>
  Array.isArray(v) ? v.slice(0, max).flatMap((x, i) => (isObj(x) ? (each(x, i) ?? []) : [])) : [];
const strings = (v: unknown, max: number, each: (s: unknown) => string): string[] =>
  Array.isArray(v) ? v.slice(0, max).map(each).filter(Boolean) : [];
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

// ---------- wedding website ----------
const partner = (v: unknown) => {
  const o = isObj(v) ? v : {};
  return { name: text(o.name, 80), bio: text(o.bio, 1500), photo: image(o.photo), parents: text(o.parents, 200) };
};

/** A clean SiteData, or null when the value isn't a website at all. */
export function sanitizeSiteData(v: unknown): SiteData | null {
  if (!isObj(v) || typeof v.p1 !== "string" || typeof v.p2 !== "string") return null;
  return {
    theme: oneOf(v.theme, THEME_KEYS, "royal"),
    p1: text(v.p1, 60),
    p2: text(v.p2, 60),
    firstRole: oneOf(v.firstRole, ["bride", "groom"] as const, "bride"),
    date: date(v.date),
    city: text(v.city, 80),
    cover: image(v.cover),
    welcome: text(v.welcome, 1500),
    blessing: text(v.blessing, 200),
    partner1: partner(v.partner1),
    partner2: partner(v.partner2),
    story: text(v.story, 500),
    milestones: list(v.milestones, 20, (m, i) => ({
      id: id(m.id, `m${i}`), when: text(m.when, 60), title: text(m.title, 100), text: text(m.text, 1500),
      // older sites kept a single `photo`
      photos: strings(Array.isArray(m.photos) ? m.photos : [m.photo], MAX_STORY_PHOTOS, (x) => image(x)),
    })),
    preweddingPhotos: strings(v.preweddingPhotos, 6, (x) => image(x)),
    preweddingVideo: httpUrl(v.preweddingVideo),
    events: list(v.events, 30, (ev, i) => ({
      id: id(ev.id, `e${i}`), name: text(ev.name, 80), date: date(ev.date), time: time(ev.time), venue: text(ev.venue, 200), dress: text(ev.dress, 120),
    })),
    family: list(v.family, 60, (f, i) => ({
      id: id(f.id, `f${i}`), side: oneOf(f.side, ["p1", "p2"] as const, "p1"), name: text(f.name, 100), relation: text(f.relation, 60),
    })),
    gallery: strings(v.gallery, 18, (x) => image(x)),
    galleryStyle: oneOf(v.galleryStyle, GALLERY_STYLES, "stack"),
    venueName: text(v.venueName, 120),
    venueAddress: text(v.venueAddress, 300),
    travel: text(v.travel, 1500),
    dressCode: text(v.dressCode, 500),
    palette: strings(v.palette, 8, (c) => (/^#[0-9a-f]{3,8}$/i.test(text(c, 9)) ? text(c, 9) : "")),
    wa: digits(v.wa),
    form: httpUrl(v.form),
    rsvpBy: date(v.rsvpBy),
    wishes: list(v.wishes, 100, (w, i) => ({ id: id(w.id, `w${i}`), name: text(w.name, 80), text: text(w.text, 600) })),
    upi: text(v.upi, 100),
    registry: httpUrl(v.registry),
    picOfDay: list(v.picOfDay, MAX_DAILY_PICS, (p) => {
      const photo = image(p.photo);
      return photo ? { photo, caption: text(p.caption, 200) } : null;
    }),
    customPages: list(v.customPages, MAX_CUSTOM_PAGES, (p, i) => ({
      id: id(p.id, `pg${i}`),
      title: text(p.title, 40),
      subtitle: text(p.subtitle, 80),
      text: text(p.text, 4000),
      photos: strings(p.photos, 6, (x) => image(x)),
      linkLabel: text(p.linkLabel, 40),
      linkUrl: httpUrl(p.linkUrl),
    })),
    thanks: text(v.thanks, 1000),
    hidden: strings(v.hidden, SECTION_ORDER.length, (k) => (SECTION_ORDER.includes(k as SectionKey) ? (k as string) : "")) as SectionKey[],
  };
}

// ---------- digital invitation ----------
const ICONS = ["ceremony", "cocktail", "dinner", "party"] as const;

/** A clean InviteData, or null when the value isn't an invitation at all. */
export function sanitizeInviteData(v: unknown): InviteData | null {
  if (!isObj(v) || typeof v.one !== "string" || typeof v.two !== "string") return null;
  // unknown designs or colours fall back to a real one, so the page always renders
  const { design, color } = resolveDesign(text(v.design, 40), text(v.color, 40));
  // next/image only loads local and data images, so invitations never take remote URLs
  const img = (x: unknown) => image(x, false);
  return {
    design: design.id,
    color: color.id,
    opening: OPENINGS.includes(v.opening as never) ? (v.opening as string) : "",
    one: text(v.one, 60),
    two: text(v.two, 60),
    firstRole: oneOf(v.firstRole, ["bride", "groom"] as const, "bride"),
    date: dateTime(v.date),
    whatsapp: digits(v.whatsapp),
    cover: img(v.cover),
    quote1: text(v.quote1, 300),
    quote2: text(v.quote2, 300),
    places: list(v.places, 10, (p, i) => ({
      id: id(p.id, `p${i}`), title: text(p.title, 60), name: text(p.name, 120), address: text(p.address, 300), time: text(p.time, 40), maps: text(p.maps, 300),
    })),
    dressTitle: text(v.dressTitle, 80),
    dressText: text(v.dressText, 600),
    shuttleIntro: text(v.shuttleIntro, 400),
    shuttle: list(v.shuttle, 10, (s, i) => ({
      id: id(s.id, `s${i}`), label: text(s.label, 60), route: text(s.route, 120), time: text(s.time, 40), maps: text(s.maps, 300),
    })),
    staysIntro: text(v.staysIntro, 400),
    hotels: list(v.hotels, 10, (h, i) => ({ id: id(h.id, `h${i}`), name: text(h.name, 120), phone: text(h.phone, 30), maps: text(h.maps, 300) })),
    itinerary: list(v.itinerary, 30, (it, i) => ({ id: id(it.id, `i${i}`), time: text(it.time, 40), label: text(it.label, 100), icon: oneOf(it.icon, ICONS, "ceremony") })),
    memories: list(v.memories, 12, (m, i) => ({ id: id(m.id, `mem${i}`), src: img(m.src), caption: text(m.caption, 120) })),
    giftText: text(v.giftText, 600),
    upi: text(v.upi, 100),
    holder: text(v.holder, 100),
    account: text(v.account, 60),
    albumUrl: httpUrl(v.albumUrl),
    albumCode: text(v.albumCode, 40),
    hidden: strings(v.hidden, INVITE_SECTIONS.length, (k) => (INVITE_SECTIONS.includes(k as InviteSection) ? (k as string) : "")) as InviteSection[],
  };
}
