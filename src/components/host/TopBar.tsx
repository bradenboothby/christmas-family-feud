"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ConnectionStatus } from "./ConnectionStatus";
import { useGame } from "./GameProvider";
import { DemoBadge } from "@/components/stage/DemoBadge";
import { MarqueeSign } from "@/components/stage/MarqueeSign";

export function TopBar() {
  const { state, dispatch, canUndo, undo, soundEnabled, toggleSound } = useGame();
  const inGame = state.phase !== "setup";

  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
      {inGame ? (
        <div className="flex items-center gap-3">
          <MarqueeSign />
          {state.settings.demoMode && <DemoBadge />}
        </div>
      ) : (
        <span />
      )}

      <nav className="flex flex-wrap items-center justify-end gap-2" aria-label="Game controls">
        <ConnectionStatus />
        <Link
          href="/host/sheet"
          target="_blank"
          title="Open the printable answer sheet in a new tab"
          className="rounded-xl bg-white/5 px-3 py-1.5 text-sm font-bold ring-1 ring-white/15 transition hover:bg-white/10"
        >
          📋 Answer sheet
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          title="Sound effects play on the TV screen"
        >
          {soundEnabled ? "🔔 TV sound on" : "🔕 TV sound off"}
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
