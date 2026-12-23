import { COUPLE_SLUG } from "@/features/studio";
import { getPublishedSite } from "@/features/studio/queries";
import { renderSiteHtml, type SiteData } from "@/features/website-builder";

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
  if (site) {
    return new Response(renderSiteHtml(site.content as SiteData, { baseUrl: new URL(req.url).origin }), {
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
    });
  }
  return notFound();
}
