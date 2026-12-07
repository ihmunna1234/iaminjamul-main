import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDigestTitle,
  digestSlotFor,
  hasDigestForSlot,
  filterAlreadyCovered,
} from "../src/digest.js";
import type { TrendingTopic } from "../src/trends.js";

const DATE = new Date("2026-12-07T09:00:00Z");

function topic(title: string): TrendingTopic {
  return { title, description: "d", source: "Evergreen", category: "Technology" };
}

describe("buildDigestTitle", () => {
  it("names the slot and the date", () => {
    assert.equal(
      buildDigestTitle(DATE, "Morning"),
      "Tech & AI Daily Digest — Morning, 7 December 2026"
    );
    assert.equal(
      buildDigestTitle(new Date("2026-12-07T20:00:00Z"), "Evening"),
      "Tech & AI Daily Digest — Evening, 7 December 2026"
    );
  });
});

describe("digestSlotFor", () => {
  it("maps UTC hour to Morning / Afternoon / Evening", () => {
    assert.equal(digestSlotFor(new Date("2026-12-07T08:00:00Z")), "Morning");
    assert.equal(digestSlotFor(new Date("2026-12-07T11:59:00Z")), "Morning");
    assert.equal(digestSlotFor(new Date("2026-12-07T14:00:00Z")), "Afternoon");
    assert.equal(digestSlotFor(new Date("2026-12-07T17:59:00Z")), "Afternoon");
    assert.equal(digestSlotFor(new Date("2026-12-07T20:00:00Z")), "Evening");
    assert.equal(digestSlotFor(new Date("2026-12-07T23:30:00Z")), "Evening");
  });
});

describe("hasDigestForSlot", () => {
  it("is true when this slot's digest already exists", () => {
    const titles = [
      "Tech & AI Daily Digest — Morning, 7 December 2026",
      "Some other post",
    ];
    assert.equal(hasDigestForSlot(titles, DATE, "Morning"), true);
    assert.equal(hasDigestForSlot(titles, DATE, "Afternoon"), false);
    assert.equal(
      hasDigestForSlot(titles, new Date("2026-12-08T09:00:00Z"), "Morning"),
      false
    );
  });
});

describe("filterAlreadyCovered", () => {
  it("drops topics already covered today, keeps fresh ones", () => {
    const topics = [
      topic("AI agents write production code"),
      topic("Freelance rates rise in 2026"),
      topic("React 20 ships"),
    ];
    const covered = ["AI agents write production code now"];
    const fresh = filterAlreadyCovered(topics, covered);
    assert.deepEqual(
      fresh.map((t) => t.title),
      ["Freelance rates rise in 2026", "React 20 ships"]
    );
  });

  it("keeps everything when nothing was covered", () => {
    const topics = [topic("A"), topic("B")];
    assert.equal(filterAlreadyCovered(topics, []).length, 2);
  });
});
