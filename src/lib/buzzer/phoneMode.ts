import type { TeamId } from "@/lib/game/types";
import type { BuzzerMessage } from "@/lib/show/messages";
import type { Buzz } from "./buzzer";

/** Everything a team's phone can be showing, most urgent first. */
export type PhoneMode =
  | { kind: "offline" }
  | { kind: "waitingForHost" }
  | { kind: "lobby" }
  | { kind: "paused"; missing: BuzzerMessage["pause"]["missing"] }
  | { kind: "lightning" }
  | { kind: "gameOver"; winner: TeamId | null }
  /** After the face-off: a family is playing the board, stealing, or the round is over. */
  | { kind: "board"; stage: "play" | "steal" | "complete"; controlling: TeamId | null }
  /** The face-off is decided; the winner chooses to play or pass. */
  | { kind: "faceoffDecided"; winner: TeamId }
  /** The first family missed or didn't find #1, so the other family answers. */
  | { kind: "answering"; team: TeamId }
  | { kind: "closed" }
  | { kind: "open" }
  | { kind: "pressed" }
  | { kind: "won"; buzz: Buzz; byThisPhone: boolean }
  | { kind: "lost"; winner: Buzz; ours: Buzz | null };

export interface PhoneModeInput {
  team: TeamId;
  deviceId: string;
  message: BuzzerMessage | null;
  connected: boolean;
  /** The buzzer session this phone tapped in, if any. */
  pressedSession: number | null;
}

export function phoneMode({
  team,
  deviceId,
  message,
  connected,
  pressedSession,
}: PhoneModeInput): PhoneMode {
  if (!connected) return { kind: "offline" };
  if (!message?.view) return { kind: message ? "waitingForHost" : "offline" };

  const { view, buzzer, pause } = message;
  if (pause.paused) return { kind: "paused", missing: pause.missing };

  switch (view.phase) {
    case "setup":
      return { kind: "lobby" };
    case "lightning":
      return { kind: "lightning" };
    case "gameOver": {
      const { a, b } = view.teams;
      return {
        kind: "gameOver",
        winner: a.score === b.score ? null : a.score > b.score ? "a" : "b",
      };
    }
    case "round":
      break;
  }

  if (view.stage && view.stage !== "faceoff") {
    return { kind: "board", stage: view.stage, controlling: view.controllingTeam };
  }
  if (view.faceoffWinner) return { kind: "faceoffDecided", winner: view.faceoffWinner };

  if (buzzer.status === "closed") return { kind: "closed" };
  if (buzzer.status === "open") {
    return { kind: pressedSession === buzzer.session ? "pressed" : "open" };
  }

  const [winner] = buzzer.buzzes;
  if (view.faceoffTurn && view.faceoffTurn !== winner.team) {
    return { kind: "answering", team: view.faceoffTurn };
  }
  if (winner.team === team) {
    return { kind: "won", buzz: winner, byThisPhone: winner.deviceId === deviceId };
  }
  const ours = buzzer.buzzes.find((buzz) => buzz.team === team) ?? null;
  return { kind: "lost", winner, ours };
}

/** Whether a tap should do anything other than a "not yet" shake. */
export function canBuzz(mode: PhoneMode): boolean {
  return mode.kind === "open";
}
