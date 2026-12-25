import { describe, expect, it } from "vitest";
import { historyReducer, initialHistory } from "./history";
import { gameReducer, initialGameState } from "./reducer";
import { LIGHTNING_TARGET, lightningTotal, multiplierFor, scaleToHundred } from "./rules";
import type { GameAction, GameState, LightningPlayer, Survey, TeamId } from "./types";

const survey = (id: string, points: number[]): Survey => ({
  id,
  question: `Question ${id}?`,
  answers: points.map((p, i) => ({ text: `${id}-${i}`, points: p })),
});

const SURVEYS = [survey("r1", [40, 30, 20]), survey("r2", [50, 25]), survey("r3", [60, 30])];
const LIGHTNING = [survey("l1", [100, 50]), survey("l2", [80, 20])];

const run = (state: GameState, ...actions: GameAction[]): GameState =>
  actions.reduce(gameReducer, state);

/** Starts a 3-round game with the lightning round on, then applies `actions`. */
const play = (...actions: GameAction[]): GameState =>
  run(
    initialGameState,
    {
      type: "START_GAME",
      settings: { teamNames: { a: "Elves", b: "Reindeer" }, roundCount: 3, lightningRound: true },
      surveys: SURVEYS,
      lightningSurveys: LIGHTNING,
    },
    ...actions,
  );

const reveal = (answerIndex: number): GameAction => ({ type: "REVEAL_ANSWER", answerIndex });
const control = (team: TeamId): GameAction => ({ type: "SET_CONTROL", team });
const STRIKE: GameAction = { type: "STRIKE" };
const NEXT: GameAction = { type: "NEXT_ROUND" };
/** Controlling team "a" strikes out and the steal fails. */
const STRIKE_OUT: GameAction[] = [control("a"), STRIKE, STRIKE, STRIKE, STRIKE];

describe("multiplierFor", () => {
  it("doubles the penultimate and triples the final round", () => {
    expect([0, 1, 2, 3].map((i) => multiplierFor(i, 4))).toEqual([1, 1, 2, 3]);
    expect([0, 1, 2].map((i) => multiplierFor(i, 3))).toEqual([1, 1, 3]);
  });
});

describe("main rounds", () => {
  it("starts in a face-off with an empty bank", () => {
    const state = play();
    expect(state.phase).toBe("round");
    expect(state.round).toMatchObject({ index: 0, stage: "faceoff", bank: 0, strikes: 0 });
  });

  it("banks face-off answers and awards the bank when the board is cleared", () => {
    const state = play(reveal(0), control("a"), reveal(1), reveal(2));
    expect(state.round).toMatchObject({ stage: "complete", winner: "a", bank: 90 });
    expect(state.teams.a.score).toBe(90);
    expect(state.teams.b.score).toBe(0);
  });

  it("ignores repeat reveals", () => {
    const once = play(reveal(0));
    expect(gameReducer(once, reveal(0))).toBe(once);
  });

  it("does not count face-off misses as strikes", () => {
    const state = play(STRIKE);
    expect(state.round).toMatchObject({ strikes: 0, stage: "faceoff" });
    expect(state.round?.strikeFlash).toEqual({ id: 1, count: 1 });
  });

  it("moves to a steal after three strikes", () => {
    const state = play(control("a"), reveal(0), STRIKE, STRIKE, STRIKE);
    expect(state.round).toMatchObject({ stage: "steal", strikes: 3, bank: 40 });
  });

  it("gives the whole bank to the stealing team on a correct steal", () => {
    const state = play(control("a"), reveal(0), STRIKE, STRIKE, STRIKE, reveal(2));
    expect(state.round).toMatchObject({ stage: "complete", winner: "b", bank: 60 });
    expect(state.teams.b.score).toBe(60);
  });

  it("returns the bank to the controlling team on a failed steal", () => {
    const state = play(control("a"), reveal(0), STRIKE, STRIKE, STRIKE, STRIKE);
    expect(state.round).toMatchObject({ stage: "complete", winner: "a" });
    expect(state.teams.a.score).toBe(40);
  });

  it("does not score answers revealed after the round is decided", () => {
    const decided = play(...STRIKE_OUT);
    const state = gameReducer(decided, reveal(0));
    expect(state.round?.revealed[0]).toBe(true);
    expect(state.teams.a.score).toBe(0);
  });

  it("applies the round multiplier", () => {
    const state = play(...STRIKE_OUT, NEXT, ...STRIKE_OUT, NEXT, control("b"), reveal(0));
    expect(state.round).toMatchObject({ index: 2, multiplier: 3, bank: 180 });
  });

  it("only advances once the round is complete", () => {
    const state = play(reveal(0));
    expect(gameReducer(state, NEXT)).toBe(state);
  });

  it("never lets a manual adjustment push a score below zero", () => {
    const state = play({ type: "ADJUST_SCORE", team: "a", delta: -10 });
    expect(state.teams.a.score).toBe(0);
  });
});

describe("lightning round", () => {
  function finishMainRounds(): GameState {
    const winRound = (count: number): GameAction[] => [
      control("a"),
      ...Array.from({ length: count }, (_, i) => reveal(i)),
      NEXT,
    ];
    return play(...winRound(3), ...winRound(2), ...winRound(2));
  }

  it("is played by the leading team after the last round", () => {
    const state = finishMainRounds();
    expect(state.phase).toBe("lightning");
    expect(state.lightning?.team).toBe("a");
    expect(state.lightning?.entries[0]).toEqual([null, null]);
  });

  it("only counts revealed entries toward the target", () => {
    const record = (
      player: LightningPlayer,
      questionIndex: number,
      answerIndex: number,
    ): GameAction => ({
      type: "LIGHTNING_RECORD",
      player,
      questionIndex,
      response: "anything",
      answerIndex,
    });
    const revealEntry = (player: LightningPlayer, questionIndex: number): GameAction => ({
      type: "LIGHTNING_REVEAL",
      player,
      questionIndex,
    });

    let state = run(finishMainRounds(), record(0, 0, 0), record(0, 1, 0));
    expect(lightningTotal(state.lightning!)).toBe(0);

    state = run(state, revealEntry(0, 0), revealEntry(0, 1));
    expect(lightningTotal(state.lightning!)).toBe(180);

    state = run(state, { type: "LIGHTNING_NEXT_PLAYER" }, record(1, 0, 1), revealEntry(1, 0));
    expect(lightningTotal(state.lightning!)).toBe(230);
    expect(lightningTotal(state.lightning!)).toBeGreaterThanOrEqual(LIGHTNING_TARGET);
  });

  describe("fixing a match", () => {
    const record = (player: LightningPlayer, answerIndex: number | null): GameAction => ({
      type: "LIGHTNING_RECORD",
      player,
      questionIndex: 0,
      response: "close enough",
      answerIndex,
    });
    const setMatch = (player: LightningPlayer, answerIndex: number | null): GameAction => ({
      type: "LIGHTNING_SET_MATCH",
      player,
      questionIndex: 0,
      answerIndex,
    });
    const entry = (state: GameState, player: LightningPlayer) =>
      state.lightning!.entries[player][0];

    it("re-scores a recorded response, even after it has been revealed", () => {
      let state = run(finishMainRounds(), record(0, null), {
        type: "LIGHTNING_REVEAL",
        player: 0,
        questionIndex: 0,
      });
      expect(lightningTotal(state.lightning!)).toBe(0);

      state = run(state, setMatch(0, 1));
      expect(entry(state, 0)).toEqual({
        response: "close enough",
        answerIndex: 1,
        points: 50,
        revealed: true,
      });
      expect(lightningTotal(state.lightning!)).toBe(50);
    });

    it("can change a match back to no match", () => {
      const state = run(finishMainRounds(), record(0, 0), setMatch(0, null));
      expect(entry(state, 0)).toMatchObject({ answerIndex: null, points: 0 });
    });

    it("won't let the two players share an answer", () => {
      let state = run(finishMainRounds(), record(0, 0), { type: "LIGHTNING_NEXT_PLAYER" });

      const duplicate = run(state, record(1, 0));
      expect(entry(duplicate, 1)).toBeNull();

      state = run(state, record(1, 1));
      expect(run(state, setMatch(1, 0))).toBe(state);
      expect(run(state, setMatch(0, 1))).toBe(state);
    });

    it("ignores fixes for questions that haven't been answered", () => {
      const state = finishMainRounds();
      expect(run(state, setMatch(0, 0))).toBe(state);
    });
  });

  it("ignores entries recorded for the inactive player", () => {
    const state = finishMainRounds();
    const next = gameReducer(state, {
      type: "LIGHTNING_RECORD",
      player: 1,
      questionIndex: 0,
      response: "x",
      answerIndex: 0,
    });
    expect(next).toBe(state);
  });

  it("skips straight to game over when the lightning round is disabled", () => {
    const started = play();
    const noLightning = { ...started, settings: { ...started.settings, lightningRound: false } };
    const state = run(noLightning, ...STRIKE_OUT, NEXT, ...STRIKE_OUT, NEXT, ...STRIKE_OUT, NEXT);
    expect(state.phase).toBe("gameOver");
  });
});

describe("history", () => {
  it("undoes the last change", () => {
    const started = historyReducer(initialHistory, {
      type: "START_GAME",
      settings: initialGameState.settings,
      surveys: SURVEYS,
      lightningSurveys: LIGHTNING,
    });
    const revealed = historyReducer(started, reveal(0));
    const undone = historyReducer(revealed, { type: "UNDO" });
    expect(undone.present).toBe(started.present);
  });

  it("does not record no-op actions", () => {
    const history = historyReducer(initialHistory, STRIKE);
    expect(history).toBe(initialHistory);
  });
});

describe("scaleToHundred", () => {
  const scaled = (points: number[]) =>
    scaleToHundred(survey("s", points)).answers.map((answer) => answer.points);

  it("scales a partial board up to exactly 100", () => {
    expect(scaled([15, 12, 12, 12, 11])).toEqual([24, 20, 19, 19, 18]);
  });

  it("keeps the ratio of a two-answer board", () => {
    expect(scaled([62, 13])).toEqual([83, 17]);
  });

  it("leaves a board that already totals 100 alone", () => {
    expect(scaled([50, 30, 20])).toEqual([50, 30, 20]);
  });
});
