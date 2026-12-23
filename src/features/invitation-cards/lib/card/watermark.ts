// "WedInvitation" logo watermark stamped at the bottom of every card (and so on every download).
import { siteConfig } from "@/config/site";
import { CARD_H, CARD_W, type Ctx } from "./helpers";
import type { CardFonts } from "./types";

const MARK_SRC = "/brand/mark.png";
let markPromise: Promise<HTMLImageElement | null> | null = null;

/** Loads the logo mark once per page; resolves to null if it can't be loaded (the text still shows). */
export function loadBrandMark(): Promise<HTMLImageElement | null> {
  markPromise ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = MARK_SRC;
  });
  return markPromise;
}

/** Logo badge in the top-left corner, website address in the bottom-right corner. */
export function drawWatermark(ctx: Ctx, fonts: CardFonts, mark: HTMLImageElement | null) {
  if (!siteConfig.watermark) return;
  ctx.save();
  const pill = (x: number, y: number, w: number, h: number) => {
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,.18)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.globalAlpha = 1;
  };

  // top-left: logo mark
  if (mark) {
    const h = 64;
    const w = (mark.width / mark.height) * h;
    pill(24, 24, w + 36, h + 24);
    ctx.globalAlpha = 0.95;
    ctx.drawImage(mark, 42, 36, w, h);
    ctx.globalAlpha = 1;
  }

  // bottom-right: website address
  ctx.font = `600 26px ${fonts.sans}`;
  ctx.letterSpacing = "1px";
  const text = siteConfig.domain;
  const tw = ctx.measureText(text).width;
  const h = 48;
  pill(CARD_W - 24 - tw - 40, CARD_H - 24 - h, tw + 40, h);
  ctx.fillStyle = "#14223a";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(text, CARD_W - 24 - 20, CARD_H - 24 - h / 2 + 1);
  ctx.letterSpacing = "0px";
  ctx.restore();
}
