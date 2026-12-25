import { describe, expect, it } from "vitest";
import { BOARD_TOTAL, LIGHTNING_QUESTION_COUNT, MAX_ROUNDS } from "@/lib/game/rules";
import { LIGHTNING_SURVEYS, ROUND_SURVEYS } from "./surveys";

const ALL_SURVEYS = [...ROUND_SURVEYS, ...LIGHTNING_SURVEYS];
const MAX_ANSWERS = 8; // the board has 8 slots and shortcuts 1–8
const MIN_LIGHTNING_ANSWERS = 4;

describe("survey data", () => {
  it("has enough questions for the longest game", () => {
    expect(ROUND_SURVEYS.length).toBeGreaterThanOrEqual(MAX_ROUNDS);
    expect(LIGHTNING_SURVEYS.length).toBeGreaterThanOrEqual(LIGHTNING_QUESTION_COUNT);
  });

  it("gives lightning questions at least 4 answers, so both players can score", () => {
    for (const survey of LIGHTNING_SURVEYS) {
      expect(survey.answers.length, survey.id).toBeGreaterThanOrEqual(MIN_LIGHTNING_ANSWERS);
    }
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
