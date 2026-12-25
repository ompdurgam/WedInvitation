import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { defaultInviteData, InvitationRenderer, resolveDesign, type InviteData, publicInviteData } from "@/features/digital-invite";
import { COUPLE_SLUG } from "@/features/studio";
import { sanitizeInviteData } from "@/features/studio/lib/sanitize";
import { getPublishedSite } from "@/features/studio/queries";
import { pixelPath } from "@/features/visits/lib/pure";
import { countsAsGuest } from "@/features/visits/server";

type Params = { slug: string };

async function load(slug: string): Promise<InviteData | null> {
  if (!COUPLE_SLUG.test(slug)) return null;
  const site = await getPublishedSite("digital_invite", slug);
  return site ? sanitizeInviteData({ ...defaultInviteData(), ...(site.content as object) }) : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return { title: "Invitation not found", robots: { index: false } };
  const title = `${data.one} & ${data.two} are getting married`;
  return {
    title: { absolute: title },
    description: "Open our wedding invitation",
    robots: { index: false, follow: false },
    openGraph: { title, description: "Open our wedding invitation", type: "website" },
  };
}

/** A couple's digital invitation: /invitation/meera-weds-arjun (older pages: /invitation/meerawedsarjun14022027) */
export default async function InvitationPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const site = await getPublishedSite("digital_invite", slug);
  const guest = site ? await countsAsGuest(site.ownerId) : false;
  const { design, color } = resolveDesign(data.design, data.color);
  // only switched-on sections reach the guest's browser
  return (
    <>
      <InvitationRenderer design={design} color={color} data={publicInviteData(data)} />
      {/* the visit counter: guests only, not the couple or admins checking the page */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {guest && <img src={pixelPath("digital_invite", slug)} alt="" width={1} height={1} aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />}
    </>
  );
}
