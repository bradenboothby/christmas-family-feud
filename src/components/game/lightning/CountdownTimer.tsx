"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { sounds } from "@/lib/sound";

const WARNING_SECONDS = 5;

interface CountdownTimerProps {
  seconds: number;
  soundEnabled: boolean;
}

/** Remount with a new `key` to reset. */
export function CountdownTimer({ seconds, soundEnabled }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timeout = setTimeout(() => {
      const next = remaining - 1;
      setRemaining(next);
      if (next === 0) setRunning(false);
      if (soundEnabled) {
        if (next === 0) sounds.strike();
        else if (next <= WARNING_SECONDS) sounds.tick();
      }
    }, 1000);
    return () => clearTimeout(timeout);
  }, [running, remaining, soundEnabled]);

  const urgent = remaining <= WARNING_SECONDS;

  return (
    <div className="flex items-center gap-3">
      <span
        className={`font-display w-20 rounded-2xl py-2 text-center text-4xl tabular-nums ring-2 ${
          urgent
            ? "bg-cherry-600 text-cream ring-bulb-400"
            : "bg-navy-950 text-bulb-300 ring-bulb-500/60"
        }`}
        role="timer"
        aria-live="off"
      >
        {remaining}
      </span>
      <div className="flex flex-col gap-1.5">
        <Button
          size="sm"
          variant={running ? "ghost" : "primary"}
          onClick={() => setRunning((r) => !r)}
          disabled={remaining === 0}
        >
          {running ? "Pause" : "Start clock"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setRunning(false);
            setRemaining(seconds);
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
