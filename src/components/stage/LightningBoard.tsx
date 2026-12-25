import { MarqueeFrame } from "@/components/ui/BulbStrip";
import type { LightningEntry, LightningPlayer, LightningState } from "@/lib/game/types";

/** Host-only interactions. Without them the board is display-only (the TV). */
export interface LightningBoardControls {
  /** Question the host is currently recording, for the active player. */
  targetQuestion: number | null;
  onSelect: (questionIndex: number) => void;
  onReveal: (player: LightningPlayer, questionIndex: number) => void;
  onEdit: (player: LightningPlayer, questionIndex: number) => void;
}

interface LightningBoardProps {
  lightning: LightningState;
  /** A column shown as blank blocks (Player 1's, while Player 2 plays on the TV). */
  hiddenPlayer: LightningPlayer | null;
  controls?: LightningBoardControls;
}

const PLAYERS: LightningPlayer[] = [0, 1];

export function LightningBoard({ lightning, hiddenPlayer, controls }: LightningBoardProps) {
  return (
    <MarqueeFrame>
      <div className="grid gap-4 sm:grid-cols-2">
        {PLAYERS.map((player) => (
          <div key={player} className="space-y-2">
            <h3 className="font-display text-center text-sm tracking-widest text-bulb-300">
              Player {player + 1}
            </h3>
            {lightning.entries[player].map((entry, questionIndex) => {
              const isActiveColumn = lightning.activePlayer === player;
              return (
                <EntryCell
                  key={questionIndex}
                  entry={entry}
                  hidden={hiddenPlayer === player}
                  isActiveColumn={isActiveColumn}
                  isTarget={isActiveColumn && controls?.targetQuestion === questionIndex}
                  controls={
                    controls && {
                      onSelect: () => controls.onSelect(questionIndex),
                      onReveal: () => controls.onReveal(player, questionIndex),
                      onEdit: () => controls.onEdit(player, questionIndex),
                    }
                  }
                />
              );
            })}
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
  controls?: { onSelect: () => void; onReveal: () => void; onEdit: () => void };
}

const CELL = "flex h-12 overflow-hidden rounded-lg sm:h-14";
const BLANK = `${CELL} w-full items-center justify-center bg-gradient-to-b from-navy-500 to-navy-700 text-cream/60 shadow-[inset_0_2px_0_rgb(255_255_255/0.25)]`;
const COVERED = `${CELL} bg-gradient-to-b from-navy-600 to-navy-800 ring-1 ring-bulb-500/40`;

function EntryCell({ entry, hidden, isActiveColumn, isTarget, controls }: EntryCellProps) {
  if (!entry) {
    if (!controls) return <div className={`${BLANK} ring-1 ring-white/10`} />;
    return (
      <button
        type="button"
        onClick={controls.onSelect}
        disabled={!isActiveColumn}
        className={`${BLANK} transition ${
          isTarget ? "ring-2 ring-bulb-300" : "ring-1 ring-white/10 hover:ring-bulb-400/50"
        }`}
      >
        {isTarget ? "Recording…" : ""}
      </button>
    );
  }

  // The TV keeps a response covered until the host reveals it.
  if (hidden || (!controls && !entry.revealed)) return <div className={COVERED} />;

  return (
    <div
      className={`${CELL} animate-flip-in items-stretch bg-cream text-navy-950 ring-1 ring-bulb-400`}
    >
      <span className="flex flex-1 items-center truncate px-3 text-base font-extrabold uppercase sm:text-lg">
        {entry.response}
      </span>
      {controls && (
        <button
          type="button"
          onClick={controls.onEdit}
          title="Fix the match"
          aria-label={`Fix the match for "${entry.response}"`}
          className="px-2 text-navy-950/40 transition hover:text-navy-950"
        >
          ✎
        </button>
      )}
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
          onClick={controls?.onReveal}
          title="Reveal on the TV"
          className="font-display flex w-14 items-center justify-center bg-bulb-400 text-xl transition hover:bg-bulb-300 sm:w-16"
        >
          ?
        </button>
      )}
    </div>
  );
}
