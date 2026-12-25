"use client";

import { useState } from "react";
import { useBuzzerStream } from "@/hooks/useShowStream";
import type { TeamId } from "@/lib/game/types";
import { unlockAudio } from "@/lib/sound";
import { loadDeviceId } from "@/lib/storage";
import { BuzzerScreen } from "./BuzzerScreen";
import { JoinScreen } from "./JoinScreen";

/** A family's phone buzzer: tap to join, then tap to ring in. */
export function BuzzerApp({ team }: { team: TeamId }) {
  const feed = useBuzzerStream(team);
  const [deviceId, setDeviceId] = useState<string | null>(null);

  if (!deviceId) {
    return (
      <JoinScreen
        team={team}
        view={feed.message?.view ?? null}
        onJoin={() => {
          unlockAudio(); // this tap is what lets the phone play sounds later
          setDeviceId(loadDeviceId());
        }}
      />
    );
  }

  return <BuzzerScreen team={team} feed={feed} deviceId={deviceId} />;
}
