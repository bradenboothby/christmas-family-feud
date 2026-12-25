export type TeamId = "a" | "b";

export const TEAM_IDS: readonly TeamId[] = ["a", "b"];

export interface SurveyAnswer {
  text: string;
  points: number;
}

export interface Survey {
  id: string;
  question: string;
  /** Sorted from most to least popular. */
  answers: SurveyAnswer[];
  /** Where the results come from, e.g. "YouGov, Dec 2020". */
  source?: string;
}

export interface Team {
  name: string;
  score: number;
}

export interface GameSettings {
  teamNames: Record<TeamId, string>;
  roundCount: number;
  lightningRound: boolean;
  /** Play with made-up questions, to test everything without seeing the real answers. */
  demoMode?: boolean;
}

/**
 * faceoff  – both teams buzz in; revealed answers go into the bank, strikes don't count.
 * play     – the controlling team answers until the board is cleared or they get 3 strikes.
 * steal    – the other team gets one guess to steal the bank.
 * complete – the bank has been awarded; remaining answers can be revealed for fun.
 */
export type RoundStage = "faceoff" | "play" | "steal" | "complete";

export interface StrikeFlash {
  /** Increments on every strike so the UI can replay its animation. */
  id: number;
  count: number;
}

export interface RoundState {
  index: number;
  multiplier: number;
  revealed: boolean[];
  bank: number;
  strikes: number;
  stage: RoundStage;
  controllingTeam: TeamId | null;
  winner: TeamId | null;
  strikeFlash: StrikeFlash | null;
}

export type LightningPlayer = 0 | 1;

export interface LightningEntry {
  response: string;
  /** Index into the survey's answers, or null when the response didn't match. */
  answerIndex: number | null;
  points: number;
  revealed: boolean;
}

export interface LightningState {
  team: TeamId | null;
  surveys: Survey[];
  entries: [(LightningEntry | null)[], (LightningEntry | null)[]];
  activePlayer: LightningPlayer;
}

export type GamePhase = "setup" | "round" | "lightning" | "gameOver";

export interface GameState {
  phase: GamePhase;
  settings: GameSettings;
  teams: Record<TeamId, Team>;
  surveys: Survey[];
  lightningSurveys: Survey[];
  round: RoundState | null;
  lightning: LightningState | null;
}

export type GameAction =
  | {
      type: "START_GAME";
      settings: GameSettings;
      surveys: Survey[];
      lightningSurveys: Survey[];
    }
  | { type: "REVEAL_ANSWER"; answerIndex: number }
  | { type: "STRIKE" }
  | { type: "SET_CONTROL"; team: TeamId }
  | { type: "NEXT_ROUND" }
  | { type: "ADJUST_SCORE"; team: TeamId; delta: number }
  | {
      type: "LIGHTNING_RECORD";
      player: LightningPlayer;
      questionIndex: number;
      response: string;
      answerIndex: number | null;
    }
  | { type: "LIGHTNING_REVEAL"; player: LightningPlayer; questionIndex: number }
  | {
      /** Host correction: point an already-recorded response at a different answer. */
      type: "LIGHTNING_SET_MATCH";
      player: LightningPlayer;
      questionIndex: number;
      answerIndex: number | null;
    }
  | { type: "LIGHTNING_NEXT_PLAYER" }
  | { type: "FINISH_GAME" }
  | { type: "RESET" };
