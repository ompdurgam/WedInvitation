import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generatePassword, hashPassword, passwordProblem, verifyPassword } from "./password";
import { safeNext } from "./redirect";

describe("passwords", () => {
  it("hashes with a random salt and verifies", async () => {
    const a = await hashPassword("Lotus-8427-saffron");
    const b = await hashPassword("Lotus-8427-saffron");
    assert.notEqual(a, b, "salted");
    assert.match(a, /^scrypt\$16384\$8\$1\$/);
    assert.equal(await verifyPassword("Lotus-8427-saffron", a), true);
    assert.equal(await verifyPassword("lotus-8427-saffron", a), false);
    assert.equal(await verifyPassword("", a), false);
  });

  it("fails closed on malformed stored hashes", async () => {
    for (const bad of ["", "plain", "bcrypt$x$y", "scrypt$999999999$8$1$AAAA$AAAA", "scrypt$abc$x$y$AAAA$AAAA"]) {
      assert.equal(await verifyPassword("anything", bad), false, bad);
    }
  });

  it("generated passwords are readable and pass the rules", () => {
    for (let i = 0; i < 50; i++) {
      const p = generatePassword();
      assert.match(p, /^[A-Z][a-z]+-[2-9]{4}-[a-z]+$/);
      assert.equal(passwordProblem(p), null);
    }
  });

  it("rejects weak or oversized passwords", () => {
    assert.ok(passwordProblem("short1"));
    assert.ok(passwordProblem("onlyletters"));
    assert.ok(passwordProblem("12345678"));
    assert.ok(passwordProblem("a1".repeat(100)));
    assert.equal(passwordProblem("goodpass99"), null);
  });
});

describe("safeNext (open-redirect guard)", () => {
  it("allows paths on this site", () => {
    assert.equal(safeNext("/studio"), "/studio");
    assert.equal(safeNext("/studio/website/abc?x=1"), "/studio/website/abc?x=1");
  });

  it("blocks every way out of the site", () => {
    for (const bad of [
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "\\\\evil.com",
      "/\t/evil.com",
      "/\n/evil.com",
      "javascript:alert(1)",
      "",
      null,
      42,
      "/" + "a".repeat(600),
    ]) {
      assert.equal(safeNext(bad), null, String(bad));
    }
  });
});
