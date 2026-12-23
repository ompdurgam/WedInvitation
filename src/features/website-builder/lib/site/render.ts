import { THEMES } from "../themes";
import { SECTION_ORDER, type SiteData } from "../types";
import { SITE_SCRIPT } from "./script";
import { type Ctx, customPage, SECTIONS } from "./sections";
import { siteCss } from "./styles";
import { dateRange, escapeHtml as e, initials, safeImage, scriptJson } from "./utils";

export type RenderOptions = {
  /** Builder preview: skip the opening invitation screen. */
  preview?: boolean;
  /** Origin to prefix site-relative image paths with, so a downloaded file still loads them. */
  baseUrl?: string;
};

/**
 * Renders a guest-facing wedding website as one standalone HTML document.
 *
 * Flow: opening invitation → hero → welcome → meet the couple → love story → pre-wedding →
 * countdown → events & schedule → family → gallery → venue → dress code → RSVP → wishes →
 * shagun → thank you. Sections with no content, or switched off by the couple, are skipped.
 */
export function renderSiteHtml(s: SiteData, opts: RenderOptions = {}): string {
  const t = THEMES[s.theme];
  const couple = `${s.p1} & ${s.p2}`;
  const img = (u: string) => safeImage(u, opts.baseUrl ?? "");
  const ctx: Ctx = { s, t, couple, img };

  const sections = [
    ...SECTION_ORDER.filter((k) => !s.hidden.includes(k)).map((k) => SECTIONS[k](ctx)),
    ...(s.customPages ?? []).map((p) => customPage(ctx, p)),
  ].filter((x) => x !== null);

  const nav = sections.length
    ? `<nav class="nav" aria-label="Sections">${sections.map((x) => `<a href="#${x.key}">${x.nav}</a>`).join("")}</nav>`
    : "";

  const body = sections
    .map((x, i) => {
      const sec = `<section id="${x.key}" class="sec">${x.html}</section>`;
      return i % 2 ? `<div class="band">${sec}</div>` : sec;
    })
    .join("\n");

  const cover = img(s.cover);
  const mainEvent = s.events.find((ev) => ev.date === s.date) ?? s.events[0];
  const hasRsvp = sections.some((x) => x.key === "rsvp");

  const data = {
    key: `${s.p1}-${s.p2}-${s.date}`,
    couple,
    date: s.date,
    time: mainEvent?.time ?? "18:00",
    wa: s.wa.replace(/\D/g, ""),
    preview: !!opts.preview,
  };

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${t.bg}">
<meta name="robots" content="noindex">
<title>${e(couple)} · ${e(dateRange(s))}</title>
<meta property="og:title" content="${e(couple)} are getting married">
<meta property="og:description" content="${e(dateRange(s))}${s.city ? ` · ${e(s.city)}` : ""}">
${cover && !cover.startsWith("data:") ? `<meta property="og:image" content="${e(cover)}">` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet">
<style>${siteCss(t)}</style></head><body>

<div class="invite" id="invite" role="dialog" aria-label="Wedding invitation">
  <div class="frame"></div>
  <div class="kicker">You are invited</div>
  <div class="names script">${e(s.p1)} <span class="amp">&amp;</span> ${e(s.p2)}</div>
  <div class="date">${e(dateRange(s))}</div>
  <div class="seal" aria-hidden="true">${e(initials(s))}</div>
  <button type="button" class="btn btn-gold" id="open-invite">Open invitation</button>
</div>

<header class="hero${cover ? " photo" : ""}">
  ${cover ? `<img class="bg" src="${e(cover)}" alt="">` : ""}
  <div class="kicker">We are getting married</div>
  <div class="names script">${e(s.p1)}<span class="amp">&amp;</span>${e(s.p2)}</div>
  <div class="diamond"></div>
  <div class="date">${e(dateRange(s))}</div>
  ${s.city ? `<div class="city">${e(s.city)}</div>` : ""}
  <div class="ctas">
    ${sections.some((x) => x.key === "events") ? `<a class="btn btn-gold" href="#events">View events →</a>` : ""}
    ${hasRsvp ? `<a class="btn btn-line" href="#rsvp">RSVP</a>` : ""}
    <button type="button" class="btn btn-line" data-share aria-label="Share this wedding website">Share ↗</button>
  </div>
  <div class="cue" aria-hidden="true"></div>
</header>
${nav}
<main>
${body}
</main>

<footer class="thanks">
  <div class="kicker">Thank you</div>
  <div class="names script">${e(s.p1)} &amp; ${e(s.p2)}</div>
  ${s.thanks ? `<p>${e(s.thanks)}</p>` : ""}
  <button type="button" class="btn btn-line share" data-share>Share our website ↗</button>
  <div class="made">Made with WedInvitation</div>
</footer>

${hasRsvp ? `<a class="btn btn-gold fab" href="#rsvp">RSVP</a>` : ""}
<div class="lightbox" id="lightbox" role="dialog" aria-label="Photo viewer">
  <img alt="">
  <button type="button" class="lb-close" aria-label="Close">✕</button>
  <button type="button" class="lb-prev" aria-label="Previous photo">‹</button>
  <button type="button" class="lb-next" aria-label="Next photo">›</button>
</div>
<script type="application/json" id="site-data">${scriptJson(data)}</script>
<script>${SITE_SCRIPT}</script>
</body></html>`;
}
