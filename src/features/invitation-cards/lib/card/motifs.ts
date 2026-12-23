// Illustrations. Each is drawn in local coordinates: bottom-centre at (0,0), growing upwards,
// about 600 wide, MOTIF_H[m] tall. drawMotif() places and scales it.
import {
  alpha, bird, bloom, circle, domePath, flower, leaf, marigold, petalPath, ring, rng, sparkle,
  type Ctx, type Paint,
} from "./helpers";

export type Motif =
  | "palace" | "florals" | "rings" | "kalash" | "beach" | "lotus" | "peacock" | "mandala" | "diya" | "leaves"
  | "paisley" | "sun" | "shells" | "lanterns" | "crescent" | "star8" | "ikonkar" | "doves" | "wheel" | "fireurn" | "fish";

export type MotifColors = {
  /** outlines */
  line: string;
  /** soft fills */
  fill: string;
  /** design accent */
  ac: string;
  /** main text colour of the card */
  ink: string;
  gold: CanvasGradient;
};

/** Approximate height of each motif at scale 1 (used to keep text clear of it). */
export const MOTIF_H: Record<Motif, number> = {
  palace: 400, florals: 330, rings: 340, kalash: 440, beach: 420, lotus: 330, peacock: 420, mandala: 400,
  diya: 250, leaves: 300, paisley: 330, sun: 360, shells: 260, lanterns: 420, crescent: 380, star8: 380,
  ikonkar: 380, doves: 400, wheel: 400, fireurn: 400, fish: 260,
};

export function drawMotif(ctx: Ctx, m: Motif, x: number, base: number, scale: number, c: MotifColors, seed: number) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  MOTIFS[m](ctx, c, rng(seed));
  ctx.restore();
}

const MOTIFS: Record<Motif, (ctx: Ctx, c: MotifColors, rand: () => number) => void> = {
  palace(ctx, c, rand) {
    const P = -70;
    const box = (x: number, y: number, w: number, h: number) => { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); };
    const dome = (x: number, y: number, w: number, h: number) => { ctx.beginPath(); domePath(ctx, x, y, w, h); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    ctx.fillStyle = c.fill; ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    box(-270, P - 120, 540, 120);
    box(-80, P - 165, 160, 45);
    dome(0, P - 165, 180, 150);
    for (const [x, s] of [[-215, 1], [215, 1], [-135, 0.7], [135, 0.7]] as const) {
      box(x - 36 * s, P - 120 - 46 * s, 72 * s, 46 * s);
      dome(x, P - 120 - 46 * s, 90 * s, 80 * s);
    }
    ctx.fillStyle = c.gold; ctx.fillRect(-3, P - 350, 6, 36); circle(ctx, 0, P - 318, 7);
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const x = -240 + i * 70;
      ctx.beginPath(); ctx.moveTo(x, P - 10); ctx.lineTo(x, P - 60); ctx.quadraticCurveTo(x + 17, P - 96, x + 34, P - 60); ctx.lineTo(x + 34, P - 10); ctx.stroke();
    }
    ctx.strokeStyle = c.gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-320, P); ctx.lineTo(320, P); ctx.stroke();
    ctx.strokeStyle = alpha(c.ink, 0.25); ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { const w = 280 - i * 60 - rand() * 20; ctx.beginPath(); ctx.moveTo(-w, P + 18 + i * 14); ctx.lineTo(w, P + 18 + i * 14); ctx.stroke(); }
    ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    bird(ctx, -230, P - 290); bird(ctx, -190, P - 315); bird(ctx, 210, P - 300);
  },

  florals(ctx, c, rand) {
    for (const dir of [-1, 1]) {
      const ox = dir * 220;
      for (let i = 0; i < 14; i++) leaf(ctx, ox + dir * rand() * 60, -50 - rand() * 150, 90 + rand() * 60, (dir > 0 ? Math.PI : 0) + (rand() - 0.5) * 2.2, alpha(c.ink, 0.22));
      for (let i = 0; i < 6; i++) bloom(ctx, ox + dir * (rand() * 120 - 30), -60 - rand() * 160, 38 + rand() * 28, i % 2 ? c.ac : alpha(c.ac, 0.75), rand() * 3);
    }
    bloom(ctx, 0, -100, 56, c.ac, 0.3);
    for (const a of [-0.5, Math.PI + 0.5]) leaf(ctx, 0, -100, 115, a, alpha(c.ink, 0.27));
  },

  rings(ctx, c, rand) {
    const cy = -150;
    ctx.lineWidth = 14; ctx.strokeStyle = c.gold; ring(ctx, -60, cy, 100);
    ctx.lineWidth = 10; ctx.strokeStyle = c.line; ring(ctx, 60, cy, 100);
    const dx = 60, dy = cy - 106;
    ctx.fillStyle = "#fff"; ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(dx - 32, dy - 16); ctx.lineTo(dx - 16, dy - 38); ctx.lineTo(dx + 16, dy - 38); ctx.lineTo(dx + 32, dy - 16); ctx.lineTo(dx, dy + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dx - 32, dy - 16); ctx.lineTo(dx + 32, dy - 16); ctx.moveTo(dx - 12, dy - 16); ctx.lineTo(dx, dy + 22); ctx.lineTo(dx + 12, dy - 16); ctx.stroke();
    ctx.fillStyle = c.gold;
    for (let i = 0; i < 10; i++) sparkle(ctx, -300 + rand() * 600, -320 + rand() * 300, 8 + rand() * 11);
  },

  kalash(ctx, c) {
    const y = -150;
    ctx.fillStyle = c.gold;
    ctx.beginPath(); ctx.ellipse(0, y, 125, 112, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-58, y - 150, 116, 44);
    ctx.fillStyle = alpha(c.ink, 0.6); ctx.fillRect(-118, y - 10, 236, 14);
    ctx.fillStyle = "#c2410c"; for (let i = -3; i <= 3; i++) circle(ctx, i * 32, y + 55, 7);
    for (let i = 0; i < 7; i++) leaf(ctx, 0, y - 148, 130, -Math.PI / 2 + (i - 3) * 0.3, "#4c7a2a");
    ctx.fillStyle = "#8a4b14"; circle(ctx, 0, y - 205, 46);
    ctx.fillStyle = "#a8641f"; ctx.beginPath(); ctx.ellipse(0, y - 235, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c2410c"; ctx.font = "700 46px serif"; ctx.textAlign = "center"; ctx.fillText("✣", 0, y + 14);
    for (let i = 0; i < 13; i++) marigold(ctx, -300 + i * 50, -12 - Math.sin((i / 12) * Math.PI) * 26, 20, i % 2 ? "#ffd43b" : "#f59f00", "#e8590c");
  },

  beach(ctx, c) {
    const sy = -210;
    const sg = ctx.createRadialGradient(0, sy, 10, 0, sy, 170);
    sg.addColorStop(0, alpha(c.ac, 0.8)); sg.addColorStop(1, alpha(c.ac, 0));
    ctx.fillStyle = sg; circle(ctx, 0, sy, 170);
    ctx.fillStyle = alpha(c.ac, 0.6); circle(ctx, 0, sy, 88);
    for (let w = 0; w < 6; w++) {
      ctx.fillStyle = w % 2 ? alpha(c.ink, 0.12) : alpha(c.ac, 0.2);
      ctx.beginPath(); ctx.moveTo(-400, 0);
      for (let x = -400; x <= 400; x += 10) ctx.lineTo(x, sy + 40 + w * 30 + Math.sin(x / 55 + w) * 9);
      ctx.lineTo(400, 0); ctx.closePath(); ctx.fill();
    }
    palm(ctx, -320, 0, 300, 60, alpha(c.ink, 0.75));
    palm(ctx, 330, 0, 250, -50, alpha(c.ink, 0.6));
    ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    bird(ctx, -120, sy - 120); bird(ctx, -80, sy - 150); bird(ctx, 100, sy - 130);
  },

  lotus(ctx, c) {
    ctx.strokeStyle = alpha(c.ink, 0.25); ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-300 + i * 40, -6 - i * 12); ctx.lineTo(300 - i * 40, -6 - i * 12); ctx.stroke(); }
    ctx.fillStyle = alpha("#4f7d4a", 0.55);
    for (const [x, rx] of [[-210, 85], [220, 75]] as const) { ctx.beginPath(); ctx.ellipse(x, -40, rx, 20, 0, 0, Math.PI * 2); ctx.fill(); }
    const petals = (n: number, len: number, w: number, spread: number, col: Paint) => {
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * spread;
        ctx.save(); ctx.translate(0, -70); ctx.rotate(a); petalPath(ctx, len, w); ctx.fill(); ctx.restore();
      }
    };
    petals(9, 210, 52, 0.3, alpha(c.ac, 0.45));
    petals(7, 240, 58, 0.26, alpha(c.ac, 0.75));
    petals(3, 250, 60, 0.22, c.ac);
    ctx.strokeStyle = c.gold; ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) { ctx.save(); ctx.translate(0, -70); ctx.rotate(i * 0.26); petalPath(ctx, 240, 58); ctx.stroke(); ctx.restore(); }
    for (const x of [-140, 150]) { ctx.save(); ctx.translate(x, -50); petalPath(ctx, 90, 26); ctx.fillStyle = alpha(c.ac, 0.7); ctx.fill(); ctx.restore(); }
  },

  peacock(ctx) {
    const feather = (dir: number) => {
      ctx.save();
      ctx.rotate(dir * 0.38);
      ctx.strokeStyle = "#5d6b2f"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(dir * 30, -200, 0, -360); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let i = 20; i < 330; i += 9) {
        const t = i / 360;
        const x = dir * 30 * 2 * t * (1 - t);
        const w = 22 + Math.sin(t * Math.PI) * 52;
        ctx.strokeStyle = i % 2 ? "#3c8d5a99" : "#2b6f8a88";
        ctx.beginPath(); ctx.moveTo(x, -i); ctx.lineTo(x - w, -i - 22); ctx.moveTo(x, -i); ctx.lineTo(x + w, -i - 22); ctx.stroke();
      }
      const ey = -360;
      for (const [rx, ry, col] of [[54, 70, "#c9a24a"], [44, 58, "#3c8d5a"], [32, 44, "#1b7f79"], [20, 28, "#23408e"], [9, 13, "#0b1d3a"]] as const) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };
    feather(-1);
    feather(1);
  },

  mandala(ctx, c) {
    const R = 185;
    ctx.save();
    ctx.translate(0, -R - 10);
    ctx.strokeStyle = c.gold; ctx.lineWidth = 2.5;
    for (const r of [R, R * 0.76, R * 0.52, R * 0.3]) ring(ctx, 0, 0, r);
    const petalRing = (n: number, r: number, len: number, w: number, col: Paint, off = 0) => {
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        ctx.save(); ctx.rotate((i / n) * Math.PI * 2 + off); ctx.translate(0, -r); ctx.beginPath(); ctx.ellipse(0, 0, w, len, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    };
    petalRing(24, R * 0.88, R * 0.1, R * 0.04, alpha(c.ac, 0.7));
    petalRing(16, R * 0.64, R * 0.11, R * 0.05, c.gold, 0.1);
    petalRing(12, R * 0.41, R * 0.09, R * 0.05, alpha(c.ac, 0.85));
    ctx.fillStyle = c.gold;
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; circle(ctx, Math.cos(a) * R * 1.06, Math.sin(a) * R * 1.06, 4); }
    flower(ctx, 0, 0, R * 0.26, 8, c.gold, "#fff");
    ctx.restore();
  },

  diya(ctx, c) {
    for (const [x, s] of [[-200, 0.75], [0, 1], [200, 0.75]] as const) {
      ctx.save(); ctx.translate(x, -20); ctx.scale(s, s);
      const glow = ctx.createRadialGradient(0, -120, 5, 0, -120, 110);
      glow.addColorStop(0, "rgba(255,200,80,.55)"); glow.addColorStop(1, "rgba(255,200,80,0)");
      ctx.fillStyle = glow; circle(ctx, 0, -120, 110);
      ctx.fillStyle = c.gold;
      ctx.beginPath(); ctx.moveTo(-95, -60); ctx.quadraticCurveTo(0, 40, 95, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = alpha(c.ac, 0.9); ctx.beginPath(); ctx.ellipse(0, -60, 95, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.gold; ctx.beginPath(); ctx.moveTo(70, -66); ctx.quadraticCurveTo(120, -76, 128, -96); ctx.quadraticCurveTo(100, -70, 70, -56); ctx.fill();
      const fl = ctx.createLinearGradient(0, -190, 0, -80);
      fl.addColorStop(0, "#fff3b0"); fl.addColorStop(0.5, "#ffb627"); fl.addColorStop(1, "#e8590c");
      ctx.fillStyle = fl;
      ctx.beginPath(); ctx.moveTo(110, -190); ctx.quadraticCurveTo(140, -130, 120, -100); ctx.quadraticCurveTo(100, -88, 96, -110); ctx.quadraticCurveTo(94, -140, 110, -190); ctx.fill();
      ctx.restore();
    }
  },

  leaves(ctx, c, rand) {
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = alpha(c.ink, 0.45); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(dir * 300, 0); ctx.bezierCurveTo(dir * 280, -180, dir * 120, -270, 0, -270); ctx.stroke();
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        const x = dir * (300 * (1 - t) ** 3 + 3 * 280 * (1 - t) ** 2 * t + 3 * 120 * (1 - t) * t * t);
        const y = -(3 * 180 * (1 - t) ** 2 * t + 3 * 270 * (1 - t) * t * t + 270 * t ** 3);
        const side = i % 2 ? 1 : -1;
        leaf(ctx, x, y, 70 + rand() * 20, (dir > 0 ? -Math.PI / 2 : -Math.PI / 2) + side * 0.9 * dir, i % 3 ? alpha(c.ink, 0.38) : alpha(c.ac, 0.7));
      }
      for (let i = 0; i < 3; i++) flower(ctx, dir * (90 + i * 70), -200 + i * 70, 16, 5, alpha(c.ac, 0.85), "#fff");
    }
    flower(ctx, 0, -270, 26, 6, c.gold, "#fff");
  },

  paisley(ctx, c) {
    const one = (dir: number) => {
      ctx.save(); ctx.translate(dir * 130, 0); ctx.scale(dir, 1);
      const path = () => {
        ctx.beginPath(); ctx.moveTo(0, -10);
        ctx.bezierCurveTo(-110, -20, -130, -190, -20, -250);
        ctx.bezierCurveTo(50, -285, 80, -215, 30, -200);
        ctx.bezierCurveTo(-30, -185, -20, -110, 50, -80);
        ctx.bezierCurveTo(110, -55, 90, -10, 0, -10);
      };
      ctx.fillStyle = alpha(c.ac, 0.22); path(); ctx.fill();
      ctx.strokeStyle = c.line; ctx.lineWidth = 4; path(); ctx.stroke();
      ctx.save(); ctx.translate(-5, -115); ctx.scale(0.62, 0.62); ctx.translate(0, 115); ctx.lineWidth = 3; path(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = c.line;
      for (let i = 0; i < 14; i++) { const a = -Math.PI * 0.95 + (i / 13) * Math.PI * 1.3; circle(ctx, -10 + Math.cos(a) * 105, -120 + Math.sin(a) * 120, 4); }
      flower(ctx, -20, -125, 26, 6, c.ac, "#fff");
      ctx.restore();
    };
    one(-1);
    one(1);
    ctx.fillStyle = c.gold;
    for (let i = -5; i <= 5; i++) circle(ctx, i * 30, -4, 5);
  },

  sun(ctx, c, rand) {
    const cy = -90;
    ctx.save();
    ctx.beginPath(); ctx.rect(-400, -600, 800, 600 + cy + 1); ctx.clip();
    ctx.strokeStyle = alpha(c.ac, 0.7); ctx.lineWidth = 4;
    for (let i = 0; i < 25; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 170, cy + Math.sin(a) * 170); ctx.lineTo(Math.cos(a) * (230 + (i % 2) * 50), cy + Math.sin(a) * (230 + (i % 2) * 50)); ctx.stroke();
    }
    const sg = ctx.createLinearGradient(0, cy - 150, 0, cy);
    sg.addColorStop(0, alpha(c.ac, 0.95)); sg.addColorStop(1, alpha(c.ac, 0.55));
    ctx.fillStyle = sg; circle(ctx, 0, cy, 150);
    ctx.restore();
    ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    for (let w = 0; w < 4; w++) {
      ctx.beginPath();
      for (let x = -320 + w * 30; x <= 320 - w * 30; x += 8) ctx.lineTo(x, cy + 14 + w * 20 + Math.sin(x / 30 + w) * 5);
      ctx.stroke();
    }
    bird(ctx, -170, cy - 260 - rand() * 10); bird(ctx, 150, cy - 240);
  },

  shells(ctx, c) {
    // scallop shell
    ctx.save(); ctx.translate(-120, -40);
    ctx.fillStyle = alpha(c.ac, 0.35); ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let i = 0; i <= 8; i++) { const a = Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5); ctx.lineTo(Math.cos(a) * 130, -40 + Math.sin(a) * 130); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i <= 8; i++) { const a = Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 125, -40 + Math.sin(a) * 125); ctx.stroke(); }
    ctx.restore();
    // starfish
    ctx.save(); ctx.translate(130, -90); ctx.rotate(0.3);
    ctx.fillStyle = alpha(c.ac, 0.65);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2; const r = i % 2 ? 30 : 80; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = alpha(c.ink, 0.3); ctx.lineWidth = 3;
    for (let w = 0; w < 3; w++) { ctx.beginPath(); for (let x = -300; x <= 300; x += 8) ctx.lineTo(x, -4 - w * 16 + Math.sin(x / 26 + w) * 5); ctx.stroke(); }
    ctx.fillStyle = c.gold; for (const [x, y] of [[20, -40], [40, -20], [-10, -18], [250, -30]] as const) circle(ctx, x, y, 6);
  },

  lanterns(ctx, c) {
    for (const [x, len, s] of [[-210, 130, 0.8], [0, 40, 1.05], [210, 170, 0.75]] as const) {
      const top = -420;
      ctx.strokeStyle = c.gold; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + len); ctx.stroke();
      ctx.save(); ctx.translate(x, top + len); ctx.scale(s, s);
      const glow = ctx.createRadialGradient(0, 120, 10, 0, 120, 120);
      glow.addColorStop(0, "rgba(255,210,120,.55)"); glow.addColorStop(1, "rgba(255,210,120,0)");
      ctx.fillStyle = glow; circle(ctx, 0, 120, 120);
      ctx.fillStyle = c.gold;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, 30, 46, 60); ctx.lineTo(-46, 60); ctx.quadraticCurveTo(-40, 30, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-50, 60); ctx.lineTo(50, 60); ctx.lineTo(60, 170); ctx.quadraticCurveTo(0, 200, -60, 170); ctx.closePath();
      ctx.fillStyle = alpha(c.ac, 0.35); ctx.fill();
      ctx.strokeStyle = c.gold; ctx.lineWidth = 4; ctx.stroke();
      ctx.lineWidth = 2;
      for (const xx of [-20, 20]) { ctx.beginPath(); ctx.moveTo(xx, 62); ctx.lineTo(xx * 1.4, 178); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 110, 22, Math.PI, 0); ctx.lineTo(22, 140); ctx.lineTo(-22, 140); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = c.gold; ctx.beginPath(); ctx.moveTo(-30, 186); ctx.lineTo(30, 186); ctx.lineTo(0, 230); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  },

  crescent(ctx, c, rand) {
    const cy = -210;
    ctx.fillStyle = c.gold;
    ctx.beginPath(); ctx.arc(0, cy, 150, 0, Math.PI * 2); ctx.arc(55, cy - 35, 128, 0, Math.PI * 2, true); ctx.fill("evenodd");
    star(ctx, 95, cy - 20, 38, 16, 5, c.gold);
    ctx.fillStyle = alpha(c.ac, 0.8);
    for (let i = 0; i < 9; i++) sparkle(ctx, -280 + rand() * 560, -380 + rand() * 330, 6 + rand() * 8);
    // mosque silhouette line
    ctx.strokeStyle = c.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-300, -10); ctx.lineTo(300, -10); ctx.stroke();
    for (const x of [-240, 240]) { ctx.beginPath(); ctx.moveTo(x - 12, -10); ctx.lineTo(x - 12, -130); ctx.lineTo(x, -160); ctx.lineTo(x + 12, -130); ctx.lineTo(x + 12, -10); ctx.stroke(); }
  },

  star8(ctx, c) {
    const cy = -195;
    ctx.save(); ctx.translate(0, cy);
    for (const [r, col, lw] of [[180, c.gold, 4], [130, alpha(c.ac, 0.9), 3], [84, c.gold, 3]] as const) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      for (const rot of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(rot); ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4); ctx.restore(); }
    }
    ctx.fillStyle = alpha(c.ac, 0.25);
    for (const rot of [0, Math.PI / 4]) { ctx.save(); ctx.rotate(rot); ctx.fillRect(-59, -59, 118, 118); ctx.restore(); }
    ctx.strokeStyle = c.gold; ctx.lineWidth = 2; ring(ctx, 0, 0, 40); ring(ctx, 0, 0, 190);
    ctx.fillStyle = c.gold; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; circle(ctx, Math.cos(a) * 205, Math.sin(a) * 205, 5); }
    ctx.restore();
  },

  ikonkar(ctx, c) {
    const cy = -200;
    ctx.save(); ctx.translate(0, cy);
    ctx.strokeStyle = c.gold; ctx.lineWidth = 3; ring(ctx, 0, 0, 165); ring(ctx, 0, 0, 178);
    ctx.fillStyle = alpha(c.ac, 0.85);
    for (let i = 0; i < 20; i++) { ctx.save(); ctx.rotate((i / 20) * Math.PI * 2); ctx.translate(0, -195); ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(10, 0); ctx.lineTo(0, 18); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = c.gold; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "600 210px 'Raavi', 'Nirmala UI', 'Noto Sans Gurmukhi', serif";
    ctx.fillText("ੴ", 0, 10);
    ctx.textBaseline = "alphabetic";
    ctx.restore();
  },

  doves(ctx, c) {
    // cross in a wreath, two doves
    const cy = -210;
    ctx.fillStyle = c.gold;
    ctx.fillRect(-9, cy - 110, 18, 210); ctx.fillRect(-60, cy - 60, 120, 18);
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * 0.6 + (i / 21) * Math.PI * 1.8;
      leaf(ctx, Math.cos(a) * 150, cy + Math.sin(a) * 150, 46, a + Math.PI / 2 + (i % 2 ? 0.5 : -0.5), i % 2 ? alpha(c.ink, 0.35) : alpha(c.ac, 0.65));
    }
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(dir * 210, cy - 40); ctx.scale(dir, 1);
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = c.line; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 58, 26, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-52, -16, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.gold; ctx.beginPath(); ctx.moveTo(-70, -16); ctx.lineTo(-86, -10); ctx.lineTo(-70, -8); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(-10, -10); ctx.quadraticCurveTo(10, -90, 70, -100); ctx.quadraticCurveTo(40, -40, 30, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(52, 6); ctx.lineTo(96, -10); ctx.lineTo(92, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  },

  wheel(ctx, c) {
    const cy = -200;
    ctx.save(); ctx.translate(0, cy);
    ctx.strokeStyle = c.gold; ctx.lineWidth = 14; ring(ctx, 0, 0, 150);
    ctx.lineWidth = 4; ring(ctx, 0, 0, 122);
    ctx.fillStyle = c.gold; circle(ctx, 0, 0, 34);
    ctx.fillStyle = alpha(c.ac, 0.9); circle(ctx, 0, 0, 16);
    ctx.lineWidth = 9;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.lineTo(Math.cos(a) * 140, Math.sin(a) * 140); ctx.stroke();
      ctx.fillStyle = c.gold;
      ctx.save(); ctx.translate(Math.cos(a) * 178, Math.sin(a) * 178); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(14, 0, 0, 14); ctx.quadraticCurveTo(-14, 0, 0, -22); ctx.fill(); ctx.restore();
    }
    ctx.restore();
    ctx.save(); ctx.translate(0, -30);
    ctx.fillStyle = alpha(c.ac, 0.6);
    for (let i = -3; i <= 3; i++) { ctx.save(); ctx.rotate(i * 0.35); petalPath(ctx, 80, 24); ctx.fill(); ctx.restore(); }
    ctx.restore();
  },

  fireurn(ctx, c) {
    // afarganyu: stemmed vase with a sacred flame
    const glow = ctx.createRadialGradient(0, -300, 10, 0, -300, 150);
    glow.addColorStop(0, "rgba(255,190,90,.6)"); glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow; circle(ctx, 0, -300, 150);
    ctx.fillStyle = c.gold;
    ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(90, -10); ctx.lineTo(60, -40); ctx.lineTo(-60, -40); ctx.closePath(); ctx.fill();
    ctx.fillRect(-18, -150, 36, 112);
    ctx.beginPath(); ctx.moveTo(-130, -230); ctx.quadraticCurveTo(-120, -150, 0, -146); ctx.quadraticCurveTo(120, -150, 130, -230); ctx.closePath(); ctx.fill();
    ctx.fillStyle = alpha(c.ac, 0.9); ctx.fillRect(-130, -238, 260, 14);
    const fl = ctx.createLinearGradient(0, -420, 0, -240);
    fl.addColorStop(0, "#fff3b0"); fl.addColorStop(0.5, "#ffb627"); fl.addColorStop(1, "#e8590c");
    ctx.fillStyle = fl;
    for (const [x, h] of [[-40, 120], [0, 175], [42, 130]] as const) {
      ctx.beginPath(); ctx.moveTo(x - 34, -240); ctx.quadraticCurveTo(x - 30, -240 - h * 0.6, x, -240 - h); ctx.quadraticCurveTo(x + 30, -240 - h * 0.6, x + 34, -240); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = c.gold; for (const x of [-200, 200]) flower(ctx, x, -60, 34, 8, alpha(c.ac, 0.8), c.gold);
  },

  fish(ctx, c) {
    // pair of fish, a Parsi symbol of good fortune
    for (const dir of [-1, 1]) {
      ctx.save(); ctx.translate(dir * 120, -130); ctx.scale(dir, 1); ctx.rotate(-0.15);
      ctx.fillStyle = alpha(c.ac, 0.5); ctx.strokeStyle = c.line; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-20, -70, 90, 0); ctx.quadraticCurveTo(-20, 70, -110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(140, -40); ctx.lineTo(130, 0); ctx.lineTo(140, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.line; circle(ctx, -70, -8, 6);
      ctx.strokeStyle = alpha(c.ink, 0.4); ctx.lineWidth = 2;
      for (let x = -40; x < 70; x += 20) { ctx.beginPath(); ctx.arc(x, 0, 18, -1, 1); ctx.stroke(); }
      ctx.restore();
    }
    ctx.fillStyle = c.gold;
    for (let i = -6; i <= 6; i++) circle(ctx, i * 28, -14 - Math.abs(i) * 2, 5);
    flower(ctx, 0, -230, 30, 8, alpha(c.ac, 0.85), c.gold);
  },
};

function palm(ctx: Ctx, x: number, base: number, h: number, lean: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  const tx = x + lean;
  const ty = base - h;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.quadraticCurveTo(x + lean * 0.2, base - h * 0.5, tx, ty);
  ctx.stroke();
  for (let i = 0; i < 8; i++) leaf(ctx, tx, ty, 140, -Math.PI + (i / 7) * Math.PI + 0.1, color);
}

function star(ctx: Ctx, x: number, y: number, r: number, inner: number, points: number, col: Paint) {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i / (points * 2)) * Math.PI * 2;
    const rr = i % 2 ? inner : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

// ---------- small faith emblems, drawn above the blessing line ----------
export type Emblem = "om" | "crescent" | "ikonkar" | "cross" | "lotus" | "wheel" | "fireurn";

export function drawEmblem(ctx: Ctx, e: Emblem, x: number, y: number, size: number, gold: Paint, ac: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = gold;
  ctx.strokeStyle = gold;
  const s = size;
  switch (e) {
    case "om":
    case "ikonkar":
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = e === "om" ? `600 ${s * 1.6}px 'Nirmala UI', 'Noto Sans Devanagari', serif` : `600 ${s * 1.5}px 'Raavi', 'Nirmala UI', 'Noto Sans Gurmukhi', serif`;
      ctx.fillText(e === "om" ? "ॐ" : "ੴ", 0, 0);
      ctx.textBaseline = "alphabetic";
      break;
    case "crescent":
      ctx.beginPath(); ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2); ctx.arc(s * 0.24, -s * 0.14, s * 0.5, 0, Math.PI * 2, true); ctx.fill("evenodd");
      star(ctx, s * 0.36, -s * 0.06, s * 0.18, s * 0.075, 5, gold);
      break;
    case "cross":
      ctx.fillRect(-s * 0.07, -s * 0.6, s * 0.14, s * 1.2);
      ctx.fillRect(-s * 0.36, -s * 0.3, s * 0.72, s * 0.13);
      break;
    case "lotus":
      for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(0, s * 0.4); ctx.rotate(i * 0.38); petalPath(ctx, s * 0.95, s * 0.24); ctx.fillStyle = i ? alpha(ac, 0.8) : gold; ctx.fill(); ctx.restore(); }
      break;
    case "wheel":
      ctx.lineWidth = s * 0.09; ring(ctx, 0, 0, s * 0.52);
      circle(ctx, 0, 0, s * 0.12);
      ctx.lineWidth = s * 0.05;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52); ctx.stroke(); }
      break;
    case "fireurn":
      ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.05); ctx.quadraticCurveTo(-s * 0.38, s * 0.3, 0, s * 0.3); ctx.quadraticCurveTo(s * 0.38, s * 0.3, s * 0.42, -s * 0.05); ctx.closePath(); ctx.fill();
      ctx.fillRect(-s * 0.08, s * 0.3, s * 0.16, s * 0.22); ctx.fillRect(-s * 0.26, s * 0.5, s * 0.52, s * 0.1);
      ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.08); ctx.quadraticCurveTo(-s * 0.1, -s * 0.5, 0, -s * 0.72); ctx.quadraticCurveTo(s * 0.1, -s * 0.5, s * 0.2, -s * 0.08); ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}
