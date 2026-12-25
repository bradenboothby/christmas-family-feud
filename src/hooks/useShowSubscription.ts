"use client";

import { useEffect, useState } from "react";
import type { ViewerRole } from "@/lib/show/store";
import { isShowState, type ShowState } from "@/lib/show/types";

export interface ShowFeed {
  show: ShowState;
  /** Add to `Date.now()` to get the server's clock, which the lightning timer runs on. */
  clockOffsetMs: number;
}

/**
 * Viewer side: follows the show the host publishes, through the local server.
 * Works from any device on the network. EventSource reconnects on its own if
 * the connection drops.
 */
export function useShowSubscription(role: ViewerRole): ShowFeed | null {
  const [feed, setFeed] = useState<ShowFeed | null>(null);

  useEffect(() => {
    const source = new EventSource(`/api/show?role=${role}`);
    source.onmessage = (event: MessageEvent<string>) => {
      try {
        const parsed = JSON.parse(event.data) as { show?: unknown; serverTime?: unknown };
        if (!isShowState(parsed.show) || typeof parsed.serverTime !== "number") return;
        setFeed({ show: parsed.show, clockOffsetMs: parsed.serverTime - Date.now() });
      } catch {
        // Ignore a malformed message; the next one replaces it.
      }
    };
    return () => source.close();
  }, [role]);

  return feed;
}
