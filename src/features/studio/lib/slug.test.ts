import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { COUPLE_SLUG, coupleSlug, publicPath, slugCandidates, slugFits, slugify } from "./slug";

const take = (n: number, it: Iterable<string>) => {
  const out: string[] = [];
  for (const s of it) { out.push(s); if (out.length === n) break; }
  return out;
};

describe("couple addresses", () => {
  it("builds partner1-weds-partner2, with the dated and old forms alongside", () => {
    assert.deepEqual(coupleSlug("Meera Kapoor", "Arjun", "2027-02-14"), {
      slug: "meera-weds-arjun",
      dated: "meera-weds-arjun-14022027",
      legacy: "meerawedsarjun14022027",
    });
    assert.equal(coupleSlug("Zoë", "José", "2027-02-14T16:30").slug, "zoe-weds-jose");
  });

  it("works without a date (only the names make the address)", () => {
    assert.deepEqual(coupleSlug("Meera", "Arjun", ""), { slug: "meera-weds-arjun" });
  });

  it("explains what's missing", () => {
    assert.ok(coupleSlug("", "Arjun", "2027-02-14").error);
    assert.ok(coupleSlug("मीरा", "Arjun", "2027-02-14").error, "needs English letters");
  });

  it("tries the names first, then the wedding date, then numbers", () => {
    const c = coupleSlug("Meera", "Arjun", "2027-02-14");
    assert.deepEqual(take(4, slugCandidates(c as { slug: string })), [
      "meera-weds-arjun",
      "meera-weds-arjun-14022027",
      "meera-weds-arjun-14022027-2",
      "meera-weds-arjun-14022027-3",
    ]);
    assert.deepEqual(take(2, slugCandidates({ slug: "meera-weds-arjun" })), ["meera-weds-arjun", "meera-weds-arjun-2"]);
  });

  it("strips anything that could break out of a URL path", () => {
    const r = coupleSlug("../../etc", "a/b?c#d", "2027-02-14");
    assert.equal(r.slug, "etc-weds-abcd");
    assert.ok(COUPLE_SLUG.test(r.slug!));
    assert.ok(COUPLE_SLUG.test(r.dated!));
  });

  it("the public route pattern accepts both formats and rejects everything else", () => {
    for (const ok of ["meera-weds-arjun", "meera-weds-arjun-14022027", "meera-weds-arjun-14022027-2", "meerawedsarjun14022027", "meerawedsarjun14022027-2"]) {
      assert.equal(COUPLE_SLUG.test(ok), true, ok);
    }
    for (const bad of ["", "admin", "meerawedsarjun", "Meera-Weds-Arjun", "meera-weds-arjun/../x", "meera-weds-arjun-1234", "meera-weds-", "a".repeat(60)]) {
      assert.equal(COUPLE_SLUG.test(bad), false, bad);
    }
  });

  it("a live page keeps its address while the names fit", () => {
    const c = coupleSlug("Meera", "Arjun", "2027-02-14") as { slug: string; dated: string; legacy: string };
    for (const addr of ["meera-weds-arjun", "meera-weds-arjun-14022027", "meera-weds-arjun-14022027-2", "meerawedsarjun14022027", "meerawedsarjun14022027-3"]) {
      assert.equal(slugFits(addr, c), true, addr);
    }
    // names changed, or the date in the address is no longer the wedding date
    for (const addr of ["riya-weds-arjun", "meera-weds-arjun-01012027", "meerawedsarjun01012027"]) {
      assert.equal(slugFits(addr, c), false, addr);
    }
  });

  it("helpers", () => {
    assert.equal(publicPath("website", "x"), "/website/x");
    assert.equal(publicPath("digital_invite", "x"), "/invitation/x");
    assert.equal(slugify("Ananya & Kabir!!"), "ananya-kabir");
  });
});
