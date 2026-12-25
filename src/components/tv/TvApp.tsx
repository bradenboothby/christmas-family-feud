"use client";

import { useState } from "react";
import { BuzzerBanner } from "@/components/stage/BuzzerBanner";
import { DemoBadge } from "@/components/stage/DemoBadge";
import { FinalScores } from "@/components/stage/FinalScores";
import { JoinCodes } from "@/components/stage/JoinCodes";
import { LightningBoard } from "@/components/stage/LightningBoard";
import { LightningHeader } from "@/components/stage/LightningHeader";
import { MarqueeSign } from "@/components/stage/MarqueeSign";
import { PauseCard } from "@/components/stage/PauseCard";
import { RoundStage } from "@/components/stage/RoundStage";
import { StrikeIndicator, StrikeOverlay } from "@/components/stage/StrikeOverlay";
import { TimerDisplay } from "@/components/stage/TimerDisplay";
import { useCountdown } from "@/hooks/useCountdown";
import { useGameSounds } from "@/hooks/useGameSounds";
import { useStageStream } from "@/hooks/useShowStream";
import { useTimerSounds } from "@/hooks/useTimerSounds";
import { MAX_STRIKES } from "@/lib/game/rules";
import type { StageMessage } from "@/lib/show/messages";
import { unlockAudio } from "@/lib/sound";
import type { ShowState } from "@/lib/show/types";
import { BuzzOverlay } from "./BuzzOverlay";
import { useBuzzerSounds } from "./useBuzzerSounds";

/**
 * The audience screen. Display-only: it follows whatever the host page publishes,
 * shows who buzzed in, and plays the sound effects.
 */
export function TvApp() {
  const feed = useStageStream("tv");
  const [started, setStarted] = useState(false);
  const message = feed.message;
  const show = message?.show ?? null;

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

  if (!message || !show || show.game.phase === "setup") {
    return (
      <TvSplash>
        <p className="font-display animate-twinkle text-2xl tracking-widest text-bulb-300">
          {show ? "Grab a buzzer — the show starts soon!" : "Waiting for the host…"}
        </p>
        {message && (
          <JoinCodes teams={show?.game.teams ?? null} connections={message.connections} />
        )}
      </TvSplash>
    );
  }

  return <TvShow message={message} show={show} clockOffsetMs={feed.clockOffsetMs} />;
}

interface TvProps {
  message: StageMessage;
  show: ShowState;
  clockOffsetMs: number;
}

function TvShow({ message, show, clockOffsetMs }: TvProps) {
  const { game, soundEnabled } = show;
  const { buzzer, pause, connections } = message;
  useGameSounds(game, soundEnabled);
  useBuzzerSounds(buzzer, soundEnabled);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-4 px-6 py-6">
      <div className="flex flex-col items-center gap-2">
        <MarqueeSign />
        {game.settings.demoMode && <DemoBadge />}
      </div>
      <TvPhase message={message} show={show} clockOffsetMs={clockOffsetMs} />

      {show.showJoinCodes && !pause.paused && (
        <div className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-navy-950/90 p-6 backdrop-blur-sm">
          <p className="font-display text-4xl text-bulb-300">Grab a buzzer!</p>
          <JoinCodes teams={game.teams} connections={connections} />
        </div>
      )}
      {pause.paused && <PauseCard missing={pause.missing} teams={game.teams} />}
    </main>
  );
}

function TvPhase({ message, show, clockOffsetMs }: TvProps) {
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
            banner={<BuzzerBanner buzzer={message.buzzer} round={round} teams={game.teams} />}
          />
          <div className="flex justify-center">
            <StrikeIndicator strikes={round.strikes} max={MAX_STRIKES} />
          </div>
          <StrikeOverlay flash={round.strikeFlash} />
          <BuzzOverlay buzzer={message.buzzer} teams={game.teams} />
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

function TvLightning({ show, clockOffsetMs }: { show: ShowState; clockOffsetMs: number }) {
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
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-10 text-center">
      <MarqueeSign size="lg" />
      {children}
    </main>
  );
}
