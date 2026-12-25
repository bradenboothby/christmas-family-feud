import { Button } from "@/components/ui/Button";
import { TEAM_IDS, type GameAction, type Team, type TeamId } from "@/lib/game/types";

const DELTAS = [-10, -5, 5, 10];

/** Collapsible panel for manual score corrections. */
export function ScoreAdjuster({
  teams,
  dispatch,
}: {
  teams: Record<TeamId, Team>;
  dispatch: (action: GameAction) => void;
}) {
  return (
    <details className="rounded-2xl bg-navy-950/50 px-4 py-3 text-sm ring-1 ring-white/5">
      <summary className="cursor-pointer font-semibold text-cream/70">Host tools</summary>
      <div className="mt-3 flex flex-wrap gap-6">
        {TEAM_IDS.map((team) => (
          <div key={team} className="flex items-center gap-2">
            <span className="font-semibold">{teams[team].name}</span>
            {DELTAS.map((delta) => (
              <Button
                key={delta}
                variant="ghost"
                size="sm"
                onClick={() => dispatch({ type: "ADJUST_SCORE", team, delta })}
              >
                {delta > 0 ? `+${delta}` : delta}
              </Button>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-3 text-cream/50">
        Shortcuts: 1–8 reveal · A/B pick who plays · X strike · U undo · Enter next round
      </p>
    </details>
  );
}
