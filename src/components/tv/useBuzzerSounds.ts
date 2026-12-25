"use client";

import { useEffect, useRef } from "react";
import type { BuzzerState } from "@/lib/buzzer/buzzer";
import { sounds } from "@/lib/sound";

/** A sleigh-bell run when the buzzers open and a "ba-ding!" when a family rings in. */
export function useBuzzerSounds(buzzer: BuzzerState, enabled: boolean) {
  const previous = useRef(buzzer);

  useEffect(() => {
    const before = previous.current;
    previous.current = buzzer;
    if (!enabled || before === buzzer) return;

    const newSession = buzzer.session !== before.session;
    if (buzzer.status === "open" && (newSession || before.status !== "open")) {
      sounds.buzzersOpen();
    }
    if (buzzer.status === "locked" && (newSession || before.status !== "locked")) {
      sounds.buzzIn();
    }
  }, [buzzer, enabled]);
}
