import { expect, test } from "vitest";
import type { Draft, FormatPart } from "../draft";
import { checkLength, countWords } from "./length";

// Myth can have 3 words. Truth has no limit of its own
const parts: FormatPart[] = [
  { part: "Myth", job: "Say the wrong belief", max_words: 3 },
  { part: "Truth", job: "Say what is true" },
];

// Makes a first draft with these two texts
function makeDraft(myth: string, truth: string): Draft {
  return {
    based_on_version: null,
    scenes: [
      { id: null, part: "Myth", body: myth },
      { id: null, part: "Truth", body: truth },
    ],
  };
}

test("counts words", () => {
  expect(countWords("You need expensive gear.")).toBe(4);
});

test("ignores extra spaces and new lines", () => {
  expect(countWords("  You   need\nexpensive gear.  ")).toBe(4);
});

test("counts 0 words in an empty text", () => {
  expect(countWords("")).toBe(0);
});

test("accepts a script that is exactly at both limits", () => {
  const draft = makeDraft("one two three", "one two");
  expect(checkLength(draft, parts, { word_limit: 5, banned: [] })).toEqual([]);
});

test("finds a part that is over its own limit", () => {
  const draft = makeDraft("one two three four", "one");
  expect(checkLength(draft, parts, { word_limit: 50, banned: [] })).toEqual([
    { part: "Myth", message: "This part has 4 words, but its limit is 3. Cut at least 1." },
  ]);
});

test("finds a script that is over the whole limit", () => {
  const draft = makeDraft("one", "one two three four five");
  expect(checkLength(draft, parts, { word_limit: 5, banned: [] })).toEqual([
    { part: null, message: "The script has 6 words, but its limit is 5. Cut at least 1." },
  ]);
});

test("reports both problems together", () => {
  const draft = makeDraft("one two three four", "one two");
  const issues = checkLength(draft, parts, { word_limit: 5, banned: [] });
  expect(issues.map((issue) => issue.part)).toEqual(["Myth", null]);
});
