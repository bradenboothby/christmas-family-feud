"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { LIGHTNING_SECONDS, LIGHTNING_TARGET, lightningTotal } from "@/lib/game/rules";
import { useGame } from "../GameProvider";
import { CountdownTimer } from "./CountdownTimer";
import { EntryRecorder } from "./EntryRecorder";
import { LightningBoard } from "./LightningBoard";

export function LightningScreen() {
  const { state, dispatch, undo, soundEnabled } = useGame();
  const lightning = state.lightning!;
  const player = lightning.activePlayer;

  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [showPlayerOne, setShowPlayerOne] = useState(false);
  useKeyboardShortcuts({ u: undo });

  const column = lightning.entries[player];
  const nextOpen = column.findIndex((entry) => entry === null);
  const selectedIsOpen = selectedQuestion !== null && column[selectedQuestion] === null;
  const targetQuestion = selectedIsOpen ? selectedQuestion : nextOpen === -1 ? null : nextOpen;
  const playerDone = nextOpen === -1;

  const total = lightningTotal(lightning);
  const teamName = lightning.team ? state.teams[lightning.team].name : null;

  return (
    <div className="flex flex-col gap-5 py-2">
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

      <TargetMeter total={total} />

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-navy-900/80 p-4 ring-1 ring-white/10 sm:flex-row">
        <div>
          <p className="text-2xl font-bold">Player {player + 1}&apos;s turn</p>
          <p className="text-cream/70">
            {player === 0
              ? "Player 2 should leave the room. Ask all five questions fast!"
              : "Same questions — no repeating Player 1's answers."}
          </p>
        </div>
        <CountdownTimer
          key={player}
          seconds={LIGHTNING_SECONDS[player]}
          soundEnabled={soundEnabled}
        />
      </div>

      {targetQuestion !== null && (
        <EntryRecorder
          key={`${player}-${targetQuestion}`}
          survey={lightning.surveys[targetQuestion]}
          questionNumber={targetQuestion + 1}
          takenAnswerIndex={
            player === 1 ? (lightning.entries[0][targetQuestion]?.answerIndex ?? null) : null
          }
          onRecord={(response, answerIndex) => {
            dispatch({
              type: "LIGHTNING_RECORD",
              player,
              questionIndex: targetQuestion,
              response,
              answerIndex,
            });
            setSelectedQuestion(null);
          }}
        />
      )}

      <LightningBoard
        lightning={lightning}
        targetQuestion={targetQuestion}
        hiddenPlayer={player === 1 && !showPlayerOne ? 0 : null}
        onSelect={setSelectedQuestion}
        onReveal={(entryPlayer, questionIndex) =>
          dispatch({ type: "LIGHTNING_REVEAL", player: entryPlayer, questionIndex })
        }
      />

      <div className="flex flex-wrap items-center justify-end gap-3">
        {player === 1 && (
          <Button variant="ghost" onClick={() => setShowPlayerOne((s) => !s)}>
            {showPlayerOne ? "Hide" : "Show"} Player 1&apos;s answers
          </Button>
        )}
        {player === 0 ? (
          <Button
            size="lg"
            variant={playerDone ? "primary" : "ghost"}
            onClick={() => dispatch({ type: "LIGHTNING_NEXT_PLAYER" })}
          >
            Bring in Player 2 →
          </Button>
        ) : (
          <Button
            size="lg"
            variant={playerDone ? "primary" : "ghost"}
            onClick={() => dispatch({ type: "FINISH_GAME" })}
          >
            Final results →
          </Button>
        )}
      </div>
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
