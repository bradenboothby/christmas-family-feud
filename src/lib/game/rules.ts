import type { LightningState, RoundState, Survey, Team, TeamId } from "./types";

export const MAX_STRIKES = 3;
export const LIGHTNING_QUESTION_COUNT = 5;
export const LIGHTNING_TARGET = 200;
export const LIGHTNING_SECONDS: readonly [number, number] = [20, 25];
export const MIN_ROUNDS = 3;
export const MAX_ROUNDS = 10;

/** The final round is worth triple, the one before it double (for games of 4+ rounds). */
export function multiplierFor(roundIndex: number, roundCount: number): number {
  const remaining = roundCount - roundIndex;
  if (roundCount >= 3 && remaining === 1) return 3;
  if (roundCount >= 4 && remaining === 2) return 2;
  return 1;
}

export function otherTeam(team: TeamId): TeamId {
  return team === "a" ? "b" : "a";
}

export function isBoardCleared(round: RoundState): boolean {
  return round.revealed.every(Boolean);
}

/** Returns the team with the higher score, or null on a tie. */
export function leadingTeam(teams: Record<TeamId, Team>): TeamId | null {
  if (teams.a.score === teams.b.score) return null;
  return teams.a.score > teams.b.score ? "a" : "b";
}

export function lightningTotal(lightning: LightningState): number {
  return lightning.entries
    .flat()
    .reduce((sum, entry) => sum + (entry?.revealed ? entry.points : 0), 0);
}

export function lightningWon(lightning: LightningState): boolean {
  return lightningTotal(lightning) >= LIGHTNING_TARGET;
}

export const BOARD_TOTAL = 100;

/**
 * Scales a survey's points so they sum to exactly 100 while keeping their ratios.
 * Uses largest-remainder rounding: floor every share, then hand the leftover points
 * to the answers that lost the most to rounding (earlier answers win ties, so the
 * board stays sorted).
 */
export function scaleToHundred(survey: Survey): Survey {
  const rawTotal = survey.answers.reduce((sum, answer) => sum + answer.points, 0);
  if (rawTotal <= 0) return survey;

  const exact = survey.answers.map((answer) => (answer.points / rawTotal) * BOARD_TOTAL);
  const points = exact.map(Math.floor);
  const leftover = BOARD_TOTAL - points.reduce((sum, p) => sum + p, 0);

  exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
    .slice(0, leftover)
    .forEach(({ index }) => points[index]++);

  return {
    ...survey,
    answers: survey.answers.map((answer, i) => ({ ...answer, points: points[i] })),
  };
}
