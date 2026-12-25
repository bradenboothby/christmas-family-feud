import type { Metadata, Viewport } from "next";
import { BuzzerApp } from "@/components/buzzer/BuzzerApp";
import { TEAM_COLORS } from "@/components/stage/teamColors";

export const metadata: Metadata = {
  title: "Team 1 Buzzer · The Merry Survey",
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: TEAM_COLORS.a.hex,
  viewportFit: "cover",
};

export default function Team1BuzzerPage() {
  return <BuzzerApp team="a" />;
}
