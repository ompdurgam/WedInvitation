// Visit counting helpers with no database or server code, so they can be tested.

/**
 * Link previews, search engines and scripts, not guests. WhatsApp, Telegram and Facebook fetch a
 * page when its link is shared; they don't load images, but the check makes sure they never count.
 */
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|skype|embedly|vkshare|pinterest|lighthouse|pagespeed|headless|phantom|python|curl|wget|java\/|okhttp|go-http|axios|node-fetch|httpclient|monitor|uptime/i;

export function isBot(userAgent: string | null | undefined): boolean {
  const ua = (userAgent ?? "").trim();
  return ua.length < 20 || BOT.test(ua);
}

/** The calendar day in India, YYYY-MM-DD: visits are grouped by the couple's own days. */
export const istDay = (d = new Date()) => new Date(d.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);

/** Opens by one visitor in one day that still add to views; more than this is someone refreshing. */
export const MAX_VIEWS_PER_VISITOR = 20;

/** The invisible image a published page carries. k: "w" website, "i" invitation. */
export const pixelPath = (kind: "website" | "digital_invite", slug: string) =>
  `/api/visit?k=${kind === "website" ? "w" : "i"}&s=${encodeURIComponent(slug)}`;

export const pixelHtml = (kind: "website" | "digital_invite", slug: string) =>
  `<img src="${pixelPath(kind, slug)}" alt="" width="1" height="1" aria-hidden="true" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">`;

/** 1×1 transparent GIF. */
export const GIF = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));
