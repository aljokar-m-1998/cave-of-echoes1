import { useCaveGame } from "@/lib/stores/useCaveGame";
import { useIsMobile } from "@/hooks/use-is-mobile";

export function MainMenu() {
  const { startGame, phase } = useCaveGame();
  const isMobile = useIsMobile();
  
  if (phase !== "menu") return null;
  
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-800 to-black flex flex-col items-center justify-center">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-400/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>
      
      <div className="relative z-10 text-center px-4">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-2 tracking-wider">
          CAVE OF
        </h1>
        <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 mb-8">
          ECHOES
        </h1>
        
        <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-md mx-auto">
          A mysterious cave system awaits. Explore, survive, and uncover its secrets.
        </p>
        
        <button
          onClick={startGame}
          className="group relative px-12 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl font-bold rounded-lg hover:from-blue-500 hover:to-purple-500 transition-all duration-300 transform hover:scale-105"
        >
          <span className="relative z-10">Start Adventure</span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-lg blur opacity-50 group-hover:opacity-75 transition-opacity" />
        </button>
        
        <div className="mt-12 text-gray-500 text-sm">
          {isMobile ? (
            <p>Tap to interact | Use on-screen controls to move</p>
          ) : (
            <p>Click to lock mouse | WASD to move | Click anywhere to start</p>
          )}
        </div>
        
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-gray-600 text-xs">
          <span>20 Levels</span>
          <span>•</span>
          <span>Multiple Enemies</span>
          <span>•</span>
          <span>Puzzles</span>
          <span>•</span>
          <span>Boss Battles</span>
        </div>
      </div>
    </div>
  );
}

export function GameOverScreen() {
  const { phase, currentLevel, restartGame, startGame } = useCaveGame();
  
  if (phase !== "gameOver") return null;
  
  return (
    <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center">
      <div className="text-center px-4">
        <h1 className="text-5xl font-bold text-red-500 mb-4">GAME OVER</h1>
        <p className="text-gray-400 text-xl mb-2">You fell in the darkness...</p>
        <p className="text-gray-500 mb-8">Reached Level {currentLevel}</p>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={startGame}
            className="px-8 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-500 transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={restartGame}
            className="px-8 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
