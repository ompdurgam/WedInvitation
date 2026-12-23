import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultInviteData } from "@/features/digital-invite/lib/invite";
import { defaultSiteData } from "@/features/website-builder/lib/defaults";
import { inviteDetails, longDate, websiteDetails } from "./details";

describe("publish check details", () => {
  it("writes dates in full without shifting the day", () => {
    assert.equal(longDate("2027-02-14"), "Sunday, 14 February 2027");
    assert.equal(longDate("2026-12-24T18:30"), "Thursday, 24 December 2026");
    assert.equal(longDate(""), "");
    assert.equal(longDate("14-02-2027"), "");
  });

  it("leaves missing details empty so the dialog can flag them", () => {
    const d = { ...defaultSiteData(), p2: " ", city: "", venueName: "", venueAddress: "" };
    const byLabel = Object.fromEntries(websiteDetails(d).map((x) => [x.label, x.value]));
    assert.equal(byLabel.Couple, "");
    assert.equal(byLabel.City, "");
    assert.equal(byLabel.Venue, "");
  });

  it("lists each invitation venue with its time of day", () => {
    const d = { ...defaultInviteData(), one: "Meera", two: "Arjun", date: "2027-02-14T18:30" };
    const list = inviteDetails(d);
    assert.equal(list[0].value, "Meera & Arjun");
    assert.equal(list[1].value, "Sunday, 14 February 2027, 6:30 pm");
    assert.ok(list.length >= 3);
  });
});
