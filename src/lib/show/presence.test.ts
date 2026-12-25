import { describe, expect, it } from "vitest";
import { initialGameState } from "@/lib/game/reducer";
import type { GameState } from "@/lib/game/types";
import {
  componentLabel,
  describeMissing,
  missingComponents,
  pauseStateOf,
  type Connections,
} from "./presence";

const everyone: Connections = { host: 1, tv: 1, buzzers: { a: 2, b: 1 } };
const noTeamB: Connections = { ...everyone, buzzers: { a: 1, b: 0 } };
const noHost: Connections = { ...everyone, host: 0 };
const inRound = { ...initialGameState, phase: "round" } as GameState;

describe("presence", () => {
  it("lists the screens that aren't connected", () => {
    expect(missingComponents(everyone)).toEqual([]);
    expect(missingComponents({ host: 0, tv: 0, buzzers: { a: 0, b: 3 } })).toEqual([
      "host",
      "tv",
      "a",
    ]);
  });

  it("pauses during play when a screen is missing", () => {
    expect(pauseStateOf(inRound, everyone, false)).toEqual({ paused: false, missing: [] });
    expect(pauseStateOf(inRound, noTeamB, false)).toEqual({ paused: true, missing: ["b"] });
    const lightning = { ...inRound, phase: "lightning" } as GameState;
    expect(pauseStateOf(lightning, noTeamB, false).paused).toBe(true);
  });

  it("doesn't pause before or after the game", () => {
    expect(pauseStateOf(initialGameState, noTeamB, false).paused).toBe(false);
    expect(pauseStateOf({ ...inRound, phase: "gameOver" }, noTeamB, false).paused).toBe(false);
    expect(pauseStateOf(null, noTeamB, false).paused).toBe(false);
  });

  it("can carry on without a missing screen, but never without the host", () => {
    expect(pauseStateOf(inRound, noTeamB, true).paused).toBe(false);
    expect(pauseStateOf(inRound, noHost, true).paused).toBe(true);
  });

  it("names screens using the family names", () => {
    const game = {
      ...inRound,
      teams: { a: { name: "The Elves", score: 0 }, b: { name: "The Reindeer", score: 0 } },
    };
    expect(componentLabel("b", game.teams)).toBe("The Reindeer buzzer");
    expect(componentLabel("a", null)).toBe("Team 1 buzzer");
    expect(describeMissing(["tv", "a", "b"], game.teams)).toBe(
      "TV screen, The Elves buzzer and The Reindeer buzzer",
    );
  });
});
