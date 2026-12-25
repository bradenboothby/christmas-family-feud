import { describe, expect, it } from "vitest";
import { BOARD_TOTAL, LIGHTNING_QUESTION_COUNT, MAX_ROUNDS } from "@/lib/game/rules";
import { DEMO_LIGHTNING_SURVEYS, DEMO_ROUND_SURVEYS } from "./demoSurveys";
import { LIGHTNING_SURVEYS, ROUND_SURVEYS } from "./surveys";

const ALL_SURVEYS = [
  ...ROUND_SURVEYS,
  ...LIGHTNING_SURVEYS,
  ...DEMO_ROUND_SURVEYS,
  ...DEMO_LIGHTNING_SURVEYS,
];
const SETS = [
  ["real", ROUND_SURVEYS, LIGHTNING_SURVEYS],
  ["demo", DEMO_ROUND_SURVEYS, DEMO_LIGHTNING_SURVEYS],
] as const;
const MAX_ANSWERS = 8; // the board has 8 slots and shortcuts 1–8
const MIN_LIGHTNING_ANSWERS = 4;

describe("survey data", () => {
  it.each(SETS)("has enough %s questions for the longest game", (_, rounds, lightning) => {
    expect(rounds.length).toBeGreaterThanOrEqual(MAX_ROUNDS);
    expect(lightning.length).toBeGreaterThanOrEqual(LIGHTNING_QUESTION_COUNT);
  });

  it.each(SETS)("gives %s lightning questions at least 4 answers", (_, __, lightning) => {
    for (const survey of lightning) {
      expect(survey.answers.length, survey.id).toBeGreaterThanOrEqual(MIN_LIGHTNING_ANSWERS);
    }
  });

  it("keeps demo questions separate from the real ones", () => {
    const real = new Set([...ROUND_SURVEYS, ...LIGHTNING_SURVEYS].map((s) => s.question));
    const demo = [...DEMO_ROUND_SURVEYS, ...DEMO_LIGHTNING_SURVEYS];
    expect(demo.some((s) => real.has(s.question))).toBe(false);
  });

  it("uses unique ids", () => {
    const ids = ALL_SURVEYS.map((survey) => survey.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(ALL_SURVEYS.map((survey) => [survey.id, survey] as const))("%s is valid", (_, survey) => {
    const points = survey.answers.map((answer) => answer.points);
    const texts = survey.answers.map((answer) => answer.text);

    expect(survey.source).toBeTruthy();
    expect(survey.answers.length).toBeGreaterThanOrEqual(2);
    expect(survey.answers.length).toBeLessThanOrEqual(MAX_ANSWERS);
    expect(new Set(texts).size).toBe(texts.length);
    expect(points).toEqual([...points].sort((a, b) => b - a));
    expect(points.every((p) => p > 0)).toBe(true);
    expect(points.reduce((sum, p) => sum + p, 0)).toBe(BOARD_TOTAL);
  });
});
