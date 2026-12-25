"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import type { LightningPlayer } from "@/lib/game/types";
import { LightningBoard } from "@/components/stage/LightningBoard";
import { LightningHeader } from "@/components/stage/LightningHeader";
import { useGame } from "../GameProvider";
import { CountdownTimer } from "./CountdownTimer";
import { EntryRecorder } from "./EntryRecorder";
import { MatchFixer } from "./MatchFixer";

interface EntryRef {
  player: LightningPlayer;
  questionIndex: number;
}

export function LightningScreen() {
  const { state, dispatch, undo, showPlayerOne, setShowPlayerOne } = useGame();
  const lightning = state.lightning!;
  const player = lightning.activePlayer;

  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [editing, setEditing] = useState<EntryRef | null>(null);
  useKeyboardShortcuts({ u: undo, escape: () => setEditing(null) });

  const column = lightning.entries[player];
  const nextOpen = column.findIndex((entry) => entry === null);
  const selectedIsOpen = selectedQuestion !== null && column[selectedQuestion] === null;
  const targetQuestion = selectedIsOpen ? selectedQuestion : nextOpen === -1 ? null : nextOpen;
  const playerDone = nextOpen === -1;

  const editingEntry = editing && lightning.entries[editing.player][editing.questionIndex];
  const otherAnswerIndex = (entryPlayer: LightningPlayer, questionIndex: number) =>
    lightning.entries[entryPlayer === 0 ? 1 : 0][questionIndex]?.answerIndex ?? null;

  return (
    <div className="flex flex-col gap-5 py-2">
      <LightningHeader game={state} lightning={lightning} />

      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-navy-900/80 p-4 ring-1 ring-white/10 sm:flex-row">
        <div>
          <p className="text-2xl font-bold">Player {player + 1}&apos;s turn</p>
          <p className="text-cream/70">
            {player === 0
              ? "Player 2 should leave the room. Ask all five questions fast!"
              : "Same questions — no repeating Player 1's answers."}
          </p>
        </div>
        <CountdownTimer />
      </div>

      {editing && editingEntry ? (
        <MatchFixer
          key={`fix-${editing.player}-${editing.questionIndex}`}
          survey={lightning.surveys[editing.questionIndex]}
          questionNumber={editing.questionIndex + 1}
          player={editing.player}
          entry={editingEntry}
          takenAnswerIndex={otherAnswerIndex(editing.player, editing.questionIndex)}
          onPick={(answerIndex) => {
            dispatch({ type: "LIGHTNING_SET_MATCH", ...editing, answerIndex });
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        targetQuestion !== null && (
          <EntryRecorder
            key={`${player}-${targetQuestion}`}
            survey={lightning.surveys[targetQuestion]}
            questionNumber={targetQuestion + 1}
            takenAnswerIndex={otherAnswerIndex(player, targetQuestion)}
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
        )
      )}

      <LightningBoard
        lightning={lightning}
        hiddenPlayer={null}
        controls={{
          targetQuestion,
          onSelect: setSelectedQuestion,
          onReveal: (entryPlayer, questionIndex) =>
            dispatch({ type: "LIGHTNING_REVEAL", player: entryPlayer, questionIndex }),
          onEdit: (entryPlayer, questionIndex) =>
            setEditing({ player: entryPlayer, questionIndex }),
        }}
      />
      <p className="-mt-2 text-center text-xs text-cream/50">
        You see every answer. The TV keeps each one covered until you press ? to reveal it.
      </p>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {player === 1 && (
          <Button variant="ghost" onClick={() => setShowPlayerOne(!showPlayerOne)}>
            {showPlayerOne ? "Hide" : "Show"} Player 1&apos;s answers on TV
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
