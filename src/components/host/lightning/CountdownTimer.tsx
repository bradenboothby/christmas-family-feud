"use client";

import { TimerDisplay } from "@/components/stage/TimerDisplay";
import { Button } from "@/components/ui/Button";
import { useCountdown } from "@/hooks/useCountdown";
import { useGame } from "../GameProvider";

/** Host controls for the lightning clock. The TV shows the same clock. */
export function CountdownTimer() {
  const { timer, timerControls, clockOffsetMs } = useGame();
  const { remaining, running } = useCountdown(timer, clockOffsetMs);

  return (
    <div className="flex items-center gap-3">
      <TimerDisplay remaining={remaining} />
      <div className="flex flex-col gap-1.5">
        <Button
          size="sm"
          variant={running ? "ghost" : "primary"}
          onClick={running ? timerControls.pause : timerControls.start}
          disabled={remaining === 0}
        >
          {running ? "Pause" : "Start clock"}
        </Button>
        <Button size="sm" variant="ghost" onClick={timerControls.reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}
