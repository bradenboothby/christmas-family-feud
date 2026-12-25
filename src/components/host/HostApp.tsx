"use client";

import type { GamePhase } from "@/lib/game/types";
import { GameOverScreen } from "./GameOverScreen";
import { useGame } from "./GameProvider";
import { LightningScreen } from "./lightning/LightningScreen";
import { RoundScreen } from "./round/RoundScreen";
import { SetupScreen } from "./SetupScreen";
import { TopBar } from "./TopBar";

export function HostApp() {
  const { state, hydrated } = useGame();

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 sm:px-6">
        {hydrated && <PhaseScreen phase={state.phase} />}
      </main>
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
