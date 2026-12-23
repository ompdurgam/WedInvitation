"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { defaultInviteData, type InviteData } from "@/features/digital-invite";
import { defaultSiteData, MAX_CUSTOM_PAGES, MAX_DAILY_PICS, type SiteData } from "@/features/website-builder";
import { requireAdmin, requireVerifiedUser } from "@/lib/auth/dal";
import { findEditableSite } from "./lib/access";
import { baseOf, coupleSlug, publicPath, slugify } from "./lib/slug";

/** Whole site per save, photos included. Matches experimental.serverActions.bodySizeLimit (8 MB). */
const MAX_CONTENT_BYTES = 7.5 * 1024 * 1024;

type Kind = "website" | "digital_invite";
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
  await insertSite(kind, { id: me.id, name: me.name, username: me.username });
}

/** Admin: create a website or invitation owned by a customer, then open it in the editor. */
export async function createSiteFor(userId: string, kind: Kind) {
  await requireAdmin();
  const [owner] = await db
    .select({ id: schema.users.id, name: schema.users.name, username: schema.users.username })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!owner) return;
  revalidatePath(`/admin/customers/${userId}`);
  await insertSite(kind, owner);
}

async function insertSite(kind: Kind, me: { id: string; name: string | null; username: string }) {
  const names = partners(me.name);
  let content: SiteData | InviteData;
  if (kind === "website") {
    const d = defaultSiteData();
    content = names ? { ...d, p1: names[0], p2: names[1] } : d;
  } else {
    const d = defaultInviteData();
    content = names ? { ...d, one: names[0], two: names[1] } : d;
  }
  const base = slugify(names ? `${names[0]}-${names[1]}` : me.name || me.username) || "wedding";
  const slug = `${base.slice(0, 50)}-${randomSuffix()}`;

  const [site] = await db
    .insert(schema.sites)
    .values({ kind, slug, content, ownerId: me.id, weddingDate: weddingDate(content) })
    .returning({ id: schema.sites.id });
  revalidatePath("/studio");
  redirect(editorPath(kind, site.id));
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

/** Autosave from the editors. */
export async function saveSite(id: string, content: unknown): Promise<SaveResult> {
  const me = await requireVerifiedUser();
  const site = await findEditableSite(me, id);
  if (!site) return { ok: false, error: "This site no longer exists or isn't yours." };

  const json = JSON.stringify(content ?? null);
  if (json.length > MAX_CONTENT_BYTES) {
    return { ok: false, error: "Too many large photos to save. Remove a few photos and try again." };
  }
  const valid = site.kind === "website" ? isSiteData(content) : isInviteData(content);
  if (!valid) return { ok: false, error: "Couldn't read the changes. Reload the page and try again." };

  const now = new Date();
  await db
    .update(schema.sites)
    .set({ content: content as SiteData | InviteData, weddingDate: weddingDate(content), updatedAt: now })
    .where(eq(schema.sites.id, id));
  if (site.status === "published") revalidatePath(publicPath(site.kind, site.slug));
  return { ok: true, savedAt: now.toISOString() };
}

export type PublishState = { ok?: boolean; error?: string; slug?: string; url?: string } | undefined;

/**
 * Publish at the couple's address, e.g. /website/meerawedsarjun14022027 or /invitation/meerawedsarjun14022027.
 * A live site keeps its address; it only moves when the names or date changed and this is called again.
 */
export async function publishSite(id: string, _prev: PublishState, _form: FormData): Promise<PublishState> {
  const me = await requireVerifiedUser();
  const site = await findEditableSite(me, id);
  if (!site) return { error: "This site no longer exists or isn't yours." };

  const c = site.content as Partial<SiteData & InviteData>;
  const want = site.kind === "website" ? coupleSlug(c.p1 ?? "", c.p2 ?? "", c.date ?? "") : coupleSlug(c.one ?? "", c.two ?? "", c.date ?? "");
  if (want.error !== undefined) return { error: want.error };

  const keep = site.status === "published" && baseOf(site.slug) === want.slug;
  const slug = keep ? site.slug : await freeSlug(want.slug, site);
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
  return { ok: true, slug, url: publicPath(site.kind, slug) };
}

/**
 * First free address for this site: base, base-2, base-3…
 * A couple's own website and invitation may share one; nobody else's page may.
 */
async function freeSlug(base: string, site: { id: string; kind: Kind; ownerId: string }): Promise<string> {
  for (let n = 1; n < 1000; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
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
  revalidatePath(publicPath(site.kind, site.slug));
  revalidatePath("/studio");
  return { ok: true, savedAt: new Date().toISOString() };
}

// ---------- helpers ----------
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function isSiteData(v: unknown): v is SiteData {
  return isObj(v) && typeof v.theme === "string" && typeof v.p1 === "string" && typeof v.p2 === "string" && Array.isArray(v.events) && validPages(v.customPages) && validPics(v.picOfDay);
}

/** Pic of the day: optional, at most 7 photos with captions. */
function validPics(v: unknown): boolean {
  if (v === undefined) return true;
  return Array.isArray(v) && v.length <= MAX_DAILY_PICS && v.every((p) => isObj(p) && typeof p.photo === "string" && typeof p.caption === "string");
}

/** The couple's own pages: optional, at most 6, and every field the right type (the site renderer trusts them). */
function validPages(v: unknown): boolean {
  if (v === undefined) return true;
  if (!Array.isArray(v) || v.length > MAX_CUSTOM_PAGES) return false;
  const text = ["id", "title", "subtitle", "text", "linkLabel", "linkUrl"];
  return v.every((p) => isObj(p) && text.every((k) => typeof p[k] === "string") && Array.isArray(p.photos) && p.photos.every((x) => typeof x === "string"));
}

function isInviteData(v: unknown): v is InviteData {
  return isObj(v) && typeof v.design === "string" && typeof v.one === "string" && typeof v.two === "string" && Array.isArray(v.places);
}

function weddingDate(content: unknown): string | null {
  const d = isObj(content) && typeof content.date === "string" ? content.date.slice(0, 10) : "";
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

function isUniqueViolation(e: unknown): boolean {
  if (!isObj(e)) return false;
  return e.code === "23505" || isUniqueViolation(e.cause);
}
