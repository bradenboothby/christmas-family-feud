import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialGameState } from "@/lib/game/reducer";
import type { GameState } from "@/lib/game/types";
import {
  publishShow,
  resetStoreForTests,
  runBuzzerCommand,
  snapshot,
  subscribe,
  type Snapshot,
  type Viewer,
} from "./store";
import type { ShowState } from "./types";

function showIn(phase: GameState["phase"], roundIndex = 0): ShowState {
  const round = { index: roundIndex, stage: "faceoff" } as GameState["round"];
  return {
    game: { ...initialGameState, phase, round },
    soundEnabled: true,
    showPlayerOne: false,
    timer: null,
    showJoinCodes: false,
    continueWithoutMissing: false,
  };
}

function connect(viewer: Viewer) {
  const received: Snapshot[] = [];
  const disconnect = subscribe((s) => received.push(s), viewer);
  return { received, disconnect };
}

function connectEveryone() {
  return {
    host: connect({ role: "host" }),
    tv: connect({ role: "tv" }),
    elves: connect({ role: "buzzer", team: "a" }),
    reindeer: connect({ role: "buzzer", team: "b" }),
  };
}

const grandma = { team: "a", deviceId: "p1" } as const;
const rudy = { team: "b", deviceId: "p2" } as const;

describe("show store", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetStoreForTests();
  });
  afterEach(() => vi.useRealTimers());

  it("lets the first family to buzz win", () => {
    connectEveryone();
    publishShow(showIn("round"));
    runBuzzerCommand({ action: "open" }, 1_000);
    runBuzzerCommand({ action: "buzz", ...rudy }, 1_300);
    const state = runBuzzerCommand({ action: "buzz", ...grandma }, 1_350);
    expect(state.buzzes.map((b) => [b.team, b.afterMs])).toEqual([
      ["b", 300],
      ["a", 350],
    ]);
  });

  it("only opens buzzers for a face-off, and closes them for the next round", () => {
    connectEveryone();
    publishShow(showIn("setup"));
    expect(runBuzzerCommand({ action: "open" }, 0).status).toBe("closed");

    publishShow(showIn("round", 0));
    expect(runBuzzerCommand({ action: "open" }, 0).status).toBe("open");
    publishShow(showIn("round", 1));
    expect(snapshot().buzzer.status).toBe("closed");
  });

  it("keeps the buzz on screen while that family plays, but won't reopen until the next face-off", () => {
    connectEveryone();
    publishShow(showIn("round"));
    runBuzzerCommand({ action: "open" }, 0);
    runBuzzerCommand({ action: "buzz", ...grandma }, 200);
    const playing = showIn("round");
    publishShow({
      ...playing,
      game: { ...playing.game, round: { ...playing.game.round!, stage: "play" } },
    });
    expect(snapshot().buzzer.status).toBe("locked");
    expect(runBuzzerCommand({ action: "open" }, 0).status).toBe("locked");
  });

  it("pauses when a screen drops for longer than the grace period", () => {
    const { elves } = connectEveryone();
    publishShow(showIn("round"));
    runBuzzerCommand({ action: "open" }, 0);

    elves.disconnect();
    expect(snapshot().pause.paused).toBe(false); // still within the grace period
    vi.advanceTimersByTime(3_000);

    expect(snapshot().pause).toEqual({ paused: true, missing: ["a"] });
    expect(snapshot().buzzer.status).toBe("closed"); // an open session is cancelled
    expect(runBuzzerCommand({ action: "open" }, 0).status).toBe("closed");
    expect(runBuzzerCommand({ action: "buzz", ...rudy }, 0).buzzes).toEqual([]);
  });

  it("doesn't pause when a phone reconnects quickly", () => {
    const { elves } = connectEveryone();
    publishShow(showIn("round"));
    elves.disconnect();
    vi.advanceTimersByTime(1_000);
    connect({ role: "buzzer", team: "a" });
    vi.advanceTimersByTime(3_000);
    expect(snapshot().pause.paused).toBe(false);
  });

  it("keeps playing without a missing screen when the host says so", () => {
    connect({ role: "host" });
    connect({ role: "tv" });
    publishShow({ ...showIn("round"), continueWithoutMissing: true });
    expect(snapshot().pause).toEqual({ paused: false, missing: ["a", "b"] });
    expect(runBuzzerCommand({ action: "open" }, 0).status).toBe("open");
  });

  it("tells every screen about connection changes", () => {
    const { tv } = connectEveryone();
    const before = tv.received.length;
    connect({ role: "buzzer", team: "b" });
    expect(tv.received.length).toBe(before + 1);
    expect(tv.received.at(-1)!.connections.buzzers.b).toBe(2);
  });

  it("doesn't re-broadcast an unchanged heartbeat", () => {
    const { tv } = connectEveryone();
    publishShow(showIn("round"));
    const count = tv.received.length;
    publishShow(showIn("round"));
    expect(tv.received.length).toBe(count);
  });
});
