import { describe, expect, it } from "vitest";
import { findMatchingAnswer, normalize } from "./matching";

const ANSWERS = [
  { text: "Candy Canes", points: 40 },
  { text: "Star / Angel", points: 30 },
  { text: "Lights", points: 20 },
  { text: "Elf", points: 10 },
  { text: "Lose Weight", points: 5 },
];

describe("normalize", () => {
  it("lowercases, strips punctuation and stems words", () => {
    expect(normalize("  Candy-Canes!! ")).toBe(normalize("candy cane"));
    expect(normalize("Losing Weight")).toBe(normalize("lose weight"));
  });
});

describe("findMatchingAnswer", () => {
  it.each([
    ["candy cane", 0],
    ["CANDY", 0],
    ["angel", 1],
    ["a star", 1],
    ["christmas lights", 2],
    ["elf", 3],
    ["losing weight", 4],
  ])("matches %s", (response, expected) => {
    expect(findMatchingAnswer(response, ANSWERS)).toBe(expected);
  });

  it("prefers an exact match over an earlier partial match", () => {
    const answers = [
      { text: "Not Good", points: 52 },
      { text: "Good", points: 38 },
    ];
    expect(findMatchingAnswer("good", answers)).toBe(1);
    expect(findMatchingAnswer("not good", answers)).toBe(0);
  });

  it.each(["", "  ", "snowman", "el"])("returns null for %j", (response) => {
    expect(findMatchingAnswer(response, ANSWERS)).toBeNull();
  });
});
