import { MarqueeFrame } from "@/components/ui/BulbStrip";
import type { LightningEntry, LightningPlayer, LightningState } from "@/lib/game/types";

interface LightningBoardProps {
  lightning: LightningState;
  /** Question the host is currently recording, for the active player. */
  targetQuestion: number | null;
  hiddenPlayer: LightningPlayer | null;
  onSelect: (questionIndex: number) => void;
  onReveal: (player: LightningPlayer, questionIndex: number) => void;
}

const PLAYERS: LightningPlayer[] = [0, 1];

export function LightningBoard({
  lightning,
  targetQuestion,
  hiddenPlayer,
  onSelect,
  onReveal,
}: LightningBoardProps) {
  return (
    <MarqueeFrame>
      <div className="grid gap-4 sm:grid-cols-2">
        {PLAYERS.map((player) => (
          <div key={player} className="space-y-2">
            <h3 className="font-display text-center text-sm tracking-widest text-bulb-300">
              Player {player + 1}
            </h3>
            {lightning.entries[player].map((entry, questionIndex) => (
              <EntryCell
                key={questionIndex}
                entry={entry}
                hidden={hiddenPlayer === player}
                isActiveColumn={lightning.activePlayer === player}
                isTarget={lightning.activePlayer === player && targetQuestion === questionIndex}
                onSelect={() => onSelect(questionIndex)}
                onReveal={() => onReveal(player, questionIndex)}
              />
            ))}
          </div>
        ))}
      </div>
    </MarqueeFrame>
  );
}

interface EntryCellProps {
  entry: LightningEntry | null;
  hidden: boolean;
  isActiveColumn: boolean;
  isTarget: boolean;
  onSelect: () => void;
  onReveal: () => void;
}

const CELL = "flex h-12 overflow-hidden rounded-lg sm:h-14";

function EntryCell({
  entry,
  hidden,
  isActiveColumn,
  isTarget,
  onSelect,
  onReveal,
}: EntryCellProps) {
  if (!entry) {
    return (
      <button
        type="button"
        onClick={onSelect}
        disabled={!isActiveColumn}
        className={`${CELL} w-full items-center justify-center bg-gradient-to-b from-navy-500 to-navy-700 text-cream/60 shadow-[inset_0_2px_0_rgb(255_255_255/0.25)] transition ${
          isTarget ? "ring-2 ring-bulb-300" : "ring-1 ring-white/10 hover:ring-bulb-400/50"
        }`}
      >
        {isTarget ? "Recording…" : ""}
      </button>
    );
  }

  if (hidden) {
    return (
      <div
        className={`${CELL} bg-gradient-to-b from-navy-600 to-navy-800 ring-1 ring-bulb-500/40`}
      />
    );
  }

  return (
    <div
      className={`${CELL} animate-flip-in items-stretch bg-cream text-navy-950 ring-1 ring-bulb-400`}
    >
      <span className="flex flex-1 items-center truncate px-3 text-base font-extrabold uppercase sm:text-lg">
        {entry.response}
      </span>
      {entry.revealed ? (
        <span
          className={`animate-pop-in font-display flex w-14 items-center justify-center text-xl text-cream sm:w-16 sm:text-2xl ${
            entry.points > 0 ? "bg-evergreen-600" : "bg-cherry-600"
          }`}
        >
          {entry.points}
        </span>
      ) : (
        <button
          type="button"
          onClick={onReveal}
          title="Reveal points"
          className="font-display flex w-14 items-center justify-center bg-bulb-400 text-xl transition hover:bg-bulb-300 sm:w-16"
        >
          ?
        </button>
      )}
    </div>
  );
}
