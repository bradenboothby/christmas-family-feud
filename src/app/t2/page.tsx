import type { Metadata, Viewport } from "next";
import { BuzzerApp } from "@/components/buzzer/BuzzerApp";
import { TEAM_COLORS } from "@/components/stage/teamColors";

export const metadata: Metadata = {
  title: "Team 2 Buzzer · The Merry Survey",
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: TEAM_COLORS.b.hex,
  viewportFit: "cover",
};

export default function Team2BuzzerPage() {
  return <BuzzerApp team="b" />;
}
