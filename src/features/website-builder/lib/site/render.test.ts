import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeSiteData } from "@/features/studio/lib/sanitize";
import { defaultSiteData } from "../defaults";
import type { SiteData } from "../types";
import { renderSiteHtml } from "./render";

const XSS = `"><script>alert(1)</script><img src=x onerror=alert(2)>`;

/** A site where every text field is an injection attempt. */
function hostileSite(): SiteData {
  const d = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
  return {
    ...d,
    p1: XSS,
    p2: "</script><script>alert(3)</script>",
    city: XSS,
    welcome: XSS,
    blessing: XSS,
    story: XSS,
    venueName: XSS,
    venueAddress: XSS,
    travel: XSS,
    dressCode: XSS,
    thanks: XSS,
    upi: `a@b"><script>alert(4)</script>`,
    partner1: { ...d.partner1, name: XSS, bio: XSS, parents: XSS },
    events: d.events.map((e) => ({ ...e, name: XSS, venue: XSS, dress: XSS })),
    milestones: d.milestones.map((m) => ({ ...m, title: XSS, text: XSS, when: XSS })),
    family: d.family.map((f) => ({ ...f, name: XSS, relation: XSS })),
    wishes: [{ id: "w", name: XSS, text: XSS }],
    picOfDay: [{ photo: "/invites/photos/rings.webp", caption: XSS }],
    customPages: [{ id: "p1", title: XSS, subtitle: XSS, text: XSS, photos: [], linkLabel: XSS, linkUrl: "https://example.com/?q=<x>" }],
  };
}

/** Every <script> in the page must be one the renderer put there itself. */
function scripts(html: string) {
  return [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
}

describe("renderSiteHtml", () => {
  it("escapes every couple-written field", () => {
    const html = renderSiteHtml(sanitizeSiteData(hostileSite())!);
    assert.deepEqual(scripts(html), ['<script type="application/json" id="site-data">', "<script>"]);
    // drop the renderer's own script, then every quoted attribute value (escaped text can't leave its quotes)
    const markup = html.replace(/<script>[\s\S]*?<\/script>/g, "").replace(/"[^"]*"/g, "\"\"");
    assert.equal(/<[^>]*\son[a-z]+\s*=/i.test(markup), false, "no event-handler attributes in markup");
    assert.equal(html.includes("<img src=x"), false);
  });

  it("keeps </script> out of the embedded JSON", () => {
    const html = renderSiteHtml(sanitizeSiteData(hostileSite())!);
    const json = html.slice(html.indexOf('id="site-data">'), html.indexOf("</script>", html.indexOf('id="site-data">')));
    assert.equal(json.includes("<"), false);
  });

  it("never emits javascript: links even if one reaches the renderer unsanitized", () => {
    const d = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
    const html = renderSiteHtml({
      ...d,
      registry: "javascript:alert(1)",
      form: "javascript:alert(1)",
      wa: "",
      customPages: [{ id: "p", title: "Page", subtitle: "", text: "t", photos: ["javascript:alert(1)"], linkLabel: "Go", linkUrl: "javascript:alert(1)" }],
    });
    assert.equal(/javascript:/i.test(html), false);
  });

  it("renders a site with every optional list empty", () => {
    const d = sanitizeSiteData({ p1: "A", p2: "B" })!;
    const html = renderSiteHtml(d);
    assert.match(html, /^<!DOCTYPE html>/);
  });

  it("shows Pic of the day only with photos and a date", () => {
    const d = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
    assert.match(renderSiteHtml(d), /id="picofday"/);
    assert.doesNotMatch(renderSiteHtml({ ...d, picOfDay: [] }), /id="picofday"/);
    assert.doesNotMatch(renderSiteHtml({ ...d, date: "" }), /id="picofday"/);
  });

  it("shows the gallery as a stack or a grid, as the couple chose", () => {
    const d = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
    const gallery = (html: string) => html.slice(html.indexOf('id="gallery"'), html.indexOf("</section>", html.indexOf('id="gallery"')));
    assert.match(gallery(renderSiteHtml({ ...d, galleryStyle: "stack" })), /class="stack rv" data-gallery data-stack/);
    const grid = gallery(renderSiteHtml({ ...d, galleryStyle: "grid" }));
    assert.match(grid, /class="grid rv" data-gallery/);
    assert.doesNotMatch(grid, /stack-card/);
    // older sites without the setting get the stack
    assert.equal(sanitizeSiteData({ p1: "A", p2: "B" })!.galleryStyle, "stack");
  });
});
