import { expect, test } from "vitest";
import type { Draft } from "../draft";
import { checkBanned, spaceOut } from "./banned";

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

// Says if this text is refused when this phrase is banned
function isRefused(text: string, phrase: string): boolean {
  return checkBanned(makeDraft(text, "fine"), { word_limit: 50, banned: [phrase] }).length > 0;
}

test("puts one space around every word and symbol", () => {
  expect(spaceOut("Wait,  it's\nFREE!")).toBe(" wait , it's free ! ");
});

test("accepts a script with no banned phrase", () => {
  const draft = makeDraft("You need expensive gear.", "Your phone is enough.");
  expect(checkBanned(draft, { word_limit: 50, banned: ["game changer"] })).toEqual([]);
});

test("says which part uses which phrase", () => {
  const draft = makeDraft("You need gear.", "This is a game changer.");
  expect(checkBanned(draft, { word_limit: 50, banned: ["game changer"] })).toEqual([
    {
      part: "Truth",
      message: 'This part uses the banned phrase "game changer". Remove it or say it another way.',
    },
  ]);
});

test("reports every banned phrase in every part", () => {
  const draft = makeDraft("Smash that button, guys.", "Hey guys.");
  const issues = checkBanned(draft, { word_limit: 50, banned: ["guys", "smash"] });
  expect(issues.map((issue) => issue.part)).toEqual(["Myth", "Myth", "Truth"]);
});

test("ignores capital letters", () => {
  expect(isRefused("This is a GAME Changer", "game changer")).toBe(true);
  expect(isRefused("this is a game changer", "Game Changer")).toBe(true);
});

test("ignores extra spaces and new lines", () => {
  expect(isRefused("game  \n changer", "game changer")).toBe(true);
});

test("does not match inside a longer word", () => {
  expect(isRefused("Pick a category", "cat")).toBe(false);
  expect(isRefused("Look at my cat!", "cat")).toBe(true);
});

test("keeps a word with an apostrophe in one piece", () => {
  expect(isRefused("You can't lose", "can")).toBe(false);
  expect(isRefused("My cat's bed", "cat")).toBe(false);
  expect(isRefused("My cat's bed", "cat's")).toBe(true);
});

test("keeps a word with a hyphen in one piece", () => {
  expect(isRefused("A well-known trick", "well")).toBe(false);
  expect(isRefused("A well-known trick", "well-known")).toBe(true);
  expect(isRefused("Wait -- what", "--")).toBe(true);
});

test("keeps a whole number in one piece", () => {
  expect(isRefused("I made 10,000 videos", "10")).toBe(false);
  expect(isRefused("It costs 3.5 lakh", "5")).toBe(false);
  expect(isRefused("Post at 10:30", "10")).toBe(false);
  expect(isRefused("I work 24/7", "7")).toBe(false);
  expect(isRefused("I made 10,000 videos", "10,000")).toBe(true);
  expect(isRefused("Here are 10, maybe 20.", "10")).toBe(true);
  expect(isRefused("Here are 10, maybe 20.", "20")).toBe(true);
});

test("finds a word with no space after the dot", () => {
  expect(isRefused("The end.Start again", "end")).toBe(true);
});

test("finds a phrase inside single quotes", () => {
  expect(isRefused("A 'game changer' camera", "game changer")).toBe(true);
});

test("treats curly and straight quotes as the same", () => {
  expect(isRefused("Don’t skip this", "don't skip")).toBe(true);
  expect(isRefused("The ‘secret’ trick", "'secret' trick")).toBe(true);
  expect(isRefused("The “secret” trick", '"secret" trick')).toBe(true);
  expect(isRefused('The "secret" trick', "“secret” trick")).toBe(true);
});

test("finds a banned symbol, even with no spaces around it", () => {
  expect(isRefused("gear—now", "—")).toBe(true);
});

test("works in Hindi", () => {
  expect(isRefused("यह कमाल है।", "कमाल")).toBe(true);
  expect(isRefused("किताब पढ़ो", "क")).toBe(false);
});

test("matches a letter saved in two different ways", () => {
  // "é" as one character, and as "e" plus a mark
  expect(isRefused("A caf\u00e9", "cafe\u0301")).toBe(true);
  // "ढ़" as one character, and as "ढ" plus a dot
  expect(isRefused("\u095d", "\u0922\u093c")).toBe(true);
});

test("a phrase with only spaces bans nothing", () => {
  expect(isRefused("", " ")).toBe(false);
});
