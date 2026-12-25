"use client";

import { FinalScores } from "@/components/stage/FinalScores";
import { Button } from "@/components/ui/Button";
import { useGame } from "./GameProvider";

export function GameOverScreen() {
  const { state, dispatch } = useGame();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 py-10">
      <FinalScores game={state} />
      <Button size="lg" onClick={() => dispatch({ type: "RESET" })}>
        🎅 Play again
      </Button>
    </div>
  );
}
