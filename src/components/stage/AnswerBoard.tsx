import { MarqueeFrame } from "@/components/ui/BulbStrip";
import type { Survey } from "@/lib/game/types";
import { AnswerTile, EmptyTile } from "./AnswerTile";

interface AnswerBoardProps {
  survey: Survey;
  revealed: boolean[];
  /** Host only: click a tile to reveal it. */
  onReveal?: (answerIndex: number) => void;
  /** Host only: show hidden answers faintly. */
  peek?: boolean;
}

/** Two-column board filled top-to-bottom, so #1–#4 sit on the left. */
export function AnswerBoard({ survey, revealed, onReveal, peek }: AnswerBoardProps) {
  const rows = Math.max(4, Math.ceil(survey.answers.length / 2));
  const emptySlots = rows * 2 - survey.answers.length;

  return (
    <MarqueeFrame>
      <div
        className="grid grid-flow-col grid-cols-2 gap-3 sm:gap-4"
        style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {survey.answers.map((answer, i) => (
          <AnswerTile
            key={answer.text}
            number={i + 1}
            answer={answer}
            revealed={revealed[i]}
            onReveal={onReveal && (() => onReveal(i))}
            peek={peek}
          />
        ))}
        {Array.from({ length: emptySlots }, (_, i) => (
          <EmptyTile key={`empty-${i}`} />
        ))}
      </div>
    </MarqueeFrame>
  );
}
