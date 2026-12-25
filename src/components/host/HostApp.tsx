"use client";

import type { GamePhase } from "@/lib/game/types";
import { PauseCard } from "@/components/stage/PauseCard";
import { Button } from "@/components/ui/Button";
import { GameOverScreen } from "./GameOverScreen";
import { useGame } from "./GameProvider";
import { LightningScreen } from "./lightning/LightningScreen";
import { RoundScreen } from "./round/RoundScreen";
import { SetupScreen } from "./SetupScreen";
import { TopBar } from "./TopBar";

export function HostApp() {
  const { state, hydrated, pause, continueWithoutMissing, serverConnected } = useGame();

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 sm:px-6">
        {hydrated && <PhaseScreen phase={state.phase} />}
      </main>

      {hydrated && pause.paused && (
        <PauseCard missing={pause.missing} teams={state.teams}>
          {serverConnected ? (
            <>
              <p className="text-sm text-cream/60">
                Buzzers and the lightning clock are on hold. Everything resumes on its own when
                they&apos;re back.
              </p>
              <Button variant="ghost" onClick={continueWithoutMissing}>
                Continue without them
              </Button>
            </>
          ) : (
            <p className="text-sm text-cream/60">
              This page can&apos;t reach the game server. Is <code>npm run dev</code> still running
              on the Mac?
            </p>
          )}
        </PauseCard>
      )}
    </div>
  );
}

function PhaseScreen({ phase }: { phase: GamePhase }) {
  switch (phase) {
    case "setup":
      return <SetupScreen />;
    case "round":
      return <RoundScreen />;
    case "lightning":
      return <LightningScreen />;
    case "gameOver":
      return <GameOverScreen />;
  }
}
