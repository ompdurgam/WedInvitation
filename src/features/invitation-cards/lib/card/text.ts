// The card's wording, built as a stack of blocks that a layout places in its text region(s).
import { LANGUAGES } from "../languages";
import type { FaithWording } from "../faiths";
import type { NameStyle } from "../templates";
import { flower, spaced, wrapLines, type Ctx, type Paint } from "./helpers";
import { drawEmblem } from "./motifs";
import type { CardDetails, CardFonts } from "./types";

export type Inks = { ink: string; soft: string; name: Paint; gold: Paint; ac: string };

export type Region = { x: number; top: number; bottom: number; width: number; inks: Inks };

type Block = { h: number; draw: (y: number) => void };

export type TextSpec = {
  ctx: Ctx;
  d: CardDetails;
  fonts: CardFonts;
  faith: FaithWording;
  names: NameStyle;
  /** Leave out the faith emblem (the big illustration already shows it). */
  noEmblem?: boolean;
};

const gap = (h: number): Block => ({ h, draw: () => {} });

/** Font size (≤ max) at which `text` fits `width`, measured with the given letter spacing. */
function fit(ctx: Ctx, text: string, font: (px: number) => string, max: number, width: number, spacing = "0px") {
  let px = max;
  ctx.letterSpacing = spacing;
  ctx.font = font(px);
  while (px > 34 && ctx.measureText(text).width > width) ctx.font = font((px -= 4));
  ctx.letterSpacing = "0px";
  return px;
}

/** Emblem, blessing, opening lines and the couple's names (and the family line unless `family` is false). */
export function headBlocks(s: TextSpec, r: Region, family = true): Block[] {
  const { ctx, d, fonts, faith } = s;
  const { x, width, inks } = r;
  const L = LANGUAGES[d.lang] ?? LANGUAGES.en;
  const en = d.lang === "en";
  const out: Block[] = [];

  if (faith.emblem && !s.noEmblem) {
    out.push({ h: 84, draw: (y) => drawEmblem(ctx, faith.emblem!, x, y + 40, 66, inks.gold, inks.ac) });
    out.push(gap(10));
  }
  if (faith.blessing) {
    const font = faith.blessingFont ? `500 40px ${faith.blessingFont}` : `italic 500 34px ${fonts.serif}`;
    ctx.font = font;
    const lines = wrapLines(ctx, faith.blessing, width);
    out.push({ h: lines.length * 50, draw: (y) => {
      ctx.fillStyle = inks.gold;
      ctx.font = font;
      lines.forEach((line, i) => ctx.fillText(line, x, y + 40 + i * 50));
    } });
    out.push(gap(16));
  }
  out.push({ h: 46, draw: (y) => {
    ctx.fillStyle = inks.soft;
    ctx.font = `italic 500 38px ${fonts.serif}`;
    ctx.fillText(en ? faith.top : L.top, x, y + 36);
  } });
  out.push(gap(20));
  out.push({ h: 32, draw: (y) => {
    ctx.fillStyle = inks.gold;
    ctx.font = `600 26px ${fonts.sans}`;
    spaced(ctx, en ? faith.ceremony : L.invite.slice(0, 44), x, y + 26, en ? "6px" : "1px");
  } });
  out.push(gap(24));
  out.push(...nameBlocks(s, r));

  if (family) out.push(...familyBlocks(s, r));
  return out;
}

function nameBlocks(s: TextSpec, r: Region): Block[] {
  const { ctx, d, fonts } = s;
  const { x, width, inks } = r;
  const L = LANGUAGES[d.lang] ?? LANGUAGES.en;
  const names = [d.bride || " ", d.groom || " "];
  const out: Block[] = [];

  if (s.names === "caps") {
    const font = (px: number) => `600 ${px}px ${fonts.serif}`;
    const px = Math.min(...names.map((n) => fit(ctx, n.toUpperCase(), font, 104, width, "10px")));
    names.forEach((n, i) => {
      out.push({ h: px * 1.1, draw: (y) => {
        ctx.fillStyle = inks.name;
        ctx.font = font(px);
        spaced(ctx, n.toUpperCase(), x, y + px * 0.9, "10px");
      } });
      if (i === 0) out.push({ h: 76, draw: (y) => {
        ctx.strokeStyle = inks.gold;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 150, y + 38); ctx.lineTo(x - 50, y + 38); ctx.moveTo(x + 50, y + 38); ctx.lineTo(x + 150, y + 38); ctx.stroke();
        ctx.fillStyle = inks.gold;
        ctx.font = `italic 500 50px ${fonts.serif}`;
        ctx.fillText(L.and, x, y + 54);
      } });
    });
    return out;
  }

  const italic = s.names === "italic";
  const font = (px: number) => (italic ? `italic 500 ${px}px ${fonts.serif}` : `${px}px ${fonts.script}`);
  names.forEach((n, i) => {
    const px = fit(ctx, n, font, italic ? 126 : 150, width);
    out.push({ h: px * 1.05, draw: (y) => {
      ctx.fillStyle = inks.name;
      ctx.font = font(px);
      ctx.fillText(n, x, y + px * 0.85);
    } });
    if (i === 0) out.push({ h: italic ? 86 : 66, draw: (y) => {
      ctx.fillStyle = inks.gold;
      ctx.font = italic ? `80px ${fonts.script}` : `italic 500 58px ${fonts.serif}`;
      ctx.fillText(italic ? "&" : L.and, x, y + (italic ? 70 : 50));
    } });
  });
  return out;
}

function familyBlocks(s: TextSpec, r: Region): Block[] {
  const { ctx, d, fonts } = s;
  if (!d.family.trim()) return [];
  ctx.font = `italic 32px ${fonts.serif}`;
  const lines = d.family.split("·").flatMap((part) => wrapLines(ctx, part.trim(), r.width - 40)).filter(Boolean);
  return [gap(18), { h: lines.length * 42, draw: (y) => {
    ctx.fillStyle = r.inks.soft;
    ctx.font = `italic 32px ${fonts.serif}`;
    lines.forEach((line, i) => ctx.fillText(line, r.x, y + 32 + i * 42));
  } }];
}

/** Divider, date, time, venue, city and RSVP (and the family line when `family` is true). */
export function detailBlocks(s: TextSpec, r: Region, family = false): Block[] {
  const { ctx, d, fonts, faith } = s;
  const { x, inks } = r;
  const L = LANGUAGES[d.lang] ?? LANGUAGES.en;
  const out: Block[] = family ? familyBlocks(s, r) : [];

  out.push(gap(28));
  out.push({ h: 24, draw: (y) => divider(ctx, s.names, x, y + 12, inks.gold) });
  out.push(gap(28));

  if (d.date) {
    const dd = new Date(`${d.date}T${d.time || "00:00"}`);
    const part = (o: Intl.DateTimeFormatOptions) => dd.toLocaleDateString(L.locale, o);
    if (s.names === "script") {
      // WEEKDAY | 23 | MONTH YEAR
      const weekday = part({ weekday: "long" }).toUpperCase();
      const month = part({ month: "long" }).toUpperCase();
      out.push({ h: 120, draw: (y) => {
        ctx.fillStyle = inks.ink;
        ctx.font = `600 112px ${fonts.serif}`;
        ctx.fillText(part({ day: "numeric" }), x, y + 96);
        ctx.strokeStyle = inks.gold;
        ctx.lineWidth = 2;
        for (const lx of [x - 92, x + 92]) { ctx.beginPath(); ctx.moveTo(lx, y + 18); ctx.lineTo(lx, y + 108); ctx.stroke(); }
        ctx.font = `600 26px ${fonts.sans}`;
        ctx.textAlign = "right";
        spaced(ctx, weekday, x - 118, y + 72, "4px");
        ctx.textAlign = "left";
        spaced(ctx, month, x + 118, y + 58, "4px");
        ctx.fillStyle = inks.soft;
        spaced(ctx, part({ year: "numeric" }), x + 118, y + 94, "4px");
        ctx.textAlign = "center";
      } });
    } else if (s.names === "caps") {
      // 23 · 03 · 2027 with the weekday underneath
      const num = `${part({ day: "2-digit" })} · ${part({ month: "2-digit" })} · ${part({ year: "numeric" })}`;
      out.push({ h: 96, draw: (y) => {
        ctx.fillStyle = inks.ink;
        ctx.font = `500 84px ${fonts.serif}`;
        spaced(ctx, num, x, y + 76, "4px");
      } });
      out.push({ h: 38, draw: (y) => {
        ctx.fillStyle = inks.gold;
        ctx.font = `600 26px ${fonts.sans}`;
        spaced(ctx, part({ weekday: "long" }).toUpperCase(), x, y + 28, "8px");
      } });
    } else {
      // Tuesday / 23 March 2027
      out.push({ h: 50, draw: (y) => {
        ctx.fillStyle = inks.gold;
        ctx.font = `italic 500 42px ${fonts.serif}`;
        ctx.fillText(part({ weekday: "long" }), x, y + 38);
      } });
      out.push({ h: 76, draw: (y) => {
        ctx.fillStyle = inks.ink;
        ctx.font = `600 66px ${fonts.serif}`;
        ctx.fillText(part({ day: "numeric", month: "long", year: "numeric" }), x, y + 60);
      } });
    }
    if (d.time) {
      out.push(gap(10));
      out.push({ h: 34, draw: (y) => {
        ctx.fillStyle = inks.gold;
        ctx.font = `600 25px ${fonts.sans}`;
        const time = dd.toLocaleTimeString(L.locale, { hour: "numeric", minute: "2-digit" }).toUpperCase();
        spaced(ctx, `${d.lang === "en" ? faith.time : "⏤"} ${time}`, x, y + 26, "5px");
      } });
    }
  }
  if (d.venue) {
    out.push(gap(24));
    const px = fit(ctx, d.venue, (p) => `600 ${p}px ${fonts.serif}`, 54, r.width);
    out.push({ h: px * 1.1, draw: (y) => {
      ctx.fillStyle = inks.ink;
      ctx.font = `600 ${px}px ${fonts.serif}`;
      ctx.fillText(d.venue, x, y + px * 0.9);
    } });
  }
  if (d.city) {
    out.push(gap(8));
    out.push({ h: 32, draw: (y) => {
      ctx.fillStyle = inks.soft;
      ctx.font = `600 25px ${fonts.sans}`;
      spaced(ctx, d.city.toUpperCase(), x, y + 26, "6px");
    } });
  }
  if (d.rsvp) {
    out.push(gap(22));
    out.push({ h: 36, draw: (y) => {
      ctx.fillStyle = inks.soft;
      ctx.font = `italic 30px ${fonts.serif}`;
      ctx.fillText(`${L.rsvp}: ${d.rsvp}`, x, y + 28);
    } });
  }
  return out;
}

function divider(ctx: Ctx, style: NameStyle, x: number, y: number, gold: Paint) {
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;
  ctx.lineWidth = 2;
  if (style === "caps") {
    ctx.beginPath(); ctx.moveTo(x - 200, y); ctx.lineTo(x - 22, y); ctx.moveTo(x + 22, y); ctx.lineTo(x + 200, y); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -9, 18, 18); ctx.restore();
  } else if (style === "italic") {
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.arc(x + i * 22, y, i === 0 ? 6 : 3, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.beginPath(); ctx.moveTo(x - 160, y); ctx.lineTo(x - 35, y); ctx.moveTo(x + 35, y); ctx.lineTo(x + 160, y); ctx.stroke();
    flower(ctx, x, y, 20, 8, gold, "#ffffff");
  }
}

/** Centres the blocks between top and bottom, shrinking them if they don't fit. */
export function placeBlocks(ctx: Ctx, blocks: Block[], r: Region) {
  const total = blocks.reduce((sum, b) => sum + b.h, 0);
  const avail = r.bottom - r.top;
  const scale = Math.min(1, avail / total);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if (scale < 1) {
    ctx.translate(r.x, r.top);
    ctx.scale(scale, scale);
    ctx.translate(-r.x, -r.top);
  }
  let y = r.top + Math.max(0, (avail - total) / 2);
  for (const b of blocks) {
    b.draw(y);
    y += b.h;
  }
  ctx.restore();
}
