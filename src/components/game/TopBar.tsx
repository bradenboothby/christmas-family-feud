"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useGame } from "./GameProvider";
import { MarqueeSign } from "./MarqueeSign";

export function TopBar() {
  const { state, dispatch, canUndo, undo, soundEnabled, toggleSound } = useGame();
  const inGame = state.phase !== "setup";

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
      {inGame ? <MarqueeSign /> : <span />}

      <nav className="flex items-center gap-2" aria-label="Game controls">
        <Link
          href="/host"
          target="_blank"
          title="Open the answer sheet in a new tab"
          className="rounded-xl bg-white/5 px-3 py-1.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/10"
        >
          📋 Host sheet
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          title="Toggle sound effects"
        >
          {soundEnabled ? "🔔 Sound on" : "🔕 Sound off"}
        </Button>
        {inGame && (
          <>
            <Button variant="ghost" size="sm" onClick={undo} disabled={!canUndo} title="Undo (U)">
              ↶ Undo
            </Button>
            <ConfirmButton
              variant="ghost"
              size="sm"
              confirmLabel="End game?"
              onConfirm={() => dispatch({ type: "RESET" })}
            >
              New game
            </ConfirmButton>
          </>
        )}
      </nav>
    </header>
  );
}
