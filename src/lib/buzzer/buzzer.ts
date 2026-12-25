import type { TeamId } from "@/lib/game/types";

/**
 * Buzzer sessions, decided on the server: whichever team's tap reaches it first wins.
 * Pure functions over plain data, so they're easy to test.
 */

export type BuzzerStatus = "closed" | "open" | "locked";

export interface Buzz {
  team: TeamId;
  /** Optional player name entered on the phone. */
  name: string | null;
  /** Random id of the phone that buzzed, so it can tell it was the one. */
  deviceId: string;
  /** Reaction time: milliseconds from the buzzers opening to this buzz. */
  afterMs: number;
}

export interface BuzzerState {
  status: BuzzerStatus;
  /** Increases every time the buzzers open, so screens can tell sessions apart. */
  session: number;
  /** At most one per team, fastest first. The first is the winner. */
  buzzes: Buzz[];
}

/** Server-side record: the public state plus when the current session opened. */
export interface BuzzerMachine {
  state: BuzzerState;
  openedAt: number | null;
}

/** How long after the winner a slower team's buzz is still recorded ("+0.12s"). */
export const LATE_BUZZ_WINDOW_MS = 3_000;
export const MAX_NAME_LENGTH = 20;

export const initialBuzzer: BuzzerMachine = {
  state: { status: "closed", session: 0, buzzes: [] },
  openedAt: null,
};

export function openBuzzers(machine: BuzzerMachine, now: number): BuzzerMachine {
  return {
    state: { status: "open", session: machine.state.session + 1, buzzes: [] },
    openedAt: now,
  };
}

export function closeBuzzers(machine: BuzzerMachine): BuzzerMachine {
  if (machine.state.status === "closed" && machine.state.buzzes.length === 0) return machine;
  return { state: { ...machine.state, status: "closed", buzzes: [] }, openedAt: null };
}

export interface BuzzInput {
  team: TeamId;
  name: string | null;
  deviceId: string;
}

export function recordBuzz(machine: BuzzerMachine, input: BuzzInput, now: number): BuzzerMachine {
  const { state, openedAt } = machine;
  if (openedAt === null || state.status === "closed") return machine;
  if (state.buzzes.some((buzz) => buzz.team === input.team)) return machine;

  const afterMs = Math.max(0, now - openedAt);
  if (state.status === "locked" && afterMs - state.buzzes[0].afterMs > LATE_BUZZ_WINDOW_MS) {
    return machine;
  }

  const buzz: Buzz = { ...input, name: cleanName(input.name), afterMs };
  return { state: { ...state, status: "locked", buzzes: [...state.buzzes, buzz] }, openedAt };
}

export function cleanName(name: string | null): string | null {
  const cleaned = name?.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);
  return cleaned || null;
}

/** "0.42s" */
export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}
