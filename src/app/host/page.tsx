import type { Metadata } from "next";
import { GameProvider } from "@/components/host/GameProvider";
import { HostApp } from "@/components/host/HostApp";

export const metadata: Metadata = {
  title: "Host Controls · The Merry Survey",
  robots: { index: false },
};

export default function HostPage() {
  return (
    <GameProvider>
      <HostApp />
    </GameProvider>
  );
}
