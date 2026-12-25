import { LIGHTNING_TARGET, lightningTotal } from "@/lib/game/rules";
import type { GameState, LightningState } from "@/lib/game/types";

/** Lightning round title and the progress meter towards the target. */
export function LightningHeader({
  game,
  lightning,
}: {
  game: GameState;
  lightning: LightningState;
}) {
  const teamName = lightning.team ? game.teams[lightning.team].name : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <p className="text-sm font-bold tracking-widest text-bulb-300 uppercase">
          ⚡ Lightning Round ⚡
        </p>
        <h2 className="font-display text-4xl font-bold sm:text-5xl">
          {teamName
            ? `${teamName}, go for ${LIGHTNING_TARGET}!`
            : "It's a tie — pick two brave players!"}
        </h2>
      </div>
      <TargetMeter total={lightningTotal(lightning)} />
    </div>
  );
}

function TargetMeter({ total }: { total: number }) {
  const percent = Math.min(100, (total / LIGHTNING_TARGET) * 100);
  const won = total >= LIGHTNING_TARGET;

  return (
    <div className="flex items-center gap-4">
      <div className="h-5 flex-1 overflow-hidden rounded-full bg-navy-950 ring-1 ring-bulb-500/50">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${
            won ? "bg-bulb-400" : "bg-gradient-to-r from-cherry-600 to-bulb-400"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-32 text-right text-3xl font-black text-bulb-300 tabular-nums">
        {total}
        <span className="text-base text-cream/50"> / {LIGHTNING_TARGET}</span>
      </span>
    </div>
  );
}
