"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { useGame } from "./GameProvider";
import { MarqueeSign } from "@/components/stage/MarqueeSign";

export function TopBar() {
  const { state, dispatch, canUndo, undo, soundEnabled, toggleSound, tvScreens } = useGame();
  const inGame = state.phase !== "setup";

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
      {inGame ? <MarqueeSign /> : <span />}

      <nav className="flex items-center gap-2" aria-label="Game controls">
        <TvStatus tvScreens={tvScreens} />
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

/** Shows whether a TV window is following the game, or a link to open one. */
function TvStatus({ tvScreens }: { tvScreens: number }) {
  if (tvScreens > 0) {
    return (
      <span className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-bold text-evergreen-500">
        <span className="size-2.5 rounded-full bg-evergreen-500 shadow-[0_0_8px_var(--color-evergreen-500)]" />
        TV connected
      </span>
    );
  }
  return (
    <Link
      href="/tv"
      target="_blank"
      title="Open the TV screen in a new window, then share it to the TV"
      className="flex items-center gap-2 rounded-xl bg-cherry-600/20 px-3 py-1.5 text-sm font-bold text-cherry-500 ring-1 ring-cherry-500/50 transition hover:bg-cherry-600/30"
    >
      <span className="size-2.5 rounded-full bg-cherry-500" />
      No TV · open /tv
    </Link>
  );
}
