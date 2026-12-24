import assert from "node:assert/strict";
import { test } from "node:test";
import { cell, toCsv } from "./csv";
import { ago, day, delta, device, rupees, rupeesShort } from "./format";
import { hrefWith, pageNo, pick, str } from "./params";

test("csv cells are quoted and formulas defused", () => {
  assert.equal(cell("plain"), "plain");
  assert.equal(cell('say "hi", ok'), '"say ""hi"", ok"');
  assert.equal(cell("=HYPERLINK(\"x\")"), `"'=HYPERLINK(""x"")"`);
  assert.equal(cell("+91 98123"), "'+91 98123");
  assert.equal(cell("@sum"), "'@sum");
  assert.equal(cell(-599), "-599"); // real negative numbers stay numbers
  assert.equal(cell(null), "");
  assert.equal(cell(new Date("2027-02-14T00:00:00Z")), "2027-02-14T00:00:00.000Z");
  const csv = toCsv([{ a: 1, b: "x\ny" }], [{ key: "a", label: "A" }, { key: "b", label: "B" }]);
  assert.equal(csv, '﻿A,B\r\n1,"x\ny"\r\n');
});

test("money and change", () => {
  assert.equal(rupees(59900), "₹599");
  assert.equal(rupees(12345600), "₹1,23,456");
  assert.equal(rupeesShort(95000), "₹950");
  assert.equal(rupeesShort(1240000), "₹12.4K");
  assert.equal(rupeesShort(32000000), "₹3.2L");
  assert.equal(delta(150, 100), 50);
  assert.equal(delta(0, 0), 0);
  assert.equal(delta(5, 0), null);
});

test("dates and devices", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  assert.equal(ago(new Date(now - 30_000), now), "just now");
  assert.equal(ago(new Date(now - 5 * 60_000), now), "5 min ago");
  assert.equal(ago(new Date(now - 3 * 86_400_000), now), "3 days ago");
  assert.equal(ago(null, now), "Never");
  assert.equal(day("2027-02-14"), "14 Feb 2027");
  assert.equal(day("nope"), "—");
  assert.equal(device("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"), "Chrome on Android");
  assert.equal(device("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"), "Safari on iPhone");
});

test("url filters only accept known values", () => {
  const sp = { q: "  ananya  ", status: "hacked", page: "3", sort: ["name", "new"] };
  assert.equal(str(sp, "q"), "ananya");
  assert.equal(pick(sp, "status", ["", "active"] as const, ""), "");
  assert.equal(pick(sp, "sort", ["new", "name"] as const, "new"), "name");
  assert.equal(pageNo(sp), 3);
  assert.equal(pageNo({ page: "-2" }), 1);
  assert.equal(pageNo({ page: "abc" }), 1);
  assert.equal(hrefWith("/admin/sites", { q: "a b", kind: "", page: 2 }, { page: 3 }), "/admin/sites?q=a+b&page=3");
  assert.equal(hrefWith("/admin/sites", { q: "", page: 2 }, { page: 1 }), "/admin/sites");
});

test("date ranges in Indian time", async () => {
  const { resolveRange, labelBuckets, istDay } = await import("./range");
  const now = new Date("2026-12-24T10:00:00Z"); // 3:30 pm in India
  const d30 = resolveRange({}, now);
  assert.equal(d30.key, "30");
  assert.equal(d30.bucket, "day");
  assert.equal(d30.end.getTime(), now.getTime());
  assert.equal(d30.prevEnd.getTime(), d30.start.getTime());
  assert.equal(resolveRange({ range: "90" }, now).bucket, "week");

  const month = resolveRange({ range: "month" }, now);
  assert.equal(month.start.toISOString(), "2026-11-30T18:30:00.000Z"); // 1 Dec, midnight in India
  assert.equal(month.prevStart.toISOString(), "2026-10-31T18:30:00.000Z");
  assert.equal(resolveRange({ range: "year" }, now).bucket, "month");

  const custom = resolveRange({ range: "custom", from: "2026-12-20", to: "2026-12-01" }, now);
  assert.equal(custom.from, "2026-12-01"); // swapped
  assert.equal(custom.to, "2026-12-20");
  assert.equal(custom.end.getTime() - custom.start.getTime(), 20 * 86_400_000);
  assert.equal(custom.label, "1 Dec – 20 Dec 2026");
  assert.equal(resolveRange({ range: "custom", from: "2027-02-30", to: "x" }, now).key, "30"); // broken falls back
  assert.equal(resolveRange({ range: "custom", from: "2026-12-01", to: "2027-05-01" }, now).to, "2026-12-24"); // no future

  assert.equal(istDay(new Date("2026-12-24T19:00:00Z")), "2026-12-25");
  const pts = labelBuckets([{ key: "2025-12-01", value: 1 }, { key: "2026-01-01", value: 2 }], "month", now);
  assert.equal(pts[0].label, "Dec ’25");
  assert.equal(pts[1].tip, "January 2026");
});

test("whatsapp reminders", async () => {
  const { waNumber, reminderFor, reminderText, remindLabel, waLink } = await import("./remind");
  assert.equal(waNumber("+91 98123 45678"), "919812345678");
  assert.equal(waNumber("9812345678"), "919812345678");
  assert.equal(waNumber("09812345678"), "919812345678");
  assert.equal(waNumber("12345"), null);
  assert.equal(waNumber(null), null);
  const now = new Date("2026-12-24T10:00:00Z");
  assert.equal(reminderFor({ status: "draft", expiresAt: null }, now), "publish");
  assert.equal(reminderFor({ status: "published", expiresAt: new Date("2027-01-05T00:00:00Z") }, now), "renew");
  assert.equal(reminderFor({ status: "published", expiresAt: new Date("2026-12-01T00:00:00Z") }, now), "expired");
  assert.equal(remindLabel("live", new Date("2027-06-01T00:00:00Z"), now), null);
  assert.equal(remindLabel("live", new Date("2027-01-05T00:00:00Z"), now), "Remind");
  const text = reminderText("renew", { name: "Ananya Rao", username: "ananya", product: "wedding website", url: "x.in/w/ananya", studioUrl: "x.in/studio", brand: "WedInvitation", until: new Date("2027-01-05T00:00:00Z") });
  assert.match(text, /^Hi Ananya, this is WedInvitation\. Your wedding website \(x\.in\/w\/ananya\) goes offline on 5 January 2027\./);
  assert.equal(waLink("919812345678", "a b&c"), "https://wa.me/919812345678?text=a%20b%26c");
});

test("visit counting helpers", async () => {
  const { isBot, istDay, pixelHtml, pixelPath, GIF } = await import("../../visits/lib/pure");
  assert.equal(isBot("WhatsApp/2.23.20.0 A"), true);
  assert.equal(isBot("facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)"), true);
  assert.equal(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
  assert.equal(isBot("curl/8.4.0"), true);
  assert.equal(isBot(""), true);
  assert.equal(isBot("Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"), false);
  assert.equal(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"), false);
  assert.equal(istDay(new Date("2026-12-24T18:29:00Z")), "2026-12-24");
  assert.equal(istDay(new Date("2026-12-24T18:31:00Z")), "2026-12-25");
  assert.equal(pixelPath("website", "ananyawedskabir23042027"), "/api/visit?k=w&s=ananyawedskabir23042027");
  assert.match(pixelHtml("digital_invite", "x"), /^<img src="\/api\/visit\?k=i&s=x" alt=""/);
  assert.equal(GIF.length, 42);
  assert.equal(String.fromCharCode(...GIF.slice(0, 6)), "GIF89a");
});
