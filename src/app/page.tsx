import { Game } from "@/components/game/Game";
import { GameProvider } from "@/components/game/GameProvider";

export default function Home() {
  return (
    <GameProvider>
      <Game />
    </GameProvider>
  );
}
