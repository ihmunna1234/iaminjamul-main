import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createSlug } from "../src/storage.js";

describe("createSlug", () => {
  it("lowercases and turns spaces into dashes", () => {
    assert.equal(
      createSlug("Tech & AI Daily Digest — Morning, 7 December 2026"),
      "tech-ai-daily-digest-morning-7-december-2026"
    );
  });

  it("strips punctuation and collapses dashes", () => {
    assert.equal(createSlug("Hello!!  World---Test"), "hello-world-test");
  });

  it("caps the slug at 80 characters", () => {
    const slug = createSlug("a".repeat(100));
    assert.equal(slug.length, 80);
  });

  it("handles an empty title", () => {
    assert.equal(createSlug(""), "");
  });
});
