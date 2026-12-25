import type { RoundState, Survey, Team, TeamId } from "@/lib/game/types";
import { AnswerBoard } from "./AnswerBoard";
import { Scoreboard } from "./Scoreboard";

const MULTIPLIER_LABELS: Record<number, string> = { 2: "Double points!", 3: "Triple points!" };

interface RoundStageProps {
  round: RoundState;
  survey: Survey;
  teams: Record<TeamId, Team>;
  roundCount: number;
  /** Host only: click a tile to reveal it. */
  onReveal?: (answerIndex: number) => void;
  /** Host only: show hidden answers faintly. */
  peek?: boolean;
  /** Shown between the podiums and the question, e.g. who buzzed in. */
  banner?: React.ReactNode;
}

/** What a main round looks like: round badge, podiums, question and answer board. */
export function RoundStage({
  round,
  survey,
  teams,
  roundCount,
  onReveal,
  peek,
  banner,
}: RoundStageProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-center gap-3 text-center">
        <span className="font-display rounded-full bg-navy-800 px-4 py-1 text-sm tracking-widest text-bulb-300 ring-1 ring-bulb-500/50">
          Round {round.index + 1} of {roundCount}
        </span>
        {MULTIPLIER_LABELS[round.multiplier] && (
          <span className="font-display animate-twinkle rounded-full bg-cherry-600 px-4 py-1 text-sm tracking-widest text-bulb-300 ring-1 ring-bulb-400">
            ×{round.multiplier} {MULTIPLIER_LABELS[round.multiplier]}
          </span>
        )}
      </div>

      <Scoreboard teams={teams} round={round} />
      {banner}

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

      <AnswerBoard survey={survey} revealed={round.revealed} onReveal={onReveal} peek={peek} />
    </div>
  );
}
