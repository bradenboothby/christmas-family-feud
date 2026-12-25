import type { TeamId } from "@/lib/game/types";

interface TeamColors {
  podium: string;
  dot: string;
  /** Solid page background for the team's buzzer phone. */
  screen: string;
  /** The big round buzzer button. */
  button: string;
  /** Glow around the buzzer and the TV's ring-in banner. */
  glow: string;
  /** Browser chrome color on phones. */
  hex: string;
}

/** Each family has its own Christmas color: red for family 1, green for family 2. */
export const TEAM_COLORS: Record<TeamId, TeamColors> = {
  a: {
    podium: "from-cherry-500 to-cherry-700",
    dot: "bg-cherry-500",
    screen: "from-cherry-700 via-[#4a0612] to-navy-950",
    button: "from-cherry-500 via-cherry-600 to-cherry-700",
    glow: "shadow-[0_0_80px_20px_rgb(232_56_79/0.55)]",
    hex: "#8f0d22",
  },
  b: {
    podium: "from-evergreen-500 to-evergreen-700",
    dot: "bg-evergreen-500",
    screen: "from-evergreen-700 via-[#06331c] to-navy-950",
    button: "from-evergreen-500 via-evergreen-600 to-evergreen-700",
    glow: "shadow-[0_0_80px_20px_rgb(34_160_93/0.55)]",
    hex: "#0f5e35",
  },
};
