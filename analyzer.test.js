import test from "node:test";
import assert from "node:assert/strict";
import { analyzeSong } from "../src/services/analyzer.js";

test("does not invent a rating when lyrics are absent", () => {
  const result = analyzeSong({ song: "Example", artist: "Artist" });
  assert.equal(result.result.officialAgeRating.status, "not_verified");
  assert.equal(result.result.screeningStatus, "not_assessed");
});

test("screens only the text supplied by the caller", () => {
  const result = analyzeSong({
    song: "Example",
    artist: "Artist",
    lyrics: "The word damn appears here."
  });
  assert.equal(result.result.contentScreen.status, "screened_user_supplied_text");
  assert.equal(result.result.contentScreen.findings[0].category, "strong_language");
});

test("keeps video rating separate", () => {
  const result = analyzeSong({
    song: "Example",
    artist: "Artist",
    includeVideoCheck: false
  });
  assert.equal(result.result.musicVideoRating.status, "not_requested");
});
