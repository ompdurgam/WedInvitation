import { COUPLE_SLUG } from "@/features/studio";
import { sanitizeSiteData } from "@/features/studio/lib/sanitize";
import { getPublishedSite } from "@/features/studio/queries";
import { renderSiteHtml, siteHeaders } from "@/features/website-builder";
import { pixelHtml } from "@/features/visits/lib/pure";
import { countsAsGuest } from "@/features/visits/server";

const notFound = () =>
  new Response(
    "<!doctype html><meta name=viewport content='width=device-width'><title>Not found</title><p style='font-family:sans-serif;text-align:center;margin-top:30vh'>This wedding page isn't available.</p>",
    { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
  );

/** A couple's wedding website: /website/meera-weds-arjun (older pages: /website/meerawedsarjun14022027) */
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!COUPLE_SLUG.test(slug)) return notFound();

  const site = await getPublishedSite("website", slug);
  const content = site ? sanitizeSiteData(site.content) : null;
  if (content) {
    const origin = new URL(req.url).origin;
    let html = renderSiteHtml(content, { baseUrl: origin });
    // guests carry the visit counter; the couple and admins checking the page don't
    if (await countsAsGuest(site!.ownerId)) html = html.replace(/<\/body>/i, `${pixelHtml("website", slug)}</body>`);
    return new Response(html, { headers: { ...siteHeaders(origin), "cache-control": "private, no-store" } });
  }
  return notFound();
}
