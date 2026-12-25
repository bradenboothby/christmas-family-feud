import { describe, expect, it } from "vitest";
import type { BuzzerMessage, TeamView } from "@/lib/show/messages";
import type { BuzzerState } from "./buzzer";
import { phoneMode } from "./phoneMode";

const view: TeamView = {
  phase: "round",
  teams: { a: { name: "The Elves", score: 10 }, b: { name: "The Reindeer", score: 40 } },
  controllingTeam: null,
  stage: "faceoff",
};

function message(buzzer: Partial<BuzzerState>, overrides: Partial<BuzzerMessage> = {}) {
  return {
    kind: "buzzer",
    view,
    buzzer: { status: "closed", session: 3, buzzes: [], ...buzzer },
    pause: { paused: false, missing: [] },
    serverTime: 0,
    ...overrides,
  } satisfies BuzzerMessage;
}

const base = { team: "a", deviceId: "me", connected: true, pressedSession: null } as const;
const elfBuzz = { team: "a", deviceId: "me", afterMs: 400 } as const;
const reindeerBuzz = { team: "b", deviceId: "them", afterMs: 350 } as const;

describe("phone mode", () => {
  it("reports connection problems and a missing host", () => {
    expect(phoneMode({ ...base, connected: false, message: message({}) }).kind).toBe("offline");
    expect(phoneMode({ ...base, message: message({}, { view: null }) }).kind).toBe(
      "waitingForHost",
    );
  });

  it("puts a pause above everything else", () => {
    const paused = message({ status: "open" }, { pause: { paused: true, missing: ["tv"] } });
    expect(phoneMode({ ...base, message: paused })).toEqual({ kind: "paused", missing: ["tv"] });
  });

  it("follows the buzzer session", () => {
    expect(phoneMode({ ...base, message: message({}) }).kind).toBe("closed");
    expect(phoneMode({ ...base, message: message({ status: "open" }) }).kind).toBe("open");
    expect(
      phoneMode({ ...base, pressedSession: 3, message: message({ status: "open" }) }).kind,
    ).toBe("pressed");
    // A tap from an earlier session doesn't count.
    expect(
      phoneMode({ ...base, pressedSession: 2, message: message({ status: "open" }) }).kind,
    ).toBe("open");
  });

  it("knows whether this phone, a teammate or the other family rang in first", () => {
    const won = message({ status: "locked", buzzes: [elfBuzz] });
    expect(phoneMode({ ...base, message: won })).toEqual({
      kind: "won",
      buzz: elfBuzz,
      byThisPhone: true,
    });
    expect(phoneMode({ ...base, deviceId: "other-elf", message: won })).toMatchObject({
      kind: "won",
      byThisPhone: false,
    });

    const lost = message({ status: "locked", buzzes: [reindeerBuzz, elfBuzz] });
    expect(phoneMode({ ...base, message: lost })).toEqual({
      kind: "lost",
      winner: reindeerBuzz,
      ours: elfBuzz,
    });
  });

  it("keeps showing the buzz while that family plays, until a steal", () => {
    const locked: Partial<BuzzerState> = { status: "locked", buzzes: [elfBuzz] };
    const playing = message(locked, { view: { ...view, stage: "play", controllingTeam: "a" } });
    expect(phoneMode({ ...base, message: playing }).kind).toBe("won");

    const steal = message(locked, { view: { ...view, stage: "steal", controllingTeam: "a" } });
    expect(phoneMode({ ...base, deviceId: "x", team: "b", message: steal })).toEqual({
      kind: "board",
      stage: "steal",
      controlling: "a",
    });
  });

  it("shows who's playing when the host picked without buzzers", () => {
    const playing = message({}, { view: { ...view, stage: "play", controllingTeam: "b" } });
    expect(phoneMode({ ...base, message: playing })).toEqual({
      kind: "board",
      stage: "play",
      controlling: "b",
    });
  });

  it("shows the other phases", () => {
    const phase = (p: TeamView["phase"]) => message({}, { view: { ...view, phase: p } });
    expect(phoneMode({ ...base, message: phase("setup") }).kind).toBe("lobby");
    expect(phoneMode({ ...base, message: phase("lightning") }).kind).toBe("lightning");
    expect(phoneMode({ ...base, message: phase("gameOver") })).toEqual({
      kind: "gameOver",
      winner: "b",
    });
  });
});
