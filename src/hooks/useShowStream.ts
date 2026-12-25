"use client";

import { useEffect, useState } from "react";
import type { TeamId } from "@/lib/game/types";
import type { BuzzerMessage, StageMessage, StreamMessage } from "@/lib/show/messages";

interface Feed<T extends StreamMessage> {
  /** The latest message, or null before the first one arrives. */
  message: T | null;
  /** Add to `Date.now()` to get the server's clock, which the lightning timer runs on. */
  clockOffsetMs: number;
  /** False while the connection to the server is down (EventSource retries on its own). */
  connected: boolean;
}

function useShowStream<T extends StreamMessage>(query: string, kind: T["kind"]): Feed<T> {
  const [feed, setFeed] = useState<Feed<T>>({ message: null, clockOffsetMs: 0, connected: true });

  useEffect(() => {
    const source = new EventSource(`/api/show?${query}`);
    source.onopen = () => setFeed((current) => ({ ...current, connected: true }));
    source.onerror = () => setFeed((current) => ({ ...current, connected: false }));
    source.onmessage = (event: MessageEvent<string>) => {
      try {
        const message = JSON.parse(event.data) as T;
        if (message.kind !== kind) return;
        setFeed({ message, clockOffsetMs: message.serverTime - Date.now(), connected: true });
      } catch {
        // Ignore a malformed message; the next one replaces it.
      }
    };
    return () => source.close();
  }, [query, kind]);

  return feed;
}

/** The full show, for the host, the TV and the answer sheet. */
export function useStageStream(role: "host" | "tv" | "viewer"): Feed<StageMessage> {
  return useShowStream<StageMessage>(`role=${role}`, "stage");
}

/** A team's phone: scores and buzzer state, without survey answers. */
export function useBuzzerStream(team: TeamId): Feed<BuzzerMessage> {
  return useShowStream<BuzzerMessage>(`role=buzzer&team=${team}`, "buzzer");
}
