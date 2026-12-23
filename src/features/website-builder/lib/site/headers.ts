/**
 * Response headers for a served wedding website (couples' sites and the samples).
 *
 * The page holds couple-written content, so it runs in a CSP sandbox: the browser treats it
 * as a unique opaque origin. Even if something slipped past HTML escaping, it could not read
 * this portal's cookies, call its server actions or touch the studio. The allow-list below is
 * exactly what the generated page needs: its inline script and styles, Google Fonts, photos,
 * YouTube/Vimeo/Maps embeds, and opening WhatsApp or maps in a new tab. allow-forms lets the
 * RSVP and wishes forms fire their script handlers; form-action 'none' still blocks real posts.
 *
 * Our own fixed sample sites skip the sandbox (`sandbox: false`): they hold no couple content,
 * and the home page's phone mockup needs to reach into them to scroll them.
 */
export function siteHeaders(origin: string, { sandbox = true }: { sandbox?: boolean } = {}): Record<string, string> {
  const csp = [
    ...(sandbox ? ["sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"] : []),
    "default-src 'none'",
    "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    `img-src ${origin} data: https:`,
    "frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com",
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'self'",
  ].join("; ");
  return {
    "content-type": "text/html; charset=utf-8",
    "content-security-policy": csp,
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-robots-tag": "noindex",
  };
}
