import { renderSiteHtml, sampleSiteData, SAMPLE_SLUGS } from "@/features/website-builder";

/** Sample wedding websites, e.g. /w/sample-royal. Couples' own sites live at /<names><date>. */
export function generateStaticParams() {
  return SAMPLE_SLUGS.map((slug) => ({ slug }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const data = sampleSiteData(slug);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(renderSiteHtml(data), {
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
  });
}
