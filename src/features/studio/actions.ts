"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { defaultInviteData, type InviteData } from "@/features/digital-invite";
import { defaultSiteData, type SiteData } from "@/features/website-builder";
import { ensurePaid } from "@/features/payments/lib/gate";
import { type CurrentUser, requireAdmin, requireVerifiedUser } from "@/lib/auth/dal";
import { overLimit } from "@/lib/auth/rate-limit";
import { isUuid } from "@/lib/ids";
import { logEvent } from "@/lib/audit";
import { findEditableSite } from "./lib/access";
import { sanitizeInviteData, sanitizeSiteData } from "./lib/sanitize";
import { coupleSlug, publicPath, slugCandidates, slugFits, slugify, type CoupleSlug } from "./lib/slug";

/** Whole site per save, photos included. Matches experimental.serverActions.bodySizeLimit (8 MB). */
const MAX_CONTENT_BYTES = 7.5 * 1024 * 1024;

type Kind = "website" | "digital_invite";
const KINDS: readonly Kind[] = ["website", "digital_invite"];
const editorPath = (kind: Kind, id: string) => `/studio/${kind === "website" ? "website" : "invitation"}/${id}`;

/** "Ananya & Kabir" → ["Ananya", "Kabir"] */
const partners = (name: string | null): [string, string] | null => {
  const parts = (name ?? "").split(/\s*(?:&|\band\b|\+|,)\s*/i).map((s) => s.trim()).filter(Boolean);
  return parts.length >= 2 ? [parts[0], parts[1]] : null;
};

const randomSuffix = () => randomBytes(3).toString("hex").slice(0, 4);

/** New website or invitation, pre-filled with sample content (and the couple's names when known). */
export async function createSite(kind: Kind) {
  const me = await requireVerifiedUser();
  if (!KINDS.includes(kind)) return;
  await insertSite(kind, { id: me.id, name: me.name, username: me.username }, undefined, "", me);
}

/** Admin: create a website or invitation owned by a customer, then open it in the editor. */
export async function createSiteFor(userId: string, kind: Kind) {
  const admin = await requireAdmin();
  if (!KINDS.includes(kind) || !isUuid(userId)) return;
  const [owner] = await db
    .select({ id: schema.users.id, name: schema.users.name, username: schema.users.username })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!owner) return;
  revalidatePath(`/admin/customers/${userId}`);
  await insertSite(kind, owner, undefined, "", admin);
}

/**
 * Public builder → studio: the website the visitor started before signing in becomes a site in their account.
 * The content is untrusted (it came from their browser), so it is rebuilt from known fields like an autosave.
 */
export async function importWebsiteDraft(draft: unknown, welcome: boolean): Promise<{ error: string } | void> {
  const me = await requireVerifiedUser();
  if (await overLimit(`import:${me.id}`, 10)) return { error: "Too many attempts. Please try again in a few minutes." };
  const clean = sanitizeSiteData(draft);
  if (!clean) return { error: "Couldn't read your saved design. Start a new website from your studio." };
  if (JSON.stringify(clean).length > MAX_CONTENT_BYTES) return { error: "Your design has too many large photos to save. Start a new website from your studio." };
  await insertSite("website", { id: me.id, name: me.name, username: me.username }, clean, welcome ? "?welcome=1" : "", me);
}

async function insertSite(
  kind: Kind,
  me: { id: string; name: string | null; username: string },
  given: SiteData | undefined,
  query: string,
  by: CurrentUser,
) {
  const names = given ? [given.p1, given.p2] : partners(me.name);
  let content: SiteData | InviteData;
  if (given) {
    content = given;
  } else if (kind === "website") {
    const d = defaultSiteData();
    content = names ? { ...d, p1: names[0], p2: names[1] } : d;
  } else {
    const d = defaultInviteData();
    content = names ? { ...d, one: names[0], two: names[1] } : d;
  }
  const base = slugify(names && names[0] && names[1] ? `${names[0]}-${names[1]}` : me.name || me.username) || "wedding";
  const slug = `${base.slice(0, 50)}-${randomSuffix()}`;

  const [site] = await db
    .insert(schema.sites)
    .values({ kind, slug, content, ownerId: me.id, weddingDate: weddingDate(content) })
    .returning({ id: schema.sites.id });
  const what = kind === "website" ? "a website" : "an invitation";
  await logEvent({
    actor: by,
    action: "site.created",
    summary: by.id === me.id ? `Started ${what}` : `Started ${what} for ${me.username}`,
    target: { type: "site", id: site.id },
    meta: { kind, ownerId: me.id },
  });
  revalidatePath("/studio");
  revalidatePath("/admin", "layout");
  redirect(editorPath(kind, site.id) + query);
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

/** Autosave from the editors. */
export async function saveSite(id: string, content: unknown): Promise<SaveResult> {
  const me = await requireVerifiedUser();
  const site = await findEditableSite(me, id);
  if (!site) return { ok: false, error: "This site no longer exists or isn't yours." };

  // rebuild the content from known fields only: wrong types, unsafe links and oversized lists are dropped
  const clean = site.kind === "website" ? sanitizeSiteData(content) : sanitizeInviteData(content);
  if (!clean) return { ok: false, error: "Couldn't read the changes. Reload the page and try again." };
  if (JSON.stringify(clean).length > MAX_CONTENT_BYTES) {
    return { ok: false, error: "Too many large photos to save. Remove a few photos and try again." };
  }

  const now = new Date();
  await db
    .update(schema.sites)
    .set({ content: clean, weddingDate: weddingDate(clean), updatedAt: now })
    .where(eq(schema.sites.id, id));
  if (site.status === "published") revalidatePath(publicPath(site.kind, site.slug));
  return { ok: true, savedAt: now.toISOString() };
}

export type PublishState = { ok?: boolean; error?: string; slug?: string; url?: string } | undefined;

/**
 * Publish at the couple's address, e.g. /website/meera-weds-arjun or /invitation/meera-weds-arjun
 * (with the date added if another couple has it). A live site keeps its address; it only moves when
 * the names (or the date in its address) changed and this is called again.
 */
export async function publishSite(id: string, _prev: PublishState, _form: FormData): Promise<PublishState> {
  const me = await requireVerifiedUser();
  const site = await findEditableSite(me, id);
  if (!site) return { error: "This site no longer exists or isn't yours." };

  const c = site.content as Partial<SiteData & InviteData>;
  const want = site.kind === "website" ? coupleSlug(c.p1 ?? "", c.p2 ?? "", c.date ?? "") : coupleSlug(c.one ?? "", c.two ?? "", c.date ?? "");
  if (want.error !== undefined) return { error: want.error };

  const unpaid = await ensurePaid(me, site);
  if (unpaid) return { error: unpaid };

  const keep = site.status === "published" && slugFits(site.slug, want);
  const slug = keep ? site.slug : await freeSlug(want, site);
  const now = new Date();
  const expires = new Date(now);
  expires.setFullYear(expires.getFullYear() + 1);
  try {
    await db
      .update(schema.sites)
      .set({ slug, status: "published", publishedAt: site.publishedAt ?? now, expiresAt: site.expiresAt ?? expires, updatedAt: now })
      .where(eq(schema.sites.id, id));
  } catch (e) {
    if (isUniqueViolation(e)) return { error: "Someone published the same address a moment ago. Please try again." };
    throw e;
  }
  revalidatePath(publicPath(site.kind, site.slug));
  revalidatePath(publicPath(site.kind, slug));
  revalidatePath("/studio");
  if (!keep) {
    await logEvent({
      actor: me,
      action: "site.published",
      summary: `Published ${publicPath(site.kind, slug)}`,
      target: { type: "site", id: site.id },
      meta: { kind: site.kind, slug },
    });
  }
  return { ok: true, slug, url: publicPath(site.kind, slug) };
}

/**
 * First free address for this site: meera-weds-arjun, then meera-weds-arjun-14022027, then …-2, …-3.
 * A couple's own website and invitation may share one; nobody else's page may.
 */
async function freeSlug(want: Extract<CoupleSlug, { slug: string }>, site: { id: string; kind: Kind; ownerId: string }): Promise<string> {
  for (const candidate of slugCandidates(want)) {
    const taken = await db
      .select({ id: schema.sites.id, kind: schema.sites.kind, ownerId: schema.sites.ownerId })
      .from(schema.sites)
      .where(eq(schema.sites.slug, candidate));
    if (!taken.some((r) => r.id !== site.id && (r.kind === site.kind || r.ownerId !== site.ownerId))) return candidate;
  }
  throw new Error("No free address");
}

/** Take the site offline again (content is kept). */
export async function unpublishSite(id: string): Promise<SaveResult> {
  const me = await requireVerifiedUser();
  const site = await findEditableSite(me, id);
  if (!site) return { ok: false, error: "This site no longer exists or isn't yours." };
  await db.update(schema.sites).set({ status: "draft", updatedAt: new Date() }).where(eq(schema.sites.id, id));
  await logEvent({ actor: me, action: "site.unpublished", summary: `Took ${publicPath(site.kind, site.slug)} offline`, target: { type: "site", id: site.id } });
  revalidatePath(publicPath(site.kind, site.slug));
  revalidatePath("/studio");
  return { ok: true, savedAt: new Date().toISOString() };
}

// ---------- helpers ----------
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function weddingDate(content: unknown): string | null {
  const d = isObj(content) && typeof content.date === "string" ? content.date.slice(0, 10) : "";
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

function isUniqueViolation(e: unknown): boolean {
  if (!isObj(e)) return false;
  return e.code === "23505" || isUniqueViolation(e.cause);
}
