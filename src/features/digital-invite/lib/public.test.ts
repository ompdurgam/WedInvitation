import assert from "node:assert/strict";
import { test } from "node:test";
import { defaultInviteData } from "./invite";
import { publicInviteData } from "./public";

const full = () => ({
  ...defaultInviteData(),
  upi: "couple@okbank",
  holder: "Ananya Sharma",
  account: "123456789012",
  whatsapp: "919812345678",
  albumUrl: "https://photos.example.com/x",
});

test("hidden gift section: bank and UPI details are removed", () => {
  const out = publicInviteData({ ...full(), hidden: ["gift"] });
  assert.equal(out.upi, "");
  assert.equal(out.holder, "");
  assert.equal(out.account, "");
  assert.equal(out.giftText, "");
  assert.equal(out.whatsapp, "919812345678"); // RSVP still on
});

test("hidden RSVP and album: WhatsApp number and album link are removed", () => {
  const out = publicInviteData({ ...full(), hidden: ["rsvp", "album"] });
  assert.equal(out.whatsapp, "");
  assert.equal(out.albumUrl, "");
  assert.equal(out.upi, "couple@okbank"); // gift still on
});

test("nothing hidden: content is unchanged", () => {
  const data = { ...full(), hidden: [] };
  assert.deepEqual(publicInviteData(data), data);
});

test("the saved content itself is not modified", () => {
  const data = { ...full(), hidden: ["gift" as const] };
  publicInviteData(data);
  assert.equal(data.account, "123456789012");
});
