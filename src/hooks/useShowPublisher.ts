"use client";

import { useEffect, useRef } from "react";
import type { ShowState } from "@/lib/show/types";

const ENDPOINT = "/api/show";
/** Re-send regularly so a restarted server catches up. Unchanged heartbeats aren't re-broadcast. */
const HEARTBEAT_MS = 3_000;

/** Host side: sends the show to the local server whenever it changes. */
export function useShowPublisher(show: ShowState | null): void {
  const latest = useRef(show);

  useEffect(() => {
    latest.current = show;
    if (show) void publish(show);
  }, [show]);

  useEffect(() => {
    const heartbeat = setInterval(() => {
      if (latest.current) void publish(latest.current);
    }, HEARTBEAT_MS);
    return () => clearInterval(heartbeat);
  }, []);
}

async function publish(show: ShowState): Promise<void> {
  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(show),
    });
  } catch {
    // Server unreachable; the heartbeat retries.
  }
}
