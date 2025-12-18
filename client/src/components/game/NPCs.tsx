import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";
import { PlayerPositionRef } from "@/lib/stores/usePlayerPosition";

interface NPCProps {
  position: [number, number, number];
  type: string;
}

function LostDiver({ position }: NPCProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const { queueDialogue, phase } = useCaveGame();
  
  useFrame(() => {
    if (!meshRef.current || phase !== "playing") return;
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (dist < 3 && !hasInteracted) {
      setHasInteracted(true);
      queueDialogue([
        "Another explorer? I thought I was alone...",
        "I've been down here for days. Maybe weeks.",
        "The cave keeps changing. Paths I knew are gone now.",
        "If you find an oxygen tank... please, leave it for me.",
        "Don't trust the voices in the dark.",
      ]);
    }
    
    meshRef.current.lookAt(playerPos);
  });
  
  return (
    <group ref={meshRef} position={position}>
      <mesh position={[0, 0.9, 0]}>
        <capsuleGeometry args={[0.3, 1, 8, 16]} />
        <meshStandardMaterial color="#334455" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.25]} />
        <meshStandardMaterial color="#ffccaa" />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.3]} />
        <meshStandardMaterial color="#223344" transparent opacity={0.8} />
      </mesh>
      <pointLight color="#88aaff" intensity={0.5} distance={5} />
    </group>
  );
}

function CaveSpirit({ position }: NPCProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const { queueDialogue, phase, currentLevel } = useCaveGame();
  
  useFrame((state) => {
    if (!meshRef.current || phase !== "playing") return;
    
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.3;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    
    const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.1;
    meshRef.current.scale.setScalar(scale);
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (dist < 4 && !hasInteracted) {
      setHasInteracted(true);
      
      const dialogues: Record<number, string[]> = {
        8: [
          "The path ahead is not straight...",
          "Follow the faint glow.",
          "The symbols speak to those who listen.",
        ],
        17: [
          "The cave shifts, but the heart remains still.",
          "Not every door needs a key.",
          "Some need a sacrifice.",
        ],
        20: [
          "You have come far, seeker.",
          "The heart of echoes awaits.",
          "Your journey ends... and begins.",
        ],
      };
      
      queueDialogue(dialogues[currentLevel] || [
        "Silence can save you...",
        "...and doom you.",
      ]);
    }
  });
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial 
          color="#aaddff"
          emissive="#88ccff"
          emissiveIntensity={0.8}
          transparent
          opacity={0.6}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.7, 16, 16]} />
        <meshStandardMaterial 
          color="#88ccff"
          transparent
          opacity={0.2}
        />
      </mesh>
      <pointLight color="#88ccff" intensity={2} distance={10} />
    </group>
  );
}

function Whisperer({ position }: NPCProps) {
  const [hasWhispered, setHasWhispered] = useState(false);
  const [whisperTimer, setWhisperTimer] = useState(0);
  
  const { showDialogue, phase } = useCaveGame();
  
  const whispers = [
    "You are not alone in this darkness...",
    "The oxygen will not save you.",
    "I can hear your heartbeat.",
    "Running will not save you.",
    "Why did you stop?",
  ];
  
  useFrame((state, delta) => {
    if (phase !== "playing") return;
    
    setWhisperTimer((t) => t + delta);
    
    if (whisperTimer > 8 && !hasWhispered) {
      setHasWhispered(true);
      const randomWhisper = whispers[Math.floor(Math.random() * whispers.length)];
      showDialogue(randomWhisper);
      
      setTimeout(() => {
        setHasWhispered(false);
        setWhisperTimer(0);
      }, 5000);
    }
  });
  
  return null;
}

function EchoChild({ position }: NPCProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [hasAppeared, setHasAppeared] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  
  const { queueDialogue, phase } = useCaveGame();
  
  useFrame((state) => {
    if (!meshRef.current || phase !== "playing") return;
    
    const time = state.clock.elapsedTime;
    
    if (!hasAppeared && time > 5) {
      setHasAppeared(true);
      setIsVisible(true);
      queueDialogue([
        "Why are you running?",
        "He is behind you.",
        "Don't look back.",
      ]);
      
      setTimeout(() => setIsVisible(false), 10000);
    }
    
    if (isVisible) {
      meshRef.current.position.y = position[1] + Math.sin(time * 2) * 0.2;
      const material = (meshRef.current.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (material) {
        material.opacity = 0.3 + Math.sin(time * 4) * 0.2;
      }
    }
  });
  
  if (!isVisible) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <capsuleGeometry args={[0.2, 0.6, 8, 16]} />
        <meshStandardMaterial 
          color="#aabbcc"
          emissive="#8899aa"
          emissiveIntensity={0.5}
          transparent
          opacity={0.4}
        />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.15]} />
        <meshStandardMaterial 
          color="#aabbcc"
          emissive="#8899aa"
          emissiveIntensity={0.5}
          transparent
          opacity={0.4}
        />
      </mesh>
      <pointLight color="#8899bb" intensity={0.5} distance={5} />
    </group>
  );
}

export function NPCs() {
  const { currentLevel, phase } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  if (phase !== "playing" || !levelData?.npcs) return null;
  
  const npcPositions: Record<string, [number, number, number]> = {
    lostDiver: [5, 1, -8],
    caveSpirit: [0, 2, -12],
    whisperer: [0, 0, 0],
    echoChild: [-3, 1, -10],
  };
  
  return (
    <group>
      {levelData.npcs.map((npcType, index) => {
        const position = npcPositions[npcType] || [0, 1, -5];
        const props = { position, type: npcType };
        
        switch (npcType) {
          case "lostDiver":
            return <LostDiver key={`npc-${index}`} {...props} />;
          case "caveSpirit":
            return <CaveSpirit key={`npc-${index}`} {...props} />;
          case "whisperer":
            return <Whisperer key={`npc-${index}`} {...props} />;
          case "echoChild":
            return <EchoChild key={`npc-${index}`} {...props} />;
          default:
            return null;
        }
      })}
    </group>
  );
}
