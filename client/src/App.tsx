import { Suspense, useEffect } from "react";
import "@fontsource/inter";

import { GameScene } from "@/components/game/GameScene";
import { GameUI } from "@/components/game/GameUI";
import { MainMenu, GameOverScreen } from "@/components/game/Menu";
import { Shop, LevelComplete } from "@/components/game/Shop";
import { VictoryScreen } from "@/components/game/VictoryScreen";
import { GameAudio, SoundToggle } from "@/components/game/GameAudio";
import { useCaveGame } from "@/lib/stores/useCaveGame";

function LoadingScreen() {
  return (
    <div className="absolute inset-0 bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
        <p className="text-white text-xl">Loading Cave of Echoes...</p>
      </div>
    </div>
  );
}

function App() {
  const { phase } = useCaveGame();

  useEffect(() => {
    console.log("Cave of Echoes initialized");
    console.log("Current phase:", phase);
  }, [phase]);

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-black">
      <Suspense fallback={<LoadingScreen />}>
        <MainMenu />
        <GameScene />
        <GameUI />
        <LevelComplete />
        <Shop />
        <GameOverScreen />
        <VictoryScreen />
        <GameAudio />
        <SoundToggle />
      </Suspense>
    </div>
  );
}

export default App;
