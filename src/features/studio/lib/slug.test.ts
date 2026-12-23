import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { baseOf, COUPLE_SLUG, coupleSlug, publicPath, slugify } from "./slug";

describe("couple addresses", () => {
  it("builds partner1 weds partner2 + DDMMYYYY", () => {
    assert.deepEqual(coupleSlug("Meera Kapoor", "Arjun", "2027-02-14"), { slug: "meerawedsarjun14022027" });
    assert.deepEqual(coupleSlug("Zoë", "José", "2027-02-14T16:30"), { slug: "zoewedsjose14022027" });
  });

  it("explains what's missing", () => {
    assert.ok(coupleSlug("", "Arjun", "2027-02-14").error);
    assert.ok(coupleSlug("मीरा", "Arjun", "2027-02-14").error, "needs English letters");
    assert.ok(coupleSlug("Meera", "Arjun", "").error);
  });

  it("strips anything that could break out of a URL path", () => {
    const r = coupleSlug("../../etc", "a/b?c#d", "2027-02-14");
    assert.equal(r.slug, "etcwedsabcd14022027");
    assert.match(r.slug!, COUPLE_SLUG);
  });

  it("the public route pattern rejects everything else", () => {
    for (const bad of ["", "admin", "meerawedsarjun", "MeeraWedsArjun14022027", "meerawedsarjun14022027/../x", "meerawedsarjun14022027-1234", "a".repeat(60)]) {
      assert.equal(COUPLE_SLUG.test(bad), false, bad);
    }
    assert.equal(COUPLE_SLUG.test("meerawedsarjun14022027-2"), true);
  });

  it("helpers", () => {
    assert.equal(baseOf("meerawedsarjun14022027-2"), "meerawedsarjun14022027");
    assert.equal(publicPath("website", "x"), "/website/x");
    assert.equal(publicPath("digital_invite", "x"), "/invitation/x");
    assert.equal(slugify("Ananya & Kabir!!"), "ananya-kabir");
  });
});
