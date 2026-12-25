import { describe, expect, it } from "vitest";
import { gameReducer } from "./reducer";
import { recordPick, startFaceoff } from "./faceoff";
import { initialGameState } from "./reducer";
import type { GameAction, GameState, Survey } from "./types";

const survey: Survey = {
  id: "s",
  question: "Q?",
  answers: [40, 30, 20, 10].map((points, i) => ({ text: `a${i}`, points })),
};

function round(...actions: GameAction[]): GameState {
  return [
    {
      type: "START_GAME",
      settings: { teamNames: { a: "Elves", b: "Reindeer" }, roundCount: 3, lightningRound: false },
      surveys: [survey, survey, survey],
      lightningSurveys: [],
    } as GameAction,
    ...actions,
  ].reduce(gameReducer, initialGameState);
}

const buzz = (team: "a" | "b"): GameAction => ({ type: "FACEOFF_BUZZ", team });
const reveal = (answerIndex: number): GameAction => ({ type: "REVEAL_ANSWER", answerIndex });
const STRIKE: GameAction = { type: "STRIKE" };

describe("face-off rules", () => {
  it("lets the #1 answer win outright", () => {
    expect(recordPick(startFaceoff("a"), 0)).toMatchObject({ winner: "a" });
  });

  it("passes to the other family, and the higher-ranked answer wins", () => {
    const afterFirst = recordPick(startFaceoff("a"), 2)!;
    expect(afterFirst).toMatchObject({ turn: "b", winner: null });
    expect(recordPick(afterFirst, 1)).toMatchObject({ winner: "b" });
    expect(recordPick(afterFirst, 3)).toMatchObject({ winner: "a" });
    expect(recordPick(afterFirst, null)).toMatchObject({ winner: "a" });
  });

  it("gives it to the second family when the first misses", () => {
    const afterMiss = recordPick(startFaceoff("a"), null)!;
    expect(recordPick(afterMiss, 3)).toMatchObject({ winner: "b" });
  });

  it("starts over when both families miss", () => {
    expect(recordPick(recordPick(startFaceoff("a"), null)!, null)).toBeNull();
  });
});

describe("face-off in the game", () => {
  it("is started by a buzz and decided by reveals and strikes", () => {
    const state = round(buzz("b"), STRIKE, reveal(2));
    expect(state.round!.faceoff).toMatchObject({
      first: "b",
      winner: "a",
      picks: { b: null, a: 2 },
    });
    expect(state.round!.stage).toBe("faceoff"); // the winner still chooses play or pass
    expect(state.round!.bank).toBe(20);
  });

  it("lets the winner pass to the other family", () => {
    const state = round(buzz("a"), reveal(0), { type: "SET_CONTROL", team: "b" });
    expect(state.round).toMatchObject({ stage: "play", controllingTeam: "b" });
  });

  it("ignores a new buzz once someone has answered, but accepts a re-buzz before that", () => {
    expect(round(buzz("a"), buzz("b")).round!.faceoff!.first).toBe("b");
    expect(round(buzz("a"), reveal(3), buzz("b")).round!.faceoff!.first).toBe("a");
  });

  it("clears the face-off after a double miss so the buzzers can go again", () => {
    expect(round(buzz("a"), STRIKE, STRIKE).round!.faceoff).toBeNull();
  });

  it("still works without buzzers", () => {
    const state = round(reveal(1), { type: "SET_CONTROL", team: "a" });
    expect(state.round).toMatchObject({ stage: "play", controllingTeam: "a", bank: 30 });
  });
});
