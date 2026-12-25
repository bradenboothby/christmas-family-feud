"use client";

import { useKeyboardShortcuts, type ShortcutMap } from "@/hooks/useKeyboardShortcuts";
import { useGame } from "../GameProvider";
import { AnswerBoard } from "./AnswerBoard";
import { HostControls } from "./HostControls";
import { ScoreAdjuster } from "./ScoreAdjuster";
import { Scoreboard } from "./Scoreboard";
import { StrikeOverlay } from "./StrikeOverlay";

const MULTIPLIER_LABELS: Record<number, string> = { 2: "Double points!", 3: "Triple points!" };

export function RoundScreen() {
  const { state, dispatch, undo } = useGame();
  const round = state.round!;
  const survey = state.surveys[round.index];
  const isLastRound = round.index === state.surveys.length - 1;
  const nextLabel = !isLastRound
    ? "Next round"
    : state.settings.lightningRound
      ? "Lightning round"
      : "Final scores";

  const shortcuts: ShortcutMap = {
    a: () => dispatch({ type: "SET_CONTROL", team: "a" }),
    b: () => dispatch({ type: "SET_CONTROL", team: "b" }),
    x: () => dispatch({ type: "STRIKE" }),
    u: undo,
    enter: () => dispatch({ type: "NEXT_ROUND" }),
  };
  survey.answers.forEach((_, i) => {
    shortcuts[String(i + 1)] = () => dispatch({ type: "REVEAL_ANSWER", answerIndex: i });
  });
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="flex flex-col gap-4 py-1">
      <div className="flex items-center justify-center gap-3 text-center">
        <span className="font-display rounded-full bg-navy-800 px-4 py-1 text-sm tracking-widest text-bulb-300 ring-1 ring-bulb-500/50">
          Round {round.index + 1} of {state.surveys.length}
        </span>
        {MULTIPLIER_LABELS[round.multiplier] && (
          <span className="font-display animate-twinkle rounded-full bg-cherry-600 px-4 py-1 text-sm tracking-widest text-bulb-300 ring-1 ring-bulb-400">
            ×{round.multiplier} {MULTIPLIER_LABELS[round.multiplier]}
          </span>
        )}
      </div>

      <Scoreboard teams={state.teams} round={round} />

      <div className="rounded-2xl bg-navy-900/80 px-5 py-3 text-center ring-1 ring-white/10">
        <h2 className="text-2xl leading-tight font-extrabold text-balance text-cream sm:text-4xl">
          {survey.question}
        </h2>
        {survey.source && (
          <p className="mt-1 text-xs tracking-widest text-cream/50 uppercase">
            Survey: {survey.source}
          </p>
        )}
      </div>

      <AnswerBoard
        survey={survey}
        revealed={round.revealed}
        onReveal={(answerIndex) => dispatch({ type: "REVEAL_ANSWER", answerIndex })}
      />

      <HostControls round={round} teams={state.teams} nextLabel={nextLabel} dispatch={dispatch} />
      <ScoreAdjuster teams={state.teams} dispatch={dispatch} />

      <StrikeOverlay flash={round.strikeFlash} />
    </div>
  );
}
