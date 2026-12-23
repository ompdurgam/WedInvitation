import { COUPLE_SLUG } from "@/features/studio";
import { sanitizeSiteData } from "@/features/studio/lib/sanitize";
import { getPublishedSite } from "@/features/studio/queries";
import { renderSiteHtml, siteHeaders } from "@/features/website-builder";

const notFound = () =>
  new Response(
    "<!doctype html><meta name=viewport content='width=device-width'><title>Not found</title><p style='font-family:sans-serif;text-align:center;margin-top:30vh'>This wedding page isn't available.</p>",
    { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
  );

/** A couple's wedding website: /website/meerawedsarjun14022027 */
export async function GET(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!COUPLE_SLUG.test(slug)) return notFound();

  const site = await getPublishedSite("website", slug);
  const content = site ? sanitizeSiteData(site.content) : null;
  if (content) {
    const origin = new URL(req.url).origin;
    return new Response(renderSiteHtml(content, { baseUrl: origin }), { headers: siteHeaders(origin) });
  }
  return notFound();
}
