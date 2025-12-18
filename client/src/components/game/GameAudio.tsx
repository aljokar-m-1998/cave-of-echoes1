import { useEffect, useRef, useState } from "react";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";
import { useAudio } from "@/lib/stores/useAudio";

export function GameAudio() {
  const { phase, currentLevel, playerStats, isAttacking, movementMode } = useCaveGame();
  const { isMuted, setBackgroundMusic, setHitSound, setSuccessSound, playHit, playSuccess } = useAudio();
  
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const [lastOxygenWarning, setLastOxygenWarning] = useState(0);
  const [wasAttacking, setWasAttacking] = useState(false);
  
  useEffect(() => {
    const bgMusic = new Audio("/sounds/background.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    bgMusicRef.current = bgMusic;
    setBackgroundMusic(bgMusic);
    
    const hitSound = new Audio("/sounds/hit.mp3");
    hitSound.volume = 0.5;
    setHitSound(hitSound);
    
    const successSound = new Audio("/sounds/success.mp3");
    successSound.volume = 0.5;
    setSuccessSound(successSound);
    
    return () => {
      bgMusic.pause();
      bgMusic.src = "";
    };
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);
  
  useEffect(() => {
    const bgMusic = bgMusicRef.current;
    if (!bgMusic) return;
    
    if (phase === "playing" && !isMuted) {
      bgMusic.play().catch(() => {});
    } else {
      bgMusic.pause();
    }
  }, [phase, isMuted]);
  
  useEffect(() => {
    if (isAttacking && !wasAttacking) {
      playHit();
    }
    setWasAttacking(isAttacking);
  }, [isAttacking, wasAttacking, playHit]);
  
  useEffect(() => {
    const levelData = LEVELS[currentLevel - 1];
    if (!levelData?.isUnderwater) return;
    
    const now = Date.now();
    if (playerStats.oxygen < 30 && now - lastOxygenWarning > 5000) {
      setLastOxygenWarning(now);
    }
  }, [playerStats.oxygen, currentLevel, lastOxygenWarning]);
  
  useEffect(() => {
    if (phase === "levelComplete" || phase === "victory") {
      playSuccess();
    }
  }, [phase, playSuccess]);
  
  return null;
}

export function SoundToggle() {
  const { isMuted, toggleMute } = useAudio();
  
  return (
    <button
      onClick={toggleMute}
      className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gray-800/80 p-2 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors"
      title={isMuted ? "Unmute" : "Mute"}
    >
      <span className="text-xl">{isMuted ? "🔇" : "🔊"}</span>
    </button>
  );
}
