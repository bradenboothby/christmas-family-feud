import { recordPick, startFaceoff } from "./faceoff";
import {
  LIGHTNING_QUESTION_COUNT,
  MAX_STRIKES,
  isBoardCleared,
  leadingTeam,
  multiplierFor,
  otherTeam,
} from "./rules";
import type {
  GameAction,
  GameSettings,
  GameState,
  LightningPlayer,
  LightningState,
  RoundState,
  TeamId,
} from "./types";

export const DEFAULT_SETTINGS: GameSettings = {
  teamNames: { a: "The Elves", b: "The Reindeer" },
  roundCount: 4,
  lightningRound: true,
  demoMode: false,
};

export const initialGameState: GameState = {
  phase: "setup",
  settings: DEFAULT_SETTINGS,
  teams: {
    a: { name: DEFAULT_SETTINGS.teamNames.a, score: 0 },
    b: { name: DEFAULT_SETTINGS.teamNames.b, score: 0 },
  },
  surveys: [],
  lightningSurveys: [],
  round: null,
  lightning: null,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_GAME":
      return startGame(action.settings, action.surveys, action.lightningSurveys);
    case "REVEAL_ANSWER":
      return revealAnswer(state, action.answerIndex);
    case "STRIKE":
      return strike(state);
    case "FACEOFF_BUZZ":
      return faceoffBuzz(state, action.team);
    case "SET_CONTROL":
      return setControl(state, action.team);
    case "NEXT_ROUND":
      return nextRound(state);
    case "ADJUST_SCORE":
      return addPoints(state, action.team, action.delta);
    case "LIGHTNING_RECORD":
      return updateLightning(state, (lightning) => recordLightningEntry(lightning, action));
    case "LIGHTNING_SET_MATCH":
      return updateLightning(state, (lightning) => setLightningMatch(lightning, action));
    case "LIGHTNING_REVEAL":
      return updateLightning(state, (lightning) =>
        revealLightningEntry(lightning, action.player, action.questionIndex),
      );
    case "LIGHTNING_NEXT_PLAYER":
      return updateLightning(state, (lightning) =>
        lightning.activePlayer === 0 ? { ...lightning, activePlayer: 1 } : lightning,
      );
    case "FINISH_GAME":
      return state.phase === "setup" ? state : { ...state, phase: "gameOver" };
    case "RESET":
      return { ...initialGameState, settings: state.settings };
  }
}

// ---------------------------------------------------------------------------
// Main rounds
// ---------------------------------------------------------------------------

function startGame(
  settings: GameSettings,
  surveys: GameState["surveys"],
  lightningSurveys: GameState["lightningSurveys"],
): GameState {
  const roundSurveys = surveys.slice(0, settings.roundCount);
  if (roundSurveys.length === 0) return initialGameState;

  const state: GameState = {
    ...initialGameState,
    settings,
    teams: {
      a: { name: settings.teamNames.a, score: 0 },
      b: { name: settings.teamNames.b, score: 0 },
    },
    surveys: roundSurveys,
    lightningSurveys: lightningSurveys.slice(0, LIGHTNING_QUESTION_COUNT),
  };
  return beginRound(state, 0);
}

function beginRound(state: GameState, index: number): GameState {
  const survey = state.surveys[index];
  const round: RoundState = {
    index,
    multiplier: multiplierFor(index, state.surveys.length),
    revealed: survey.answers.map(() => false),
    bank: 0,
    strikes: 0,
    stage: "faceoff",
    controllingTeam: null,
    winner: null,
    strikeFlash: null,
    faceoff: null,
  };
  return { ...state, phase: "round", round };
}

function revealAnswer(state: GameState, answerIndex: number): GameState {
  const { round } = state;
  if (state.phase !== "round" || !round || round.revealed[answerIndex] !== false) {
    return state;
  }

  const revealed = round.revealed.map((isRevealed, i) => isRevealed || i === answerIndex);

  // After the round is decided, reveals are just for show.
  if (round.stage === "complete") {
    return withRound(state, { ...round, revealed });
  }

  const points = state.surveys[round.index].answers[answerIndex].points * round.multiplier;
  const updated = withRound(state, { ...round, revealed, bank: round.bank + points });

  if (round.stage === "faceoff" && round.faceoff) {
    return withRound(updated, {
      ...updated.round!,
      faceoff: recordPick(round.faceoff, answerIndex),
    });
  }
  if (round.stage === "steal" && round.controllingTeam) {
    return awardBank(updated, otherTeam(round.controllingTeam));
  }
  if (round.stage === "play" && round.controllingTeam && isBoardCleared(updated.round!)) {
    return awardBank(updated, round.controllingTeam);
  }
  return updated;
}

function strike(state: GameState): GameState {
  const { round } = state;
  if (state.phase !== "round" || !round || round.stage === "complete") return state;

  const flashId = (round.strikeFlash?.id ?? 0) + 1;

  switch (round.stage) {
    case "faceoff": {
      // With a buzzer face-off running, a wrong answer counts as that family's miss.
      const faceoff = round.faceoff ? recordPick(round.faceoff, null) : null;
      return withRound(state, { ...round, faceoff, strikeFlash: { id: flashId, count: 1 } });
    }

    case "play": {
      const strikes = round.strikes + 1;
      return withRound(state, {
        ...round,
        strikes,
        stage: strikes >= MAX_STRIKES ? "steal" : "play",
        strikeFlash: { id: flashId, count: strikes },
      });
    }

    case "steal": {
      // A missed steal hands the bank back to the team that built it.
      const missed = withRound(state, { ...round, strikeFlash: { id: flashId, count: 1 } });
      return round.controllingTeam ? awardBank(missed, round.controllingTeam) : missed;
    }
  }
}

function faceoffBuzz(state: GameState, team: TeamId): GameState {
  const { round } = state;
  if (state.phase !== "round" || !round || round.stage !== "faceoff") return state;
  // Once anyone has answered, a new buzz doesn't restart the face-off.
  const current = round.faceoff;
  if (current && (current.winner || Object.keys(current.picks).length > 0)) return state;
  if (current?.first === team) return state;
  return withRound(state, { ...round, faceoff: startFaceoff(team) });
}

function setControl(state: GameState, team: TeamId): GameState {
  const { round } = state;
  if (state.phase !== "round" || !round || round.stage !== "faceoff") return state;

  const updated = withRound(state, { ...round, stage: "play", controllingTeam: team });
  return isBoardCleared(round) ? awardBank(updated, team) : updated;
}

function nextRound(state: GameState): GameState {
  const { round } = state;
  if (state.phase !== "round" || !round || round.stage !== "complete") return state;

  const nextIndex = round.index + 1;
  if (nextIndex < state.surveys.length) return beginRound(state, nextIndex);

  if (state.settings.lightningRound && state.lightningSurveys.length > 0) {
    return { ...state, phase: "lightning", lightning: createLightning(state) };
  }
  return { ...state, phase: "gameOver" };
}

function awardBank(state: GameState, team: TeamId): GameState {
  const round = state.round!;
  const awarded = addPoints(state, team, round.bank);
  return withRound(awarded, { ...round, stage: "complete", winner: team });
}

function addPoints(state: GameState, team: TeamId, points: number): GameState {
  const current = state.teams[team];
  return {
    ...state,
    teams: {
      ...state.teams,
      [team]: { ...current, score: Math.max(0, current.score + points) },
    },
  };
}

function withRound(state: GameState, round: RoundState): GameState {
  return { ...state, round };
}

// ---------------------------------------------------------------------------
// Lightning round
// ---------------------------------------------------------------------------

function createLightning(state: GameState): LightningState {
  const emptyColumn = () => state.lightningSurveys.map(() => null);
  return {
    team: leadingTeam(state.teams),
    surveys: state.lightningSurveys,
    entries: [emptyColumn(), emptyColumn()],
    activePlayer: 0,
  };
}

function updateLightning(
  state: GameState,
  update: (lightning: LightningState) => LightningState,
): GameState {
  if (state.phase !== "lightning" || !state.lightning) return state;
  const lightning = update(state.lightning);
  return lightning === state.lightning ? state : { ...state, lightning };
}

function recordLightningEntry(
  lightning: LightningState,
  action: Extract<GameAction, { type: "LIGHTNING_RECORD" }>,
): LightningState {
  const { player, questionIndex, response, answerIndex } = action;
  const survey = lightning.surveys[questionIndex];
  if (!survey || player !== lightning.activePlayer) return lightning;
  if (!isValidMatch(lightning, player, questionIndex, answerIndex)) return lightning;

  return setLightningEntry(lightning, player, questionIndex, {
    response: response.trim() || "—",
    answerIndex,
    points: pointsFor(lightning, questionIndex, answerIndex),
    revealed: false,
  });
}

function setLightningMatch(
  lightning: LightningState,
  action: Extract<GameAction, { type: "LIGHTNING_SET_MATCH" }>,
): LightningState {
  const { player, questionIndex, answerIndex } = action;
  const entry = lightning.entries[player][questionIndex];
  if (!entry || entry.answerIndex === answerIndex) return lightning;
  if (!isValidMatch(lightning, player, questionIndex, answerIndex)) return lightning;

  return setLightningEntry(lightning, player, questionIndex, {
    ...entry,
    answerIndex,
    points: pointsFor(lightning, questionIndex, answerIndex),
  });
}

/** An answer must exist on the board, and the two players can't share one. */
function isValidMatch(
  lightning: LightningState,
  player: LightningPlayer,
  questionIndex: number,
  answerIndex: number | null,
): boolean {
  if (answerIndex === null) return true;
  if (!lightning.surveys[questionIndex]?.answers[answerIndex]) return false;
  const otherPlayer: LightningPlayer = player === 0 ? 1 : 0;
  return lightning.entries[otherPlayer][questionIndex]?.answerIndex !== answerIndex;
}

function pointsFor(
  lightning: LightningState,
  questionIndex: number,
  answerIndex: number | null,
): number {
  if (answerIndex === null) return 0;
  return lightning.surveys[questionIndex]?.answers[answerIndex]?.points ?? 0;
}

function revealLightningEntry(
  lightning: LightningState,
  player: LightningPlayer,
  questionIndex: number,
): LightningState {
  const entry = lightning.entries[player][questionIndex];
  if (!entry || entry.revealed) return lightning;
  return setLightningEntry(lightning, player, questionIndex, { ...entry, revealed: true });
}

function setLightningEntry(
  lightning: LightningState,
  player: LightningPlayer,
  questionIndex: number,
  entry: LightningState["entries"][0][number],
): LightningState {
  const column = lightning.entries[player].map((existing, i) =>
    i === questionIndex ? entry : existing,
  );
  const entries: LightningState["entries"] =
    player === 0 ? [column, lightning.entries[1]] : [lightning.entries[0], column];
  return { ...lightning, entries };
}
