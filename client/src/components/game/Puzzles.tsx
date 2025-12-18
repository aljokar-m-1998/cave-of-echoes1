import { useRef, useState, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";

interface SymbolPuzzleProps {
  position: [number, number, number];
  onSolved: () => void;
}

function SymbolPuzzle({ position, onSolved }: SymbolPuzzleProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [correctSequence] = useState([0, 2, 1, 3]);
  const [solved, setSolved] = useState(false);
  
  const { showDialogue, phase } = useCaveGame();
  
  const symbols = useMemo(() => [
    { position: [-2, 1.5, 0] as [number, number, number], color: "#ff6666", shape: "circle" },
    { position: [-0.7, 1.5, 0] as [number, number, number], color: "#66ff66", shape: "triangle" },
    { position: [0.7, 1.5, 0] as [number, number, number], color: "#6666ff", shape: "square" },
    { position: [2, 1.5, 0] as [number, number, number], color: "#ffff66", shape: "diamond" },
  ], []);
  
  const handleSymbolClick = (index: number) => {
    if (solved || phase !== "playing") return;
    
    const newSequence = [...sequence, index];
    setSequence(newSequence);
    
    const isCorrectSoFar = newSequence.every((s, i) => s === correctSequence[i]);
    
    if (!isCorrectSoFar) {
      showDialogue("The symbols reject your input...");
      setSequence([]);
      return;
    }
    
    if (newSequence.length === correctSequence.length) {
      setSolved(true);
      showDialogue("The ancient symbols glow with power!");
      onSolved();
    }
  };
  
  return (
    <group position={position}>
      <mesh position={[0, 1, 0.5]}>
        <boxGeometry args={[6, 4, 0.5]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.9} />
      </mesh>
      
      {symbols.map((symbol, index) => {
        const isActive = sequence.includes(index);
        const isNext = sequence.length === correctSequence.indexOf(index);
        
        return (
          <group key={index} position={symbol.position}>
            <mesh
              onClick={() => handleSymbolClick(index)}
            >
              {symbol.shape === "circle" && <circleGeometry args={[0.4, 32]} />}
              {symbol.shape === "triangle" && <circleGeometry args={[0.4, 3]} />}
              {symbol.shape === "square" && <planeGeometry args={[0.7, 0.7]} />}
              {symbol.shape === "diamond" && <circleGeometry args={[0.4, 4]} />}
              <meshStandardMaterial 
                color={symbol.color}
                emissive={symbol.color}
                emissiveIntensity={isActive ? 0.8 : (solved ? 0.5 : 0.1)}
              />
            </mesh>
            {(isActive || solved) && (
              <pointLight 
                color={symbol.color} 
                intensity={1} 
                distance={3} 
              />
            )}
          </group>
        );
      })}
      
      {solved && (
        <pointLight position={[0, 2, 1]} color="#ffffff" intensity={2} distance={10} />
      )}
    </group>
  );
}

interface LightBeamPuzzleProps {
  position: [number, number, number];
  onSolved: () => void;
}

function LightBeamPuzzle({ position, onSolved }: LightBeamPuzzleProps) {
  const [crystalRotations, setCrystalRotations] = useState([0, 0, 0]);
  const [solved, setSolved] = useState(false);
  const beamRefs = useRef<THREE.Mesh[]>([]);
  
  const { showDialogue, phase } = useCaveGame();
  
  const targetRotations = [Math.PI / 4, Math.PI / 2, Math.PI * 0.75];
  
  const rotateCrystal = (index: number) => {
    if (solved || phase !== "playing") return;
    
    const newRotations = [...crystalRotations];
    newRotations[index] = (newRotations[index] + Math.PI / 4) % (Math.PI * 2);
    setCrystalRotations(newRotations);
    
    const isSolved = newRotations.every((rot, i) => 
      Math.abs(rot - targetRotations[i]) < 0.1
    );
    
    if (isSolved) {
      setSolved(true);
      showDialogue("The light converges! The path opens!");
      onSolved();
    }
  };
  
  useFrame((state) => {
    beamRefs.current.forEach((beam, i) => {
      if (beam) {
        const intensity = 0.5 + Math.sin(state.clock.elapsedTime * 2 + i) * 0.2;
        const material = beam.material as THREE.MeshStandardMaterial;
        material.opacity = intensity;
      }
    });
  });
  
  return (
    <group position={position}>
      <mesh position={[0, 3, -5]}>
        <sphereGeometry args={[0.3]} />
        <meshStandardMaterial 
          color="#ffff88"
          emissive="#ffff00"
          emissiveIntensity={1}
        />
      </mesh>
      <pointLight position={[0, 3, -5]} color="#ffff88" intensity={3} distance={15} />
      
      {[0, 1, 2].map((i) => (
        <group key={i} position={[-2 + i * 2, 1.5, -3]}>
          <mesh
            rotation={[0, crystalRotations[i], 0]}
            onClick={() => rotateCrystal(i)}
          >
            <octahedronGeometry args={[0.4]} />
            <meshStandardMaterial 
              color="#88ccff"
              transparent
              opacity={0.8}
              emissive="#4488ff"
              emissiveIntensity={solved ? 1 : 0.3}
            />
          </mesh>
          
          <mesh
            ref={(el) => { if (el) beamRefs.current[i] = el; }}
            position={[0, 0, 2]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.05, 0.05, 4]} />
            <meshStandardMaterial 
              color="#ffff88"
              transparent
              opacity={0.5}
              emissive="#ffff00"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}
      
      {solved && (
        <mesh position={[0, 0.1, 0]}>
          <circleGeometry args={[1, 32]} />
          <meshStandardMaterial 
            color="#00ff88"
            emissive="#00ff88"
            emissiveIntensity={0.5}
            transparent
            opacity={0.5}
          />
        </mesh>
      )}
    </group>
  );
}

interface PressurePlatePuzzleProps {
  position: [number, number, number];
  onSolved: () => void;
}

function PressurePlatePuzzle({ position, onSolved }: PressurePlatePuzzleProps) {
  const [activePlates, setActivePlates] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const plateRefs = useRef<THREE.Mesh[]>([]);
  
  const { showDialogue, phase } = useCaveGame();
  
  const platePositions: [number, number, number][] = [
    [-3, 0.1, -2],
    [0, 0.1, -4],
    [3, 0.1, -2],
    [0, 0.1, 0],
  ];
  
  useFrame(() => {
    if (solved || phase !== "playing") return;
    
    const playerPos = new THREE.Vector3(0, 0, 0);
    
    plateRefs.current.forEach((plate, i) => {
      if (!plate) return;
      
      const platePos = new THREE.Vector3(...platePositions[i]);
      const dist = playerPos.distanceTo(platePos);
      
      const wasActive = activePlates.has(i);
      const isActive = dist < 1.5;
      
      if (isActive !== wasActive) {
        const newActive = new Set(activePlates);
        if (isActive) {
          newActive.add(i);
          plate.position.y = 0.05;
        } else {
          newActive.delete(i);
          plate.position.y = 0.1;
        }
        setActivePlates(newActive);
        
        if (newActive.size === 4) {
          setSolved(true);
          showDialogue("All plates activated! The door opens!");
          onSolved();
        }
      }
    });
  });
  
  return (
    <group position={position}>
      {platePositions.map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) plateRefs.current[i] = el; }}
          position={pos}
        >
          <cylinderGeometry args={[1, 1, 0.1, 16]} />
          <meshStandardMaterial 
            color={activePlates.has(i) ? "#00ff00" : "#666666"}
            emissive={activePlates.has(i) ? "#00ff00" : "#000000"}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
      
      <mesh position={[0, 2, -8]} rotation={[0, 0, 0]}>
        <boxGeometry args={[4, 4, 0.5]} />
        <meshStandardMaterial 
          color={solved ? "#444444" : "#2a2a2a"}
          transparent
          opacity={solved ? 0.3 : 1}
        />
      </mesh>
      
      {solved && (
        <pointLight position={[0, 2, -7]} color="#00ff88" intensity={2} distance={10} />
      )}
    </group>
  );
}

export function Puzzles() {
  const { currentLevel, phase, completeLevel } = useCaveGame();
  const [puzzleSolved, setPuzzleSolved] = useState(false);
  const levelData = LEVELS[currentLevel - 1];
  
  useEffect(() => {
    setPuzzleSolved(false);
  }, [currentLevel]);
  
  if (phase !== "playing" || !levelData?.puzzleType || puzzleSolved) return null;
  
  const handlePuzzleSolved = () => {
    setPuzzleSolved(true);
  };
  
  const puzzlePosition: [number, number, number] = [0, 0, -10];
  
  switch (levelData.puzzleType) {
    case "symbols":
      return <SymbolPuzzle position={puzzlePosition} onSolved={handlePuzzleSolved} />;
    case "lightBeam":
      return <LightBeamPuzzle position={puzzlePosition} onSolved={handlePuzzleSolved} />;
    case "pressurePlate":
      return <PressurePlatePuzzle position={puzzlePosition} onSolved={handlePuzzleSolved} />;
    default:
      return null;
  }
}
