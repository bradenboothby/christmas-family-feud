"use client";

import { useKeyboardShortcuts, type ShortcutMap } from "@/hooks/useKeyboardShortcuts";
import { useGame } from "../GameProvider";
import { RoundStage } from "@/components/stage/RoundStage";
import { HostControls } from "./HostControls";
import { ScoreAdjuster } from "./ScoreAdjuster";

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
      <RoundStage
        round={round}
        survey={survey}
        teams={state.teams}
        roundCount={state.surveys.length}
        onReveal={(answerIndex) => dispatch({ type: "REVEAL_ANSWER", answerIndex })}
        peek
      />
      <p className="-mt-2 text-center text-xs text-cream/50">
        Faded answers are only visible to you. Click one (or press its number) to reveal it on the
        TV.
      </p>

      <HostControls round={round} teams={state.teams} nextLabel={nextLabel} dispatch={dispatch} />
      <ScoreAdjuster teams={state.teams} dispatch={dispatch} />
    </div>
  );
}
