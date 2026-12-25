"use client";

import { useState } from "react";
import type { TeamId } from "@/lib/game/types";
import { loadDeviceId, savePlayerName } from "@/lib/storage";
import { unlockAudio } from "@/lib/sound";
import { useBuzzerStream } from "@/hooks/useShowStream";
import { BuzzerScreen } from "./BuzzerScreen";
import { JoinScreen } from "./JoinScreen";

export interface Player {
  name: string | null;
  deviceId: string;
}

/** A team's phone buzzer: join with an optional name, then tap to ring in. */
export function BuzzerApp({ team }: { team: TeamId }) {
  const feed = useBuzzerStream(team);
  const [player, setPlayer] = useState<Player | null>(null);

  if (!player) {
    return (
      <JoinScreen
        team={team}
        view={feed.message?.view ?? null}
        onJoin={(name) => {
          unlockAudio(); // this tap is what lets the phone play sounds later
          savePlayerName(name);
          setPlayer({ name: name.trim() || null, deviceId: loadDeviceId() });
        }}
      />
    );
  }

  return <BuzzerScreen team={team} feed={feed} player={player} onRename={() => setPlayer(null)} />;
}
