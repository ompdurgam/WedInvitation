import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_SLUGS, defaultInviteData, InvitationRenderer, invite, OPENINGS, resolveSlug } from "@/features/digital-invite";

type Params = { slug: string };
type Search = { open?: string; embed?: string; frame?: string; opening?: string };

export function generateStaticParams(): Params[] {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const found = resolveSlug(slug);
  return {
    title: { absolute: `${invite.one} & ${invite.two} · ${found?.design.name ?? "Invitation"} demo` },
    robots: { index: false, follow: false },
  };
}

/**
 * /demo/aquarelle, /demo/aquarelle-emerald, …
 * ?open skips the envelope · ?embed for static preview frames ·
 * ?frame for the home page phone: opened and animated, without the colour switcher ·
 * ?opening=curtain plays that opening instead of the design's own (the studio's "see it full size")
 */
export default async function DemoPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const found = resolveSlug(slug);
  if (!found) notFound();
  return (
    <InvitationRenderer
      key={slug}
      design={found.design}
      color={found.color}
      startOpen={sp.open !== undefined || sp.frame !== undefined}
      embed={sp.embed !== undefined}
      demo={sp.frame === undefined}
      data={OPENINGS.includes(sp.opening as never) ? { ...defaultInviteData(), opening: sp.opening! } : undefined}
    />
  );
}
