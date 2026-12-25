"use client";

import { useEffect, useRef, useState } from "react";
import type { PublishResult, ShowState } from "@/lib/show/types";

const ENDPOINT = "/api/show";
/** Re-send regularly so a TV opened later, or a restarted server, catches up. */
const HEARTBEAT_MS = 3_000;

interface PublisherStatus {
  /** Number of TV screens following the game. */
  tvScreens: number;
  /** Add to `Date.now()` to get the server's clock, which the lightning timer runs on. */
  clockOffsetMs: number;
}

/** Host side: sends the show to the server whenever it changes. */
export function useShowPublisher(show: ShowState | null): PublisherStatus {
  const [status, setStatus] = useState<PublisherStatus>({ tvScreens: 0, clockOffsetMs: 0 });
  const latest = useRef(show);

  useEffect(() => {
    latest.current = show;
    if (show) void publish(show, setStatus);
  }, [show]);

  useEffect(() => {
    const heartbeat = setInterval(() => {
      if (latest.current) void publish(latest.current, setStatus);
    }, HEARTBEAT_MS);
    return () => clearInterval(heartbeat);
  }, []);

  return status;
}

async function publish(show: ShowState, onStatus: (status: PublisherStatus) => void) {
  const sentAt = Date.now();
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(show),
    });
    if (!response.ok) return;
    const result = (await response.json()) as PublishResult;
    // Assume the server read its clock halfway through the round trip.
    const midpoint = (sentAt + Date.now()) / 2;
    onStatus({ tvScreens: result.tvScreens, clockOffsetMs: result.serverTime - midpoint });
  } catch {
    onStatus({ tvScreens: 0, clockOffsetMs: 0 }); // server unreachable; the heartbeat retries
  }
}
