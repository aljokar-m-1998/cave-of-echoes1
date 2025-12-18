import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";

interface CaveWallProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
  color?: string;
}

function CaveWall({ position, rotation = [0, 0, 0], size = [10, 5, 1], color = "#2a2a2a" }: CaveWallProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} metalness={0.1} />
    </mesh>
  );
}

interface CrystalProps {
  position: [number, number, number];
  color?: string;
  size?: number;
}

function Crystal({ position, color = "#6b5b95", size = 1 }: CrystalProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });
  
  return (
    <mesh ref={meshRef} position={position}>
      <octahedronGeometry args={[size * 0.3]} />
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={0.3}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

interface WaterSurfaceProps {
  position?: [number, number, number];
  size?: [number, number];
}

function WaterSurface({ position = [0, 0, 0], size = [50, 50] }: WaterSurfaceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      material.opacity = 0.6 + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });
  
  return (
    <mesh ref={meshRef} position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial 
        color="#1a4a6e"
        transparent
        opacity={0.6}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
}

interface AirPocketProps {
  position: [number, number, number];
  onEnter?: () => void;
}

function AirPocket({ position }: AirPocketProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.1);
    }
  });
  
  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial 
        color="#aaddff"
        transparent
        opacity={0.3}
        emissive="#aaddff"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

interface ExitPortalProps {
  position: [number, number, number];
}

function ExitPortal({ position }: ExitPortalProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = state.clock.elapsedTime;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -state.clock.elapsedTime * 0.5;
    }
  });
  
  return (
    <group position={position}>
      <mesh ref={ringRef}>
        <torusGeometry args={[2, 0.2, 16, 32]} />
        <meshStandardMaterial 
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh ref={meshRef}>
        <circleGeometry args={[1.8, 32]} />
        <meshStandardMaterial 
          color="#004422"
          emissive="#00ff88"
          emissiveIntensity={0.3}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight position={[0, 0, 1]} color="#00ff88" intensity={2} distance={10} />
    </group>
  );
}

export function CaveEnvironment() {
  const { currentLevel } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  const caveStructure = useMemo(() => {
    const seed = currentLevel * 12345;
    const random = (offset: number) => {
      const x = Math.sin(seed + offset) * 10000;
      return x - Math.floor(x);
    };
    
    const walls: Array<{ position: [number, number, number]; rotation: [number, number, number]; size: [number, number, number] }> = [];
    const crystals: Array<{ position: [number, number, number]; color: string; size: number }> = [];
    const airPockets: Array<{ position: [number, number, number] }> = [];
    
    walls.push({ position: [-15, 2.5, 0], rotation: [0, 0, 0], size: [1, 8, 40] });
    walls.push({ position: [15, 2.5, 0], rotation: [0, 0, 0], size: [1, 8, 40] });
    walls.push({ position: [0, 2.5, -20], rotation: [0, 0, 0], size: [30, 8, 1] });
    walls.push({ position: [0, 6, 0], rotation: [0, 0, 0], size: [30, 1, 40] });
    
    const numObstacles = 3 + Math.floor(random(0) * 5);
    for (let i = 0; i < numObstacles; i++) {
      const x = (random(i * 3) - 0.5) * 20;
      const z = (random(i * 3 + 1) - 0.5) * 30;
      const width = 2 + random(i * 3 + 2) * 4;
      walls.push({
        position: [x, 2, z] as [number, number, number],
        rotation: [0, random(i * 4) * Math.PI, 0] as [number, number, number],
        size: [width, 4, 1] as [number, number, number],
      });
    }
    
    const numCrystals = 5 + Math.floor(random(100) * 10);
    const crystalColors = ["#6b5b95", "#88b04b", "#ff6f61", "#92a8d1", "#955251"];
    for (let i = 0; i < numCrystals; i++) {
      crystals.push({
        position: [
          (random(i * 5 + 200) - 0.5) * 25,
          random(i * 5 + 201) * 4 + 0.5,
          (random(i * 5 + 202) - 0.5) * 35,
        ] as [number, number, number],
        color: crystalColors[Math.floor(random(i * 5 + 203) * crystalColors.length)],
        size: 0.5 + random(i * 5 + 204) * 1.5,
      });
    }
    
    if (levelData?.isUnderwater) {
      const numAirPockets = 3 + Math.floor(random(300) * 4);
      for (let i = 0; i < numAirPockets; i++) {
        airPockets.push({
          position: [
            (random(i * 3 + 400) - 0.5) * 20,
            -1 + random(i * 3 + 401) * 3,
            (random(i * 3 + 402) - 0.5) * 30,
          ] as [number, number, number],
        });
      }
    }
    
    return { walls, crystals, airPockets };
  }, [currentLevel, levelData?.isUnderwater]);
  
  const floorColor = levelData?.isUnderwater ? "#1a3a4a" : "#3a3a3a";
  const ambientIntensity = levelData?.hasDarkness ? 0.1 : 0.4;
  
  return (
    <group>
      <ambientLight intensity={ambientIntensity} />
      
      {!levelData?.hasDarkness && (
        <>
          <directionalLight
            position={[10, 20, 10]}
            intensity={0.5}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <hemisphereLight args={["#4488aa", "#332211", 0.3]} />
        </>
      )}
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={floorColor} roughness={0.9} />
      </mesh>
      
      {caveStructure.walls.map((wall, i) => (
        <CaveWall
          key={`wall-${i}`}
          position={wall.position}
          rotation={wall.rotation}
          size={wall.size}
          color={levelData?.isUnderwater ? "#1a2a3a" : "#2a2a2a"}
        />
      ))}
      
      {caveStructure.crystals.map((crystal, i) => (
        <Crystal
          key={`crystal-${i}`}
          position={crystal.position}
          color={crystal.color}
          size={crystal.size}
        />
      ))}
      
      {levelData?.isUnderwater && (
        <>
          <WaterSurface position={[0, 0.5, 0]} />
          {caveStructure.airPockets.map((pocket, i) => (
            <AirPocket key={`air-${i}`} position={pocket.position} />
          ))}
          <fog attach="fog" args={["#0a1a2a", 5, 30]} />
        </>
      )}
      
      {!levelData?.isUnderwater && levelData?.hasDarkness && (
        <fog attach="fog" args={["#000000", 2, 15]} />
      )}
      
      <ExitPortal position={[0, 2, -18]} />
      
      {currentLevel === 20 && (
        <group position={[0, 3, -15]}>
          <pointLight color="#ffdd88" intensity={3} distance={20} />
          <pointLight color="#ffffff" intensity={2} distance={15} position={[2, 1, 0]} />
          <pointLight color="#ffcc66" intensity={2} distance={15} position={[-2, 1, 0]} />
        </group>
      )}
    </group>
  );
}
