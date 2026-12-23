// Small canvas drawing helpers shared by the card layouts and motifs.
export type Ctx = CanvasRenderingContext2D;
export type Paint = string | CanvasGradient;

export const CARD_W = 1080;
export const CARD_H = 1920;
export const CX = CARD_W / 2;

/** Seeded random numbers, so a design always draws the same way. */
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Relative luminance of a #rrggbb colour (0 dark … 1 light). */
export function lum(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/** "#rrggbb" + alpha 0–1 → "#rrggbbaa" */
export const alpha = (hex: string, a: number) => `${hex.slice(0, 7)}${Math.round(a * 255).toString(16).padStart(2, "0")}`;

export const circle = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

export const ring = (ctx: Ctx, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
};

/** Metallic gold, like foil catching the light. */
export function foil(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  g.addColorStop(0, "#9c7a22");
  g.addColorStop(0.3, "#e8cf7d");
  g.addColorStop(0.5, "#b8921f");
  g.addColorStop(0.75, "#f1dc96");
  g.addColorStop(1, "#8d6c1c");
  return g;
}

/** Four-point sparkle. */
export function sparkle(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

export function flower(ctx: Ctx, x: number, y: number, r: number, petals: number, color: Paint, center: Paint, rot = 0) {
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

/** Layered rose-like bloom. */
export function bloom(ctx: Ctx, x: number, y: number, r: number, color: string, rot: number) {
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = 0.75 + i * 0.1;
    flower(ctx, x, y, r * (1 - i * 0.28), 6 + i, color, "#ffffff00", rot + i * 0.4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffffff66";
  circle(ctx, x, y, r * 0.16);
}

export function leaf(ctx: Ctx, x: number, y: number, len: number, angle: number, color: Paint) {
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

export function marigold(ctx: Ctx, x: number, y: number, r: number, c1: string, c2: string) {
  ctx.fillStyle = c2;
  circle(ctx, x, y, r);
  ctx.fillStyle = c1;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42);
  }
  ctx.fillStyle = c2;
  circle(ctx, x, y, r * 0.3);
}

/** Onion dome outline. */
export function domePath(ctx: Ctx, x: number, base: number, w: number, h: number) {
  ctx.moveTo(x - w / 2, base);
  ctx.bezierCurveTo(x - w / 2, base - h * 0.55, x - w * 0.62, base - h * 0.72, x, base - h);
  ctx.bezierCurveTo(x + w * 0.62, base - h * 0.72, x + w / 2, base - h * 0.55, x + w / 2, base);
}

/** Pointed petal standing on its base at (0,0), pointing up. */
export function petalPath(ctx: Ctx, len: number, w: number) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-w, -len * 0.45, 0, 0);
}

export function bird(ctx: Ctx, x: number, y: number, s = 1) {
  ctx.beginPath();
  ctx.moveTo(x - 16 * s, y);
  ctx.quadraticCurveTo(x - 6 * s, y - 10 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 10 * s, x + 16 * s, y);
  ctx.stroke();
}

export function wrapLines(ctx: Ctx, text: string, max: number) {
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

/** Largest font size (≤ max) at which `text` fits in `width`. */
export function fitSize(ctx: Ctx, text: string, font: (px: number) => string, max: number, width: number) {
  let px = max;
  ctx.font = font(px);
  while (px > 36 && ctx.measureText(text).width > width) ctx.font = font((px -= 4));
  return px;
}

export function spaced(ctx: Ctx, text: string, x: number, y: number, spacing: string) {
  ctx.letterSpacing = spacing;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = "0px";
}
