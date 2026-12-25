"use client";

import { TEAM_COLORS } from "@/components/stage/teamColors";
import type { PhoneMode } from "@/lib/buzzer/phoneMode";
import type { TeamId } from "@/lib/game/types";

interface BigBuzzerProps {
  team: TeamId;
  mode: PhoneMode;
  /** Bumped on each too-early tap, to replay the shake. */
  notYet: number;
  onPress: () => void;
}

const LABELS: Record<PhoneMode["kind"], string> = {
  offline: "…",
  waitingForHost: "🎄",
  lobby: "🎄",
  paused: "⏸",
  lightning: "⚡",
  gameOver: "🏆",
  board: "★",
  faceoffDecided: "🏁",
  answering: "🎤",
  closed: "WAIT",
  open: "BUZZ!",
  pressed: "✓",
  won: "FIRST!",
  lost: "😅",
};

/** The arcade-style buzzer: a gold bezel around a glossy dome in the family's color. */
export function BigBuzzer({ team, mode, notYet, onPress }: BigBuzzerProps) {
  const colors = TEAM_COLORS[team];
  const live = mode.kind === "open";
  const won = mode.kind === "won";
  const dim = !live && !won && mode.kind !== "pressed";

  return (
    <button
      type="button"
      // Pointer-down, not click: a buzzer should fire the instant a finger lands.
      onPointerDown={(event) => {
        event.preventDefault();
        onPress();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPress();
        }
      }}
      aria-label={live ? "Buzz in" : `Buzzer: ${LABELS[mode.kind]}`}
      className="group relative aspect-square w-[min(80vw,52dvh)] touch-none rounded-full outline-none"
    >
      {live && (
        <>
          <span className="animate-buzz-ring absolute inset-0 rounded-full ring-[10px] ring-bulb-300" />
          <span className="animate-buzz-ring absolute inset-0 rounded-full ring-[10px] ring-bulb-300 [animation-delay:0.7s]" />
        </>
      )}

      {/* Gold bezel */}
      <span
        key={notYet}
        className={`absolute inset-0 rounded-full bg-gradient-to-b from-bulb-300 via-bulb-400 to-bulb-500 p-[6%] shadow-[0_14px_0_#a77408,0_20px_40px_rgb(0_0_0/0.5)] transition duration-300 ${
          live || won ? colors.glow : ""
        } ${dim ? "opacity-55 saturate-50" : ""} ${notYet > 0 ? "animate-shake" : ""}`}
      >
        {/* Dome */}
        <span
          className={`relative flex size-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-b ${colors.button} shadow-[inset_0_-14px_30px_rgb(0_0_0/0.45),inset_0_6px_12px_rgb(255_255_255/0.35)] transition-transform duration-75 group-active:translate-y-[3%] group-active:scale-[0.97] ${
            mode.kind === "pressed" ? "translate-y-[3%] scale-[0.97]" : ""
          }`}
        >
          {/* Glossy highlight */}
          <span className="absolute top-[7%] right-[20%] left-[20%] h-[28%] rounded-[50%] bg-gradient-to-b from-white/45 to-white/0" />
          <span
            className={`font-display relative text-cream [text-shadow:0_4px_0_rgb(0_0_0/0.3)] ${
              LABELS[mode.kind].length > 3 ? "text-[min(15vw,10dvh)]" : "text-[min(22vw,14dvh)]"
            } ${won ? "animate-pop-in" : ""}`}
          >
            {LABELS[mode.kind]}
          </span>
        </span>
      </span>
    </button>
  );
}
