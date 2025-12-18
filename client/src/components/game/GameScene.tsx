import { Suspense, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Stats } from "@react-three/drei";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";
import { Player, Controls } from "./Player";
import { CaveEnvironment } from "./CaveEnvironment";
import { Enemies } from "./Enemies";
import { NPCs } from "./NPCs";
import { Puzzles } from "./Puzzles";
import * as THREE from "three";

const keyMap = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.back, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.left, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.right, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.jump, keys: ["Space"] },
  { name: Controls.sprint, keys: ["ShiftLeft", "ShiftRight"] },
  { name: Controls.stealth, keys: ["ControlLeft", "ControlRight"] },
  { name: Controls.lightAttack, keys: ["KeyJ"] },
  { name: Controls.heavyAttack, keys: ["KeyK"] },
  { name: Controls.dodge, keys: ["Space"] },
  { name: Controls.interact, keys: ["KeyE"] },
  { name: Controls.flashlight, keys: ["KeyF"] },
];

function LevelCompletionTrigger() {
  const { phase, currentLevel, completeLevel, playerStats } = useCaveGame();
  const checkIntervalRef = useRef<number>();
  
  useEffect(() => {
    if (phase !== "playing") return;
    
    const levelData = LEVELS[currentLevel - 1];
    
    checkIntervalRef.current = window.setInterval(() => {
      const playerZ = 0;
      
      if (playerZ < -15) {
        if (levelData?.enemies.length === 0 || true) {
          completeLevel();
        }
      }
    }, 500);
    
    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [phase, currentLevel, completeLevel]);
  
  return null;
}

function LoadingFallback() {
  return (
    <mesh position={[0, 1, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#666666" />
    </mesh>
  );
}

export function GameScene() {
  const { phase, currentLevel } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  if (phase !== "playing" && phase !== "paused") return null;
  
  const bgColor = levelData?.isUnderwater 
    ? "#0a1520" 
    : levelData?.hasDarkness 
      ? "#050505" 
      : "#1a1a2a";
  
  return (
    <div className="absolute inset-0">
      <KeyboardControls map={keyMap}>
        <Canvas
          shadows
          camera={{
            position: [0, 1.5, 5],
            fov: 75,
            near: 0.1,
            far: 100,
          }}
          gl={{
            antialias: true,
            powerPreference: "default",
            alpha: false,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(new THREE.Color(bgColor));
          }}
        >
          <color attach="background" args={[bgColor]} />
          
          <Suspense fallback={<LoadingFallback />}>
            <CaveEnvironment />
            <Player position={[0, 1, 10]} />
            <Enemies />
            <NPCs />
            <Puzzles />
          </Suspense>
          
          <LevelCompletionTrigger />
        </Canvas>
      </KeyboardControls>
    </div>
  );
}
