import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultInviteData } from "@/features/digital-invite/lib/invite";
import { defaultSiteData } from "@/features/website-builder/lib/defaults";
import { firstRoleOf, roleAt } from "@/features/website-builder/lib/roles";
import { date, dateTime, digits, httpUrl, image, sanitizeInviteData, sanitizeSiteData, text, time } from "./sanitize";

describe("primitives", () => {
  it("text keeps strings, drops other types and control characters, and cuts to length", () => {
    assert.equal(text("Ananya"), "Ananya");
    assert.equal(text(42), "");
    assert.equal(text({ toString: () => "x" }), "");
    assert.equal(text(null), "");
    assert.equal(text("a\u0000b\u0007c\nd\te"), "abc\nd\te");
    assert.equal(text("x".repeat(1000), 10).length, 10);
  });

  it("dates and times must be real and well formed", () => {
    assert.equal(date("2027-02-14"), "2027-02-14");
    assert.equal(date("2027-13-45"), "");
    assert.equal(date("14/02/2027"), "");
    assert.equal(date("2027-02-14<script>"), "");
    assert.equal(time("16:30"), "16:30");
    assert.equal(time("25:00"), "");
    assert.equal(dateTime("2027-02-14T16:30"), "2027-02-14T16:30");
    assert.equal(dateTime("2027-02-14 16:30"), "");
  });

  it("digits keeps at most 15 digits", () => {
    assert.equal(digits("+91 98765-43210"), "919876543210");
    assert.equal(digits("1".repeat(40)), "1".repeat(15));
    assert.equal(digits(919876543210), "");
  });

  it("links allow only http(s) without credentials", () => {
    assert.equal(httpUrl("https://photos.google.com/album"), "https://photos.google.com/album");
    assert.equal(httpUrl("www.example.com"), "https://www.example.com/");
    for (const bad of [
      "javascript:alert(1)",
      "JaVaScRiPt:alert(1)",
      " javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "//evil.com",
      "https://user:pass@evil.com",
      "ftp://example.com",
      "",
    ]) {
      assert.equal(httpUrl(bad), "", bad);
    }
  });

  it("images allow raster uploads, site paths and https only", () => {
    const png = "data:image/png;base64,iVBORw0KGgo=";
    assert.equal(image(png), png);
    assert.equal(image("/invites/photos/rings.webp"), "/invites/photos/rings.webp");
    assert.equal(image("https://cdn.example.com/a.jpg"), "https://cdn.example.com/a.jpg");
    assert.equal(image("https://cdn.example.com/a.jpg", false), "", "remote images off for invitations");
    for (const bad of [
      "data:image/svg+xml;base64,PHN2Zz4=", // SVG can carry script
      "data:text/html;base64,PHNjcmlwdD4=",
      "data:image/png;base64,abc\"onerror=alert(1)",
      "javascript:alert(1)",
      "//evil.com/x.png",
      "/../../etc/passwd",
      "/a\"><script>",
      "http://insecure.example.com/a.jpg",
    ]) {
      assert.equal(image(bad), "", bad);
    }
  });
});

describe("sanitizeSiteData", () => {
  it("keeps a valid site unchanged in shape", () => {
    const d = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
    const clean = sanitizeSiteData(d);
    assert.ok(clean);
    assert.equal(clean.p1, d.p1);
    assert.equal(clean.events.length, d.events.length);
    assert.deepEqual(clean.gallery, d.gallery);
    assert.equal(clean.picOfDay?.length, d.picOfDay?.length);
  });

  it("rejects things that are not a site", () => {
    for (const bad of [null, undefined, 42, "site", [], { p1: 1, p2: "x" }]) assert.equal(sanitizeSiteData(bad), null);
  });

  it("survives every field having the wrong type", () => {
    const junk = { p1: "A", p2: "B", theme: "__proto__", events: "nope", milestones: [1, null, "x"], partner1: 7, hidden: [1, "rsvp", "<x>"], palette: ["red;}body{display:none", "#fff"] };
    const clean = sanitizeSiteData(junk);
    assert.ok(clean);
    assert.equal(clean.theme, "royal");
    assert.deepEqual(clean.events, []);
    assert.deepEqual(clean.milestones, []);
    assert.equal(clean.partner1.name, "");
    assert.deepEqual(clean.hidden, ["rsvp"]);
    assert.deepEqual(clean.palette, ["#fff"]);
  });

  it("moves an older single story photo into the photo list, and caps it", () => {
    const rings = "/invites/photos/rings.webp";
    const clean = sanitizeSiteData({
      p1: "A", p2: "B",
      milestones: [
        { id: "old", title: "Met", photo: rings },
        { id: "new", title: "Proposal", photos: [rings, "javascript:alert(1)", rings, rings, rings, rings] },
      ],
    });
    assert.ok(clean);
    assert.deepEqual(clean.milestones[0].photos, [rings]);
    assert.equal("photo" in clean.milestones[0], false);
    // capped at 4 entries, and the unsafe link among them is dropped
    assert.deepEqual(clean.milestones[1].photos, [rings, rings, rings]);
  });

  it("drops unsafe links and caps list sizes", () => {
    const clean = sanitizeSiteData({
      p1: "A",
      p2: "B",
      registry: "javascript:alert(1)",
      form: "data:text/html,x",
      preweddingVideo: "javascript:alert(1)",
      gallery: Array.from({ length: 500 }, () => "/invites/photos/rings.webp"),
      customPages: Array.from({ length: 20 }, (_, i) => ({ id: `p${i}`, title: "T", linkUrl: "javascript:alert(1)", photos: [] })),
      picOfDay: Array.from({ length: 30 }, () => ({ photo: "/invites/photos/rings.webp", caption: "c" })),
    });
    assert.ok(clean);
    assert.equal(clean.registry, "");
    assert.equal(clean.form, "");
    assert.equal(clean.preweddingVideo, "");
    assert.equal(clean.gallery.length, 18);
    assert.equal(clean.customPages?.length, 6);
    assert.equal(clean.customPages?.[0].linkUrl, "");
    assert.equal(clean.picOfDay?.length, 7);
  });

  it("never lets an id carry markup", () => {
    const clean = sanitizeSiteData({ p1: "A", p2: "B", customPages: [{ id: '"><script>alert(1)</script>', title: "T" }] });
    assert.match(clean!.customPages![0].id, /^[\w-]+$/);
  });

  it("drops unknown fields", () => {
    const clean = sanitizeSiteData({ p1: "A", p2: "B", isAdmin: true, __proto__: { polluted: 1 } }) as Record<string, unknown>;
    assert.equal("isAdmin" in clean, false);
    assert.equal(({} as Record<string, unknown>).polluted, undefined);
  });
});

describe("sanitizeInviteData", () => {
  it("keeps a valid invitation", () => {
    const d = defaultInviteData();
    const clean = sanitizeInviteData(d);
    assert.ok(clean);
    assert.equal(clean.one, d.one);
    assert.equal(clean.places.length, d.places.length);
    assert.equal(clean.albumUrl, d.albumUrl);
  });

  it("falls back to a real design and colour", () => {
    const clean = sanitizeInviteData({ ...defaultInviteData(), design: "nope", color: "<x>" });
    assert.ok(clean);
    assert.notEqual(clean.design, "nope");
    assert.notEqual(clean.color, "<x>");
  });

  it("blocks script links, remote and SVG images, and bad icons", () => {
    const clean = sanitizeInviteData({
      ...defaultInviteData(),
      albumUrl: "javascript:alert(document.cookie)",
      cover: "https://evil.com/huge.jpg",
      memories: [{ id: "m", src: "data:image/svg+xml;base64,PHN2Zz4=", caption: "x" }],
      itinerary: [{ id: "i", time: "1", label: "l", icon: "<img src=x onerror=alert(1)>" }],
      whatsapp: "+91 98765 43210<script>",
    });
    assert.ok(clean);
    assert.equal(clean.albumUrl, "");
    assert.equal(clean.cover, "");
    assert.equal(clean.memories[0].src, "");
    assert.equal(clean.itinerary[0].icon, "ceremony");
    assert.equal(clean.whatsapp, "919876543210");
  });
});

describe("bride and groom order", () => {
  it("keeps a valid order and defaults older or junk values to the bride first", () => {
    const site = defaultSiteData(new Date("2026-01-01T00:00:00Z"));
    assert.equal(sanitizeSiteData({ ...site, firstRole: "groom" })?.firstRole, "groom");
    assert.equal(sanitizeSiteData({ ...site, firstRole: undefined })?.firstRole, "bride");
    assert.equal(sanitizeSiteData({ ...site, firstRole: "<x>" })?.firstRole, "bride");
    assert.equal(sanitizeInviteData({ ...defaultInviteData(), firstRole: "groom" })?.firstRole, "groom");
    assert.equal(sanitizeInviteData({ ...defaultInviteData(), firstRole: 5 })?.firstRole, "bride");
  });

  it("labels each slot by role", () => {
    assert.equal(firstRoleOf({}), "bride");
    assert.equal(firstRoleOf({ firstRole: "groom" }), "groom");
    assert.equal(roleAt("bride", 2), "groom");
    assert.equal(roleAt("groom", 2), "bride");
    assert.equal(roleAt("groom", 1), "groom");
  });
});
