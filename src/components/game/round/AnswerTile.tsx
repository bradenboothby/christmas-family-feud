import { displayAnswer } from "@/lib/game/matching";
import type { SurveyAnswer } from "@/lib/game/types";

/** Longer answers get a smaller font so they fit on two lines. */
const LONG_ANSWER_LENGTH = 22;

const TILE = "h-14 rounded-xl sm:h-16";
/** Glossy plastic look: a light top edge and a dark bottom edge. */
const BEVEL = "shadow-[inset_0_2px_0_rgb(255_255_255/0.3),inset_0_-4px_0_rgb(0_0_0/0.35)]";

interface AnswerTileProps {
  number: number;
  answer: SurveyAnswer;
  revealed: boolean;
  onReveal: () => void;
}

export function AnswerTile({ number, answer, revealed, onReveal }: AnswerTileProps) {
  if (revealed) {
    const label = displayAnswer(answer.text);
    return (
      <div
        className={`${TILE} ${BEVEL} animate-flip-in flex items-stretch overflow-hidden bg-gradient-to-b from-cream to-bulb-300 text-navy-950 ring-2 ring-bulb-400`}
        aria-label={`${label}, ${answer.points} points`}
      >
        <span
          className={`flex flex-1 items-center px-4 leading-tight font-extrabold tracking-wide uppercase ${
            label.length > LONG_ANSWER_LENGTH ? "text-sm sm:text-lg" : "text-lg sm:text-2xl"
          }`}
        >
          {label}
        </span>
        <span className="font-display flex w-16 items-center justify-center bg-gradient-to-b from-cherry-500 to-cherry-700 text-2xl text-cream sm:w-20 sm:text-3xl">
          {answer.points}
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onReveal}
      title={`Reveal answer ${number} (key ${number})`}
      className={`${TILE} ${BEVEL} group flex items-center justify-center bg-gradient-to-b from-navy-500 to-navy-700 ring-2 ring-navy-500 transition hover:ring-bulb-400 focus-visible:outline-2 focus-visible:outline-bulb-300`}
    >
      <span className="font-display flex h-10 w-16 items-center justify-center rounded-full bg-navy-950/70 text-2xl text-bulb-400 ring-2 ring-bulb-500 [text-shadow:0_0_12px_rgb(255_207_74/0.7)] transition group-hover:scale-110 sm:h-11 sm:text-3xl">
        {number}
      </span>
    </button>
  );
}

export function EmptyTile() {
  return <div className={`${TILE} bg-navy-950/80 shadow-[inset_0_3px_10px_rgb(0_0_0/0.8)]`} />;
}
