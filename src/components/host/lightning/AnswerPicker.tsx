import { Button } from "@/components/ui/Button";
import type { Survey } from "@/lib/game/types";

interface AnswerPickerProps {
  survey: Survey;
  /** Answer the other player already gave; it can't be picked again. */
  takenAnswerIndex: number | null;
  /** Highlights the answer currently matched, when fixing an existing entry. */
  currentAnswerIndex?: number | null;
  onPick: (answerIndex: number | null) => void;
}

/** Host-only buttons for every survey answer, plus "No match". */
export function AnswerPicker({
  survey,
  takenAnswerIndex,
  currentAnswerIndex,
  onPick,
}: AnswerPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {survey.answers.map((answer, i) => {
        const taken = i === takenAnswerIndex;
        return (
          <Button
            key={answer.text}
            size="sm"
            variant={i === currentAnswerIndex ? "primary" : "ghost"}
            disabled={taken}
            title={taken ? "The other player already gave this answer" : undefined}
            onClick={() => onPick(i)}
          >
            {answer.text} · {answer.points}
          </Button>
        );
      })}
      <Button
        size="sm"
        variant={currentAnswerIndex === null ? "primary" : "danger"}
        onClick={() => onPick(null)}
      >
        No match · 0
      </Button>
    </div>
  );
}
