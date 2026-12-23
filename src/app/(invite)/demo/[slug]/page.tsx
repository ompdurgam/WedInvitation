import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALL_SLUGS, InvitationRenderer, invite, resolveSlug } from "@/features/digital-invite";

type Params = { slug: string };
type Search = { open?: string; embed?: string };

export function generateStaticParams(): Params[] {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const found = resolveSlug(slug);
  return {
    title: { absolute: `${invite.couple.one} & ${invite.couple.two} · ${found?.design.name ?? "Invitation"} demo` },
    robots: { index: false, follow: false },
  };
}

/** /demo/aquarelle, /demo/aquarelle-emerald, … (?open skips the envelope, ?embed for preview frames) */
export default async function DemoPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const found = resolveSlug(slug);
  if (!found) notFound();
  return (
    <InvitationRenderer
      key={slug}
      design={found.design}
      color={found.color}
      startOpen={sp.open !== undefined}
      embed={sp.embed !== undefined}
    />
  );
}
