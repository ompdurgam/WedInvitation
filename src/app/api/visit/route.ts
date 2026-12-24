import { COUPLE_SLUG } from "@/features/studio";
import { getPublishedSite } from "@/features/studio/queries";
import { GIF, isBot } from "@/features/visits/lib/pure";
import { recordVisit } from "@/features/visits/server";
import { clientIp } from "@/lib/auth/client-ip";

/**
 * The invisible image on published websites and invitations: /api/visit?k=w|i&s=<address>.
 * Each load counts one guest visit. Always answers with the same tiny image, counted or not.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const kind = url.searchParams.get("k") === "w" ? "website" : url.searchParams.get("k") === "i" ? "digital_invite" : null;
  const slug = url.searchParams.get("s") ?? "";
  const ua = req.headers.get("user-agent") ?? "";
  const prefetch = /prefetch|prerender/i.test(`${req.headers.get("sec-purpose") ?? ""}${req.headers.get("purpose") ?? ""}`);

  if (kind && COUPLE_SLUG.test(slug) && !isBot(ua) && !prefetch) {
    try {
      const site = await getPublishedSite(kind, slug);
      if (site) await recordVisit(site.id, await clientIp(), ua.slice(0, 300));
    } catch (err) {
      console.error("visit count failed", err);
    }
  }
  return new Response(GIF, {
    headers: {
      "content-type": "image/gif",
      "cache-control": "no-store, max-age=0",
      "x-robots-tag": "noindex",
    },
  });
}
