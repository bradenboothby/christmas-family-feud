import type { BuzzerState } from "@/lib/buzzer/buzzer";
import type { GamePhase, RoundStage, TeamId } from "@/lib/game/types";
import type { Connections, PauseState } from "./presence";
import type { ShowState } from "./types";

/** Sent to the host, the TV and the answer sheet: everything. */
export interface StageMessage {
  kind: "stage";
  /** Null until the host page has published. */
  show: ShowState | null;
  buzzer: BuzzerState;
  connections: Connections;
  pause: PauseState;
  /** The server's clock when the message was sent (epoch ms). */
  serverTime: number;
}

/** What a team's phone may know: no survey answers, so nobody can peek. */
export interface TeamView {
  phase: GamePhase;
  teams: Record<TeamId, { name: string; score: number }>;
  /** Which team is playing the board, during a main round. */
  controllingTeam: TeamId | null;
  /** During a main round: face-off, play, steal or complete. */
  stage: RoundStage | null;
}

/** Sent to buzzer phones. */
export interface BuzzerMessage {
  kind: "buzzer";
  view: TeamView | null;
  buzzer: BuzzerState;
  pause: PauseState;
  serverTime: number;
}

export type StreamMessage = StageMessage | BuzzerMessage;

export function teamViewOf(show: ShowState | null): TeamView | null {
  if (!show) return null;
  const { phase, teams, round } = show.game;
  const inRound = phase === "round" && round;
  return {
    phase,
    teams: {
      a: { name: teams.a.name, score: teams.a.score },
      b: { name: teams.b.name, score: teams.b.score },
    },
    controllingTeam: inRound ? round.controllingTeam : null,
    stage: inRound ? round.stage : null,
  };
}
