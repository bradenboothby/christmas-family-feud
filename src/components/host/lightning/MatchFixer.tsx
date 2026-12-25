import { Button } from "@/components/ui/Button";
import { displayAnswer } from "@/lib/game/matching";
import type { LightningEntry, LightningPlayer, Survey } from "@/lib/game/types";
import { AnswerPicker } from "./AnswerPicker";

interface MatchFixerProps {
  survey: Survey;
  questionNumber: number;
  player: LightningPlayer;
  entry: LightningEntry;
  takenAnswerIndex: number | null;
  onPick: (answerIndex: number | null) => void;
  onCancel: () => void;
}

/** Lets the host point a recorded response at the right survey answer. */
export function MatchFixer({
  survey,
  questionNumber,
  player,
  entry,
  takenAnswerIndex,
  onPick,
  onCancel,
}: MatchFixerProps) {
  const current =
    entry.answerIndex === null ? "No match" : displayAnswer(survey.answers[entry.answerIndex].text);

  return (
    <div className="animate-pop-in space-y-3 rounded-2xl bg-navy-900/90 p-4 ring-2 ring-bulb-400">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-bulb-300">
            Fix the match · Player {player + 1}, question {questionNumber}: {survey.question}
          </p>
          <p className="mt-1 text-lg">
            They said <strong>&ldquo;{entry.response}&rdquo;</strong>. Currently matched to{" "}
            <strong>{current}</strong>.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel} title="Shortcut: Esc">
          Cancel
        </Button>
      </div>
      <AnswerPicker
        survey={survey}
        takenAnswerIndex={takenAnswerIndex}
        currentAnswerIndex={entry.answerIndex}
        onPick={onPick}
      />
    </div>
  );
}
