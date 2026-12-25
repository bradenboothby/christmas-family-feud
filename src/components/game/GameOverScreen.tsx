"use client";

import { Button } from "@/components/ui/Button";
import { LIGHTNING_TARGET, leadingTeam, lightningTotal } from "@/lib/game/rules";
import { TEAM_IDS, type LightningState } from "@/lib/game/types";
import { useGame } from "./GameProvider";
import { TEAM_COLORS } from "./teamColors";

export function GameOverScreen() {
  const { state, dispatch } = useGame();
  const winner = leadingTeam(state.teams);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 py-10 text-center">
      <div className="animate-pop-in space-y-2">
        <p className="text-6xl" aria-hidden>
          🎄🏆🎁
        </p>
        <h2 className="font-display text-5xl font-bold text-bulb-400 drop-shadow sm:text-7xl">
          {winner ? `${state.teams[winner].name} win!` : "It's a tie!"}
        </h2>
        <p className="text-xl text-cream/80">Merry Christmas, and thanks for playing!</p>
      </div>

      <div className="grid w-full max-w-xl grid-cols-2 gap-4">
        {TEAM_IDS.map((team) => (
          <div
            key={team}
            className={`rounded-2xl bg-gradient-to-b p-5 ${TEAM_COLORS[team].podium} ${
              team === winner
                ? "shadow-[0_0_40px_var(--color-bulb-400)] ring-4 ring-bulb-400"
                : "opacity-70 saturate-50"
            }`}
          >
            <p className="text-lg font-extrabold tracking-wide uppercase">
              {state.teams[team].name}
            </p>
            <p className="font-display text-5xl text-bulb-300 tabular-nums">
              {state.teams[team].score}
            </p>
          </div>
        ))}
      </div>

      {state.lightning && <LightningResult lightning={state.lightning} />}

      <Button size="lg" onClick={() => dispatch({ type: "RESET" })}>
        🎅 Play again
      </Button>
    </div>
  );
}

function LightningResult({ lightning }: { lightning: LightningState }) {
  const total = lightningTotal(lightning);
  const won = total >= LIGHTNING_TARGET;

  return (
    <div className="rounded-2xl bg-navy-900/80 px-8 py-4 ring-1 ring-bulb-400/40">
      <p className="text-sm font-bold tracking-widest text-bulb-300 uppercase">Lightning Round</p>
      <p className="text-2xl font-bold">
        {total} points —{" "}
        {won ? "they beat the clock! ⚡" : `${LIGHTNING_TARGET - total} short. So close!`}
      </p>
    </div>
  );
}
