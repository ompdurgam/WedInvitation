import { LANGUAGES, type LanguageCode } from "./languages";
import type { CardTemplate } from "./templates";

export const CARD_W = 1080;
export const CARD_H = 1920;

export type CardDetails = {
  bride: string;
  groom: string;
  family: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  rsvp: string;
  lang: LanguageCode;
};

export type CardFonts = { serif: string; script: string; sans: string };

/** Reads the next/font families from CSS variables so the canvas uses the same fonts as the page. */
export function readCardFonts(): CardFonts {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => `${css.getPropertyValue(name).trim() || fallback}, 'Nirmala UI'`;
  return {
    serif: `${v("--font-serif", "Georgia")}, serif`,
    script: `${v("--font-script", "cursive")}, cursive`,
    sans: `${v("--font-sans", "system-ui")}, sans-serif`,
  };
}

// ---------- helpers ----------
type Ctx = CanvasRenderingContext2D;

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function lum(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

const circle = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

/** Mughal-style pointed arch path. */
function archPath(ctx: Ctx, l: number, r: number, top: number, bottom: number, shoulder: number) {
  const mid = (l + r) / 2;
  ctx.beginPath();
  ctx.moveTo(l, bottom);
  ctx.lineTo(l, shoulder);
  ctx.bezierCurveTo(l, shoulder - (shoulder - top) * 0.55, mid - (r - l) * 0.18, top + 40, mid, top);
  ctx.bezierCurveTo(mid + (r - l) * 0.18, top + 40, r, shoulder - (shoulder - top) * 0.55, r, shoulder);
  ctx.lineTo(r, bottom);
  ctx.closePath();
}

function flower(ctx: Ctx, x: number, y: number, r: number, petals: number, color: string, center: string, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.32, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  circle(ctx, 0, 0, r * 0.25);
  ctx.restore();
}

function leaf(ctx: Ctx, x: number, y: number, len: number, angle: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0);
  ctx.fill();
  ctx.restore();
}

function marigold(ctx: Ctx, x: number, y: number, r: number, c1: string, c2: string) {
  ctx.fillStyle = c2;
  circle(ctx, x, y, r);
  ctx.fillStyle = c1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45);
  }
  ctx.fillStyle = c2;
  circle(ctx, x, y, r * 0.35);
}

function dome(ctx: Ctx, x: number, base: number, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, base);
  ctx.bezierCurveTo(x - w / 2, base - h * 0.7, x - w * 0.15, base - h * 0.8, x, base - h);
  ctx.bezierCurveTo(x + w * 0.15, base - h * 0.8, x + w / 2, base - h * 0.7, x + w / 2, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 3, base - h - 26, 6, 26);
}

function palm(ctx: Ctx, x: number, base: number, h: number, lean: number, color: string) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  const tx = x + lean;
  const ty = base - h;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + lean * 0.2, base - h * 0.5, tx, ty);
  ctx.stroke();
  for (let i = 0; i < 7; i++) leaf(ctx, tx, ty, 170, -Math.PI + (i / 6) * Math.PI + 0.15, color);
}

// ---------- category illustrations (drawn inside the arch, bottom area) ----------
function illustrate(ctx: Ctx, t: CardTemplate, ink: string, ac: string, b1: string) {
  const v = t.variant;
  const rand = rng(t.category * 97 + v * 13 + 7);
  switch (t.category) {
    case 0: { // palace on a lake
      ctx.fillStyle = `${ink}d9`;
      const base = 1720;
      ctx.fillRect(220, base - 110, 640, 110);
      dome(ctx, 540, base - 110, 200, 150);
      for (const [x, w, h] of [[330, 110, 110], [750, 110, 110], [240, 70, 80], [840, 70, 80]] as const) {
        ctx.fillRect(x - w / 2, base - 110 - 40, w, 40);
        dome(ctx, x, base - 150, w * 0.85, h * 0.8);
      }
      ctx.fillStyle = `${b1}`;
      for (let i = 0; i < 7; i++) {
        const x = 270 + i * 90;
        ctx.beginPath(); archPath(ctx, x, x + 46, base - 90, base - 8, base - 60); ctx.fill();
      }
      ctx.strokeStyle = `${ink}55`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        const y = base + 20 + i * 14;
        ctx.beginPath(); ctx.moveTo(200 + rand() * 120, y); ctx.lineTo(860 - rand() * 120, y); ctx.stroke();
      }
      ctx.fillStyle = ac;
      for (let i = 0; i < 9; i++) { circle(ctx, 250 + i * 72, 1850, 7); }
      break;
    }
    case 1: { // floral garden
      const cols = [ac, `${ac}cc`, `${ink}55`];
      for (let i = 0; i < 26; i++) {
        const side = i % 2 ? 1 : -1;
        const x = 540 + side * (230 + rand() * 230);
        const y = 1500 + rand() * 340;
        leaf(ctx, x, y, 90 + rand() * 60, rand() * Math.PI * 2, `${ink}44`);
      }
      for (let i = 0; i < 18; i++) {
        const side = i % 2 ? 1 : -1;
        flower(ctx, 540 + side * (200 + rand() * 260), 1480 + rand() * 360, 40 + rand() * 40, 5 + (v % 3), cols[i % 3], "#fff6", rand());
      }
      ctx.strokeStyle = `${ink}66`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(540, 1840); ctx.quadraticCurveTo(520, 1700, 540, 1600); ctx.stroke();
      flower(ctx, 540, 1580, 60, 8, ac, "#fff8");
      break;
    }
    case 2: { // rings + sparkle
      ctx.lineWidth = 22;
      ctx.strokeStyle = ac;
      ctx.beginPath(); ctx.arc(470, 1700, 115, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `${ink}cc`;
      ctx.beginPath(); ctx.arc(610, 1700, 115, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.beginPath(); ctx.moveTo(610, 1570); ctx.lineTo(645, 1530); ctx.lineTo(610, 1490); ctx.lineTo(575, 1530); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 14; i++) {
        const x = 220 + rand() * 640, y = 1480 + rand() * 360, r = 6 + rand() * 10;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        ctx.fillRect(-r / 2, -r / 2, r, r); ctx.restore();
      }
      break;
    }
    case 3: { // haldi: kalash pots + marigolds
      for (const x of [330, 750]) {
        ctx.fillStyle = ac;
        ctx.beginPath(); ctx.ellipse(x, 1720, 110, 100, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x - 55, 1590, 110, 40);
        ctx.fillStyle = `${ink}99`;
        ctx.fillRect(x - 100, 1700, 200, 14);
        for (let i = 0; i < 5; i++) leaf(ctx, x, 1590, 120, -Math.PI / 2 + (i - 2) * 0.35, "#4c7a2a");
        marigold(ctx, x, 1520, 34, "#f59f00", "#e8590c");
      }
      for (let i = 0; i < 12; i++) marigold(ctx, 240 + i * 55, 1830 - Math.sin((i / 11) * Math.PI) * 30, 24, i % 2 ? "#ffd43b" : "#f59f00", "#e8590c");
      break;
    }
    default: { // beach: sun, sea, palms
      ctx.fillStyle = `${ac}66`;
      circle(ctx, 540, 1560, 120);
      for (let w = 0; w < 7; w++) {
        ctx.strokeStyle = w % 2 ? `${ink}55` : `${ac}aa`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 140; x <= 940; x += 10) ctx.lineTo(x, 1640 + w * 30 + Math.sin(x / 60 + w) * 8);
        ctx.stroke();
      }
      palm(ctx, 250, 1850, 420, 60, `${ink}cc`);
      palm(ctx, 850, 1850, 360, -50, `${ink}aa`);
    }
  }
}

// ---------- decoration outside the arch ----------
function outerDecor(ctx: Ctx, t: CardTemplate, ac: string, dark: boolean) {
  const rand = rng(t.category * 31 + t.variant + 3);
  if (dark) {
    // string lights hanging from the top
    ctx.strokeStyle = `${ac}88`;
    ctx.lineWidth = 2;
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      for (let x = 0; x <= CARD_W; x += 20) ctx.lineTo(x, 40 + s * 50 + Math.sin((x / CARD_W) * Math.PI) * 90);
      ctx.stroke();
      for (let x = 30; x < CARD_W; x += 60) {
        const y = 40 + s * 50 + Math.sin((x / CARD_W) * Math.PI) * 90;
        ctx.fillStyle = "rgba(255,220,140,.9)";
        circle(ctx, x, y + 6, 5);
        ctx.fillStyle = "rgba(255,220,140,.18)";
        circle(ctx, x, y + 6, 16);
      }
    }
  } else {
    // botanical sprigs in the corners
    for (const [x, y, dir] of [[40, 60, 1], [1040, 60, -1], [40, 1880, 1], [1040, 1880, -1]] as const) {
      for (let i = 0; i < 7; i++) leaf(ctx, x, y, 90 + rand() * 70, (dir > 0 ? 0 : Math.PI) + (y > 900 ? -1 : 1) * (0.2 + i * 0.18) * dir, `${ac}66`);
    }
  }
}

function wrapLines(ctx: Ctx, text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCard(canvas: HTMLCanvasElement, t: CardTemplate, d: CardDetails, fonts: CardFonts) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [b1, b2, ink0, ac] = t.palette;
  const L = LANGUAGES[d.lang] ?? LANGUAGES.en;
  const dark = lum(b1) < 0.18;
  const ink = dark ? b1 : ink0; // text colour on the cream panel
  const script = lum(ac) > 0.45 ? ink : ac; // keep names readable on cream
  const gold = "#b8921f";

  // background
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  const g = ctx.createLinearGradient(0, 0, 0, CARD_H);
  g.addColorStop(0, b1);
  g.addColorStop(1, b2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  outerDecor(ctx, t, ac, dark);

  // arch panel
  const L0 = 110, R0 = 970, TOP = 250, BOT = 1870, SH = 640;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.25)";
  ctx.shadowBlur = 40;
  archPath(ctx, L0, R0, TOP, BOT, SH);
  const pg = ctx.createLinearGradient(0, TOP, 0, BOT);
  pg.addColorStop(0, "#fffcf4");
  pg.addColorStop(1, dark ? "#f6ead2" : "#fbf3e4");
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore();

  // frame
  ctx.strokeStyle = gold;
  ctx.lineWidth = 6;
  archPath(ctx, L0, R0, TOP, BOT, SH);
  ctx.stroke();
  ctx.lineWidth = 2;
  archPath(ctx, L0 + 22, R0 - 22, TOP + 30, BOT - 22, SH + 10);
  ctx.stroke();
  ctx.fillStyle = gold;
  circle(ctx, 540, TOP - 22, 12);
  ctx.fillRect(537, TOP - 70, 6, 40);

  // illustration, clipped to the panel
  ctx.save();
  archPath(ctx, L0 + 24, R0 - 24, TOP + 32, BOT - 24, SH + 10);
  ctx.clip();
  illustrate(ctx, t, ink, ac, "#fffaf0");
  ctx.restore();

  // text
  ctx.textAlign = "center";
  let y = 470;
  ctx.fillStyle = `${ink}cc`;
  ctx.font = `italic 500 36px ${fonts.serif}`;
  ctx.fillText(d.lang === "en" ? "Together with their families" : L.top, 540, y);

  y += 62;
  ctx.fillStyle = gold;
  ctx.font = `600 26px ${fonts.sans}`;
  ctx.letterSpacing = "7px";
  ctx.fillText(d.lang === "en" ? "THE WEDDING OF" : L.invite.toUpperCase().slice(0, 40), 540, y);
  ctx.letterSpacing = "0px";

  ctx.fillStyle = script;
  ctx.font = `128px ${fonts.script}`;
  y += 140;
  ctx.fillText(d.bride, 540, y);
  ctx.font = `italic 500 52px ${fonts.serif}`;
  y += 78;
  ctx.fillText(L.and, 540, y);
  ctx.font = `128px ${fonts.script}`;
  y += 128;
  ctx.fillText(d.groom, 540, y);

  if (d.family) {
    y += 60;
    ctx.fillStyle = `${ink}bb`;
    ctx.font = `italic 30px ${fonts.serif}`;
    for (const line of wrapLines(ctx, d.family, 620)) { ctx.fillText(line, 540, y); y += 38; }
    y -= 38;
  }

  // divider
  y += 46;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(400, y); ctx.lineTo(510, y); ctx.moveTo(570, y); ctx.lineTo(680, y); ctx.stroke();
  ctx.save(); ctx.translate(540, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = gold; ctx.fillRect(-7, -7, 14, 14); ctx.restore();

  ctx.fillStyle = ink;
  if (d.date) {
    const dd = new Date(`${d.date}T${d.time || "00:00"}`);
    y += 62;
    ctx.fillStyle = gold;
    ctx.font = `600 24px ${fonts.sans}`;
    ctx.letterSpacing = "6px";
    ctx.fillText(dd.toLocaleDateString(L.locale, { weekday: "long" }).toUpperCase(), 540, y);
    ctx.letterSpacing = "0px";
    y += 58;
    ctx.fillStyle = ink;
    ctx.font = `600 50px ${fonts.serif}`;
    ctx.fillText(dd.toLocaleDateString(L.locale, { day: "numeric", month: "long", year: "numeric" }), 540, y);
    if (d.time) {
      y += 46;
      ctx.font = `600 22px ${fonts.sans}`;
      ctx.letterSpacing = "5px";
      ctx.fillText(`MUHURAT ${dd.toLocaleTimeString(L.locale, { hour: "numeric", minute: "2-digit" }).toUpperCase()}`, 540, y);
      ctx.letterSpacing = "0px";
    }
  }
  if (d.venue) {
    y += 64;
    ctx.font = `600 44px ${fonts.serif}`;
    ctx.fillText(d.venue, 540, y);
  }
  if (d.city) {
    y += 42;
    ctx.fillStyle = `${ink}aa`;
    ctx.font = `500 22px ${fonts.sans}`;
    ctx.letterSpacing = "6px";
    ctx.fillText(d.city.toUpperCase(), 540, y);
    ctx.letterSpacing = "0px";
  }
  if (d.rsvp) {
    y += 50;
    ctx.fillStyle = `${ink}99`;
    ctx.font = `italic 28px ${fonts.serif}`;
    ctx.fillText(`${L.rsvp}: ${d.rsvp}`, 540, y);
  }
}

export function defaultCardDetails(now = new Date()): CardDetails {
  const d = new Date(now);
  d.setMonth(d.getMonth() + 3);
  return {
    bride: "Ananya",
    groom: "Kabir",
    family: "Daughter of Mr & Mrs Mehta · Son of Mr & Mrs Kapoor",
    date: d.toISOString().slice(0, 10),
    time: "10:30",
    venue: "Taj Lake Palace",
    city: "Udaipur",
    rsvp: "",
    lang: "en",
  };
}
