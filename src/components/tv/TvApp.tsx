"use client";

import { useState } from "react";
import { FinalScores } from "@/components/stage/FinalScores";
import { LightningBoard } from "@/components/stage/LightningBoard";
import { LightningHeader } from "@/components/stage/LightningHeader";
import { MarqueeSign } from "@/components/stage/MarqueeSign";
import { RoundStage } from "@/components/stage/RoundStage";
import { StrikeIndicator, StrikeOverlay } from "@/components/stage/StrikeOverlay";
import { TimerDisplay } from "@/components/stage/TimerDisplay";
import { useCountdown } from "@/hooks/useCountdown";
import { useGameSounds } from "@/hooks/useGameSounds";
import { useShowSubscription } from "@/hooks/useShowSubscription";
import { useTimerSounds } from "@/hooks/useTimerSounds";
import { MAX_STRIKES } from "@/lib/game/rules";
import { unlockAudio } from "@/lib/sound";
import type { ShowState } from "@/lib/show/types";

/**
 * The audience screen. Display-only: it follows whatever the host page publishes
 * and plays the sound effects.
 */
export function TvApp() {
  const feed = useShowSubscription("tv");
  const show = feed?.show ?? null;
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <TvSplash>
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            setStarted(true);
          }}
          className="font-display animate-twinkle rounded-full bg-bulb-400 px-8 py-4 text-2xl text-navy-950 shadow-[0_0_40px_rgb(255_207_74/0.5)] transition hover:bg-bulb-300"
        >
          ▶ Click to start the TV
        </button>
        <p className="max-w-md text-cream/60">
          One click lets this window play sound. Then press Ctrl ⌘ F for full screen.
        </p>
      </TvSplash>
    );
  }

  if (!show || show.game.phase === "setup") {
    return (
      <TvSplash>
        <p className="font-display animate-twinkle text-2xl tracking-widest text-bulb-300">
          The show starts soon…
        </p>
        {!show && <p className="text-cream/50">Waiting for the host to open /host.</p>}
      </TvSplash>
    );
  }

  return <TvShow show={show} clockOffsetMs={feed?.clockOffsetMs ?? 0} />;
}

interface TvProps {
  show: ShowState;
  clockOffsetMs: number;
}

function TvShow({ show, clockOffsetMs }: TvProps) {
  const { game, soundEnabled } = show;
  useGameSounds(game, soundEnabled);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-4 px-6 py-6">
      <div className="flex justify-center">
        <MarqueeSign />
      </div>
      <TvPhase show={show} clockOffsetMs={clockOffsetMs} />
    </main>
  );
}

function TvPhase({ show, clockOffsetMs }: TvProps) {
  const { game } = show;
  switch (game.phase) {
    case "round": {
      const round = game.round!;
      return (
        <>
          <RoundStage
            round={round}
            survey={game.surveys[round.index]}
            teams={game.teams}
            roundCount={game.surveys.length}
          />
          <div className="flex justify-center">
            <StrikeIndicator strikes={round.strikes} max={MAX_STRIKES} />
          </div>
          <StrikeOverlay flash={round.strikeFlash} />
        </>
      );
    }
    case "lightning":
      return <TvLightning show={show} clockOffsetMs={clockOffsetMs} />;
    case "gameOver":
      return (
        <div className="flex flex-1 items-center justify-center">
          <FinalScores game={game} />
        </div>
      );
    case "setup":
      return null;
  }
}

function TvLightning({ show, clockOffsetMs }: TvProps) {
  const { game } = show;
  const lightning = game.lightning!;
  const player = lightning.activePlayer;
  const { remaining, running } = useCountdown(show.timer, clockOffsetMs);
  useTimerSounds(remaining, running, show.soundEnabled);

  return (
    <div className="flex flex-col gap-5">
      <LightningHeader game={game} lightning={lightning} />
      <div className="flex items-center justify-center gap-6">
        <p className="font-display text-3xl">Player {player + 1}</p>
        <TimerDisplay remaining={remaining} size="lg" />
      </div>
      <LightningBoard
        lightning={lightning}
        hiddenPlayer={player === 1 && !show.showPlayerOne ? 0 : null}
      />
    </div>
  );
}

function TvSplash({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <MarqueeSign size="lg" />
      {children}
    </main>
  );
}
