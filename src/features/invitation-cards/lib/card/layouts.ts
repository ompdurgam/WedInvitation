// The six card layouts. Each paints the background, frame and illustration, and returns where the text goes.
import type { CardTemplate } from "../templates";
import {
  alpha, bloom, CARD_H, CARD_W, circle, CX, flower, leaf, lum, ring, rng, sparkle, type Ctx,
} from "./helpers";
import { drawMotif, MOTIF_H, type MotifColors } from "./motifs";
import type { Inks, Region } from "./text";

const CREAM_TOP = "#fffdf7";
const PALE_GOLD = "#e8cf7d";
/** Solid antique gold for small text on light paper, where the foil gradient gets too pale to read. */
const TEXT_GOLD = "#94701c";

/** Colours a layout needs, worked out once from the palette. */
export type Scheme = {
  b1: string;
  b2: string;
  dark: boolean;
  gold: CanvasGradient;
  /** text and drawings on the coloured background */
  onBg: Inks;
  /** text and drawings on a cream or paper panel */
  onCream: Inks;
};

export function scheme(ctx: Ctx, t: CardTemplate, gold: CanvasGradient): Scheme {
  const [b1, b2, ink0, ac] = t.palette;
  const dark = (lum(b1) + lum(b2)) / 2 < 0.2;
  const deeper = lum(b1) < lum(b2) ? b1 : b2;
  const creamInk = dark ? b1 : ink0;
  // an accent too pale to read on cream is swapped for the deeper background colour
  const creamAc = lum(ac) > 0.55 ? deeper : ac;
  const bgName = dark ? gold : lum(ac) > 0.4 ? ink0 : ac;
  return {
    b1, b2, dark, gold,
    onBg: { ink: ink0, soft: alpha(ink0, 0.78), name: bgName, gold: dark ? gold : lum(b1) > 0.45 ? TEXT_GOLD : ink0, ac },
    onCream: { ink: creamInk, soft: alpha(creamInk, 0.75), name: lum(creamAc) > 0.4 ? creamInk : creamAc, gold: TEXT_GOLD, ac: creamAc },
  };
}

const motifColors = (inks: Inks, gold: CanvasGradient, onDark: boolean): MotifColors => ({
  ink: inks.ink,
  line: onDark ? alpha(PALE_GOLD, 0.85) : alpha(inks.ink, 0.7),
  fill: alpha(inks.ac, onDark ? 0.18 : 0.14),
  ac: inks.ac,
  gold,
});

export type Placement = { head: Region; details?: Region };

export function drawLayout(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  ctx.clearRect(0, 0, CARD_W, CARD_H);
  switch (t.layout) {
    case "fullbleed": return fullbleed(ctx, t, s);
    case "split": return split(ctx, t, s);
    case "medallion": return medallion(ctx, t, s);
    case "minimal": return minimal(ctx, t, s);
    case "border": return border(ctx, t, s);
    default: return arch(ctx, t, s);
  }
}

// ---------- shared painting ----------
function background(ctx: Ctx, s: Scheme, y0 = 0, y1 = CARD_H) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, s.b1);
  g.addColorStop(1, s.b2);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, CARD_W, y1 - y0);
  const vg = ctx.createRadialGradient(CX, (y0 + y1) * 0.45, 200, CX, (y0 + y1) * 0.45, 1200);
  vg.addColorStop(0, "rgba(255,255,255,0)");
  vg.addColorStop(1, s.dark ? "rgba(0,0,0,.35)" : "rgba(120,90,40,.12)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, y0, CARD_W, y1 - y0);
}

function grain(ctx: Ctx, seed: number, y0 = 0, y1 = CARD_H, dark = false) {
  const r = rng(seed);
  ctx.fillStyle = dark ? "rgba(255,255,255,.035)" : "rgba(120,90,40,.05)";
  for (let i = 0; i < 1400; i++) ctx.fillRect(r() * CARD_W, y0 + r() * (y1 - y0), 2, 2);
}

/** Quiet pattern on the background: jaali, stars or corner rosettes when dark; sprigs or dots when light. */
function backdrop(ctx: Ctx, t: CardTemplate, s: Scheme, pick = t.variant % 3) {
  const ac = t.palette[3];
  const r = rng(t.variant * 31 + 3);
  if (s.dark) {
    if (pick === 0) {
      ctx.strokeStyle = alpha(ac, 0.14);
      ctx.lineWidth = 2;
      for (let i = -CARD_H; i < CARD_W + CARD_H; i += 70) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + CARD_H, CARD_H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - CARD_H, CARD_H); ctx.stroke();
      }
    } else if (pick === 2) {
      for (const [x, y] of [[0, 0], [CARD_W, 0], [0, CARD_H], [CARD_W, CARD_H]] as const) {
        ctx.strokeStyle = alpha(ac, 0.3);
        ctx.lineWidth = 2;
        for (let rr = 60; rr <= 240; rr += 45) ring(ctx, x, y, rr);
        ctx.fillStyle = alpha(ac, 0.25);
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          ctx.save(); ctx.translate(x + Math.cos(a) * 200, y + Math.sin(a) * 200); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
    }
    ctx.fillStyle = "rgba(255,236,190,.65)";
    for (let i = 0; i < 20; i++) sparkle(ctx, r() * CARD_W, r() * CARD_H, 4 + r() * 7);
    return;
  }
  if (pick === 0) {
    for (const [x, y, dir] of [[40, 60, 1], [1040, 60, -1], [40, 1880, 1], [1040, 1880, -1]] as const) {
      for (let i = 0; i < 8; i++) leaf(ctx, x, y, 90 + r() * 70, (dir > 0 ? 0 : Math.PI) + (y > 900 ? -1 : 1) * (0.15 + i * 0.17) * dir, alpha(ac, 0.4));
    }
  } else if (pick === 1) {
    ctx.fillStyle = alpha(ac, 0.5);
    for (let x = 40; x <= CARD_W - 40; x += 22) { circle(ctx, x, 36, 3); circle(ctx, x, CARD_H - 36, 3); }
    for (let y = 58; y <= CARD_H - 58; y += 22) { circle(ctx, 36, y, 3); circle(ctx, CARD_W - 36, y, 3); }
  }
}

function shadowed(ctx: Ctx, path: () => void, fill: string | CanvasGradient) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.28)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 12;
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function cream(ctx: Ctx, y0: number, y1: number, dark: boolean) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, CREAM_TOP);
  g.addColorStop(1, dark ? "#f5e8cf" : "#faf1e1");
  return g;
}

/** Quarter-rosette for frame corners; (x,y) is the corner, `a` turns it to face inwards. */
function cornerRosette(ctx: Ctx, x: number, y: number, a: number, gold: CanvasGradient, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(size, size);
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;
  ctx.lineWidth = 2.5;
  for (const rr of [44, 62]) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI / 2); ctx.stroke(); }
  for (let i = 0; i <= 6; i++) {
    ctx.save(); ctx.rotate((i / 6) * (Math.PI / 2)); ctx.beginPath(); ctx.ellipse(80, 0, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

const CORNERS = (l: number, r: number, top: number, bot: number) =>
  [[l, top, 0], [r, top, Math.PI / 2], [r, bot, Math.PI], [l, bot, -Math.PI / 2]] as const;

// ---------- arch: cream panel shaped like an arch ----------
type Frame = { kind: 0 | 1 | 2; l: number; r: number; top: number; bot: number; sh: number };

function framePath(ctx: Ctx, f: Frame, inset = 0) {
  const l = f.l + inset, r = f.r - inset, top = f.top + inset, bot = f.bot - inset, sh = f.sh + inset * 0.3;
  const mid = (l + r) / 2, w = r - l;
  ctx.beginPath();
  if (f.kind === 1) {
    const c = 70 - inset * 0.4;
    ctx.moveTo(l + c, top);
    ctx.lineTo(r - c, top);
    ctx.quadraticCurveTo(r - c, top + c, r, top + c);
    ctx.lineTo(r, bot - c);
    ctx.quadraticCurveTo(r - c, bot - c, r - c, bot);
    ctx.lineTo(l + c, bot);
    ctx.quadraticCurveTo(l + c, bot - c, l, bot - c);
    ctx.lineTo(l, top + c);
    ctx.quadraticCurveTo(l + c, top + c, l + c, top);
    ctx.closePath();
    return;
  }
  ctx.moveTo(l, bot);
  ctx.lineTo(l, sh);
  if (f.kind === 0) {
    ctx.bezierCurveTo(l, sh - (sh - top) * 0.55, mid - w * 0.18, top + 40, mid, top);
    ctx.bezierCurveTo(mid + w * 0.18, top + 40, r, sh - (sh - top) * 0.55, r, sh);
  } else {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI - (i / 6) * Math.PI;
      pts.push([mid + Math.cos(a) * (w / 2), sh - Math.sin(a) * (sh - top)]);
    }
    for (let i = 0; i < 6; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const nx = mx - mid, ny = my - sh;
      const len = Math.hypot(nx, ny) || 1;
      ctx.quadraticCurveTo(mx + (nx / len) * 34, my + (ny / len) * 34, x1, y1);
    }
  }
  ctx.lineTo(r, bot);
  ctx.closePath();
}

function arch(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  background(ctx, s);
  backdrop(ctx, t, s);
  const kind = t.frame;
  const f: Frame = kind === 1
    ? { kind, l: 96, r: 984, top: 170, bot: 1850, sh: 0 }
    : { kind, l: 100, r: 980, top: 240, bot: 1860, sh: 650 };

  shadowed(ctx, () => framePath(ctx, f), cream(ctx, f.top, f.bot, s.dark));
  ctx.save();
  framePath(ctx, f);
  ctx.clip();
  grain(ctx, 11 + t.variant, f.top, f.bot);
  ctx.restore();

  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 7;
  framePath(ctx, f);
  ctx.stroke();
  ctx.lineWidth = 2;
  framePath(ctx, f, 22);
  ctx.stroke();
  ctx.fillStyle = s.gold;
  if (kind === 1) {
    for (const [x, y, a] of CORNERS(f.l, f.r, f.top, f.bot)) cornerRosette(ctx, x, y, a, s.gold);
    ctx.save(); ctx.translate(CX, f.top); ctx.rotate(Math.PI / 4); ctx.fillRect(-14, -14, 28, 28); ctx.restore();
  } else {
    // kalash finial above the arch, capitals where it meets the sides
    const y = f.top;
    ctx.beginPath(); ctx.ellipse(CX, y - 34, 20, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(CX - 3, y - 92, 6, 44);
    ctx.beginPath(); ctx.moveTo(CX, y - 112); ctx.quadraticCurveTo(CX + 14, y - 96, CX, y - 86); ctx.quadraticCurveTo(CX - 14, y - 96, CX, y - 112); ctx.fill();
    circle(ctx, CX, y - 10, 7);
    for (const x of [f.l, f.r]) { ctx.fillRect(x - 16, f.sh - 6, 32, 10); circle(ctx, x, f.sh - 16, 9); }
  }

  const scale = 0.85;
  const base = f.bot - 34;
  ctx.save();
  framePath(ctx, f, 24);
  ctx.clip();
  drawMotif(ctx, t.motif, CX, base, scale, motifColors(s.onCream, s.gold, false), t.variant);
  ctx.restore();

  const top = (kind === 1 ? f.top : f.top + 120) + 80;
  return { head: { x: CX, top, bottom: base - MOTIF_H[t.motif] * scale - 24, width: 720, inks: s.onCream } };
}

// ---------- fullbleed: wording straight on the colour, double gold border ----------
function fullbleed(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  background(ctx, s);
  grain(ctx, 7 + t.variant, 0, CARD_H, s.dark);
  backdrop(ctx, t, s, 1);
  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 6;
  ctx.strokeRect(44, 44, CARD_W - 88, CARD_H - 88);
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, CARD_W - 132, CARD_H - 132);
  for (const [x, y, a] of CORNERS(66, CARD_W - 66, 66, CARD_H - 66)) cornerRosette(ctx, x, y, a, s.gold, 1.2);
  // crest in the middle of the top rule
  ctx.fillStyle = s.gold;
  flower(ctx, CX, 55, 26, 8, s.gold, s.b1);

  const scale = 0.95;
  const base = CARD_H - 110;
  drawMotif(ctx, t.motif, CX, base, scale, motifColors(s.onBg, s.gold, s.dark), t.variant);
  return { head: { x: CX, top: 190, bottom: base - MOTIF_H[t.motif] * scale - 30, width: 820, inks: s.onBg } };
}

// ---------- split: picture band on top, scalloped edge, paper below ----------
function split(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  const band = 800;
  background(ctx, s, 0, band + 60);
  backdrop(ctx, t, s, 2);
  const scale = 1;
  const h = MOTIF_H[t.motif] * scale;
  drawMotif(ctx, t.motif, CX, band / 2 + h / 2 + 10, scale, motifColors(s.onBg, s.gold, s.dark), t.variant);

  const scallops = 12;
  const w = CARD_W / scallops;
  const edge = () => {
    ctx.beginPath();
    ctx.moveTo(0, CARD_H);
    ctx.lineTo(0, band);
    for (let i = 0; i < scallops; i++) ctx.arc(i * w + w / 2, band, w / 2, Math.PI, 0, false);
    ctx.lineTo(CARD_W, CARD_H);
    ctx.closePath();
  };
  shadowed(ctx, edge, cream(ctx, band, CARD_H, s.dark));
  ctx.save();
  edge();
  ctx.clip();
  grain(ctx, 13 + t.variant, band - 40, CARD_H);
  ctx.restore();
  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < scallops; i++) ctx.arc(i * w + w / 2, band + 14, w / 2 - 6, Math.PI, 0, false);
  ctx.stroke();
  ctx.fillStyle = s.gold;
  for (let i = 0; i <= scallops; i++) circle(ctx, i * w, band + 16, 5);
  ctx.lineWidth = 2;
  ctx.strokeRect(54, band + 90, CARD_W - 108, CARD_H - band - 144);

  return { head: { x: CX, top: band + 130, bottom: CARD_H - 130, width: 860, inks: s.onCream } };
}

// ---------- medallion: names inside a large round seal ----------
function medallion(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  background(ctx, s);
  grain(ctx, 5 + t.variant, 0, CARD_H, s.dark);
  const cy = 720, R = 395;
  const ac = s.onBg.ac;
  // rays behind the seal
  ctx.save();
  ctx.translate(CX, cy);
  ctx.fillStyle = alpha(s.dark ? PALE_GOLD : s.onBg.ink, 0.07);
  for (let i = 0; i < 36; i += 2) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, 900, (i / 36) * Math.PI * 2, ((i + 1) / 36) * Math.PI * 2);
    ctx.closePath(); ctx.fill();
  }
  // two rings of petals round the seal
  for (const [n, rr, len, wd, col, off] of [[40, R + 62, 34, 13, alpha(ac, 0.75), 0], [28, R + 28, 30, 15, s.gold, 0.06]] as const) {
    ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.rotate((i / n) * Math.PI * 2 + off); ctx.translate(0, -rr); ctx.beginPath(); ctx.ellipse(0, 0, wd, len, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
  shadowed(ctx, () => { ctx.beginPath(); ctx.arc(CX, cy, R, 0, Math.PI * 2); }, cream(ctx, cy - R, cy + R, s.dark));
  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 7; ring(ctx, CX, cy, R);
  ctx.lineWidth = 2; ring(ctx, CX, cy, R - 22);
  ctx.fillStyle = s.gold;
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; circle(ctx, CX + Math.cos(a) * (R - 38), cy + Math.sin(a) * (R - 38), 2.5); }

  const head: Region = { x: CX, top: cy - R + 70, bottom: cy + R - 70, width: 560, inks: s.onCream };
  // the seal already reads as a mandala, so a mandala design skips the bottom picture
  if (t.motif === "mandala") return { head, details: { x: CX, top: cy + R + 110, bottom: CARD_H - 130, width: 840, inks: s.onBg } };
  const scale = 0.55;
  const base = CARD_H - 60;
  drawMotif(ctx, t.motif, CX, base, scale, motifColors(s.onBg, s.gold, s.dark), t.variant);
  return { head, details: { x: CX, top: cy + R + 100, bottom: base - MOTIF_H[t.motif] * scale - 20, width: 840, inks: s.onBg } };
}

// ---------- minimal: plain paper, fine rules, small picture at the top ----------
function minimal(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  background(ctx, s);
  grain(ctx, 3 + t.variant);
  const ink = s.onBg.ink;
  ctx.strokeStyle = alpha(ink, 0.55);
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, CARD_W - 112, CARD_H - 112);
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, CARD_W - 144, CARD_H - 144);
  ctx.fillStyle = s.gold;
  for (const [x, y] of [[72, 72], [CARD_W - 72, 72], [72, CARD_H - 72], [CARD_W - 72, CARD_H - 72]] as const) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-8, -8, 16, 16); ctx.restore();
  }
  const scale = 0.6;
  const base = 150 + MOTIF_H[t.motif] * scale;
  drawMotif(ctx, t.motif, CX, base, scale, motifColors(s.onBg, s.gold, false), t.variant);
  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(CX - 120, base + 36); ctx.lineTo(CX + 120, base + 36); ctx.stroke();
  // keep names in ink on paper; the accent goes to the small details
  const inks: Inks = { ...s.onBg, name: ink, gold: s.onBg.ac };
  return { head: { x: CX, top: base + 80, bottom: CARD_H - 130, width: 820, inks } };
}

// ---------- border: ornaments round a framed panel ----------
function border(ctx: Ctx, t: CardTemplate, s: Scheme): Placement {
  background(ctx, s);
  backdrop(ctx, t, s, 0);
  const ac = t.palette[3];
  const r = rng(t.variant * 17 + 5);
  const L = 110, R = CARD_W - 110, T = 210, B = 1690;
  shadowed(ctx, () => { ctx.beginPath(); ctx.roundRect(L, T, R - L, B - T, 36); }, s.dark ? cream(ctx, T, B, true) : "rgba(255,255,255,.72)");
  ctx.strokeStyle = s.gold;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(L, T, R - L, B - T, 36); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 12]);
  ctx.beginPath(); ctx.roundRect(L + 20, T + 20, R - L - 40, B - T - 40, 24); ctx.stroke();
  ctx.setLineDash([]);

  // flower sprays at the four corners of the panel
  const leafCol = alpha(s.dark ? PALE_GOLD : s.onBg.ink, 0.45);
  for (const [x, y] of [[L, T], [R, T], [L, B], [R, B]] as const) {
    for (let i = 0; i < 9; i++) leaf(ctx, x, y, 70 + r() * 60, r() * Math.PI * 2, leafCol);
    for (let i = 0; i < 3; i++) bloom(ctx, x + (r() - 0.5) * 80, y + (r() - 0.5) * 80, 26 + r() * 14, ac, r() * 3);
  }
  // swag of small flowers across the top
  for (let i = 0; i <= 14; i++) {
    const x = L + 40 + ((R - L - 80) * i) / 14;
    flower(ctx, x, 120 + Math.sin((i / 14) * Math.PI) * 50, 15, 6, i % 2 ? s.gold : alpha(ac, 0.9), "#ffffff");
  }

  const scale = 0.7;
  const base = CARD_H - 50;
  drawMotif(ctx, t.motif, CX, base, scale, motifColors(s.dark ? s.onBg : s.onCream, s.gold, s.dark), t.variant);
  const inks = s.dark ? s.onCream : { ...s.onBg, gold: TEXT_GOLD };
  return { head: { x: CX, top: T + 70, bottom: Math.min(B - 50, base - MOTIF_H[t.motif] * scale - 20), width: 720, inks } };
}
