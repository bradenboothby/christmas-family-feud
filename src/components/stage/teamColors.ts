import type { TeamId } from "@/lib/game/types";

/** Each family has its own Christmas color: red for family 1, green for family 2. */
export const TEAM_COLORS: Record<TeamId, { podium: string; dot: string }> = {
  a: { podium: "from-cherry-500 to-cherry-700", dot: "bg-cherry-500" },
  b: { podium: "from-evergreen-500 to-evergreen-700", dot: "bg-evergreen-500" },
};
