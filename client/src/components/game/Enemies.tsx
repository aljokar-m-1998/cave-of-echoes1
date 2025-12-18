import { useRef, useMemo, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useCaveGame, LEVELS, WeaponType } from "@/lib/stores/useCaveGame";
import { PlayerPositionRef } from "@/lib/stores/usePlayerPosition";

interface EnemyProps {
  position: [number, number, number];
  type: string;
  id: number;
  onDefeat: () => void;
}

function getWeaponDamage(weapon: WeaponType, attackType: "light" | "heavy" | null): number {
  const baseDamage = {
    stick: 10,
    knife: 15,
    spear: 25,
    stunDevice: 30,
  };
  
  const multiplier = attackType === "heavy" ? 2 : 1;
  return baseDamage[weapon] * multiplier;
}

function ShadowEel({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(30);
  const wasAttackingRef = useRef(false);
  const timeOffset = useMemo(() => id * 1.5, [id]);
  const attackCooldownRef = useRef(0);
  
  const { isAttacking, attackType, weapon, takeDamage, showDialogue, phase } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    const time = state.clock.elapsedTime + timeOffset;
    meshRef.current.position.x = position[0] + Math.sin(time * 2) * 3;
    meshRef.current.position.y = position[1] + Math.sin(time * 1.5) * 1;
    meshRef.current.position.z = position[2] + Math.cos(time * 1.8) * 2;
    
    meshRef.current.rotation.y = Math.atan2(
      Math.cos(time * 2) * 3,
      -Math.sin(time * 1.8) * 2
    );
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current -= delta;
    }
    
    if (dist < 2 && attackCooldownRef.current <= 0) {
      takeDamage(5);
      showDialogue("The eel strikes!");
      attackCooldownRef.current = 1.5;
    }
    
    if (isAttacking && !wasAttackingRef.current && dist < 2.5) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage;
        if (newHealth <= 0) {
          onDefeat();
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <capsuleGeometry args={[0.15, 1.5, 8, 16]} />
        <meshStandardMaterial 
          color="#1a1a3a"
          emissive="#2233aa"
          emissiveIntensity={0.3}
        />
      </mesh>
      <pointLight color="#2233aa" intensity={0.5} distance={3} />
    </group>
  );
}

function CaveCrawler({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(40);
  const [isAlerted, setIsAlerted] = useState(false);
  const wasAttackingRef = useRef(false);
  const attackCooldownRef = useRef(0);
  
  const { isAttacking, attackType, weapon, takeDamage, showDialogue, phase } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (dist < 8 && !isAlerted) {
      setIsAlerted(true);
      showDialogue("Something is crawling towards you...");
    }
    
    if (isAlerted && dist > 1.5) {
      const direction = new THREE.Vector3();
      direction.subVectors(playerPos, meshRef.current.position).normalize();
      meshRef.current.position.addScaledVector(direction, 0.03);
      meshRef.current.lookAt(playerPos);
    }
    
    meshRef.current.position.y = position[1] + Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.1;
    
    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current -= delta;
    }
    
    if (dist < 1.5 && attackCooldownRef.current <= 0) {
      takeDamage(8);
      attackCooldownRef.current = 1;
    }
    
    if (isAttacking && !wasAttackingRef.current && dist < 2) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage;
        if (newHealth <= 0) {
          onDefeat();
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <boxGeometry args={[0.8, 0.3, 1]} />
        <meshStandardMaterial color="#4a3a2a" roughness={0.8} />
      </mesh>
      {[...Array(6)].map((_, i) => (
        <mesh
          key={i}
          position={[
            (i < 3 ? -0.5 : 0.5),
            -0.1,
            (i % 3 - 1) * 0.3,
          ]}
          rotation={[0, 0, i < 3 ? -0.5 : 0.5]}
        >
          <cylinderGeometry args={[0.03, 0.03, 0.3]} />
          <meshStandardMaterial color="#3a2a1a" />
        </mesh>
      ))}
      {isAlerted && <pointLight color="#ff4400" intensity={0.3} distance={2} />}
    </group>
  );
}

function StoneGolem({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(100);
  const [isAwake, setIsAwake] = useState(false);
  const [attackCooldown, setAttackCooldown] = useState(0);
  const wasAttackingRef = useRef(false);
  
  const { isAttacking, attackType, weapon, takeDamage, showDialogue, phase } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (!isAwake && dist < 6) {
      setIsAwake(true);
      showDialogue("The stone awakens!");
    }
    
    if (isAwake) {
      if (dist > 2) {
        const direction = new THREE.Vector3();
        direction.subVectors(playerPos, meshRef.current.position).normalize();
        meshRef.current.position.addScaledVector(direction, 0.015);
        meshRef.current.lookAt(playerPos);
      }
      
      if (attackCooldown > 0) {
        setAttackCooldown((c) => c - delta);
      } else if (dist < 2.5) {
        takeDamage(20);
        setAttackCooldown(2);
        showDialogue("The golem strikes hard!");
      }
    }
    
    if (isAttacking && !wasAttackingRef.current && dist < 2.5) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage * 0.5;
        if (newHealth <= 0) {
          onDefeat();
          showDialogue("The golem crumbles!");
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <boxGeometry args={[1.5, 2.5, 1]} />
        <meshStandardMaterial 
          color={isAwake ? "#5a5a5a" : "#4a4a4a"} 
          roughness={1}
          emissive={isAwake ? "#442200" : "#000000"}
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[1, 0.8, 0.8]} />
        <meshStandardMaterial color="#5a5a5a" roughness={1} />
      </mesh>
      {isAwake && (
        <>
          <mesh position={[-0.25, 1.6, 0.35]}>
            <sphereGeometry args={[0.1]} />
            <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.25, 1.6, 0.35]}>
            <sphereGeometry args={[0.1]} />
            <meshStandardMaterial color="#ff4400" emissive="#ff4400" emissiveIntensity={1} />
          </mesh>
        </>
      )}
    </group>
  );
}

function BlindHunter({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(60);
  const [isSearching, setIsSearching] = useState(false);
  const [lastKnownPos, setLastKnownPos] = useState<THREE.Vector3 | null>(null);
  const wasAttackingRef = useRef(false);
  const attackCooldownRef = useRef(0);
  
  const { isAttacking, attackType, weapon, movementMode, playerStats, takeDamage, showDialogue, phase } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    let noiseLevel = 0;
    if (movementMode === "running") noiseLevel = 1;
    else if (movementMode === "walking") noiseLevel = 0.5;
    else if (movementMode === "stealth") noiseLevel = 0.1 * playerStats.stealthNoise;
    
    const hearingRange = 8;
    if (dist < hearingRange && noiseLevel > 0.3 && Math.random() < noiseLevel * 0.02) {
      setIsSearching(true);
      setLastKnownPos(playerPos.clone());
      if (Math.random() < 0.1) {
        showDialogue("I heard you...");
      }
    }
    
    if (isSearching && lastKnownPos) {
      const direction = new THREE.Vector3();
      direction.subVectors(lastKnownPos, meshRef.current.position).normalize();
      meshRef.current.position.addScaledVector(direction, 0.04);
      meshRef.current.lookAt(lastKnownPos);
      
      if (meshRef.current.position.distanceTo(lastKnownPos) < 0.5) {
        setIsSearching(false);
        setLastKnownPos(null);
      }
    } else {
      meshRef.current.rotation.y += Math.sin(state.clock.elapsedTime * 0.5) * 0.01;
    }
    
    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current -= delta;
    }
    
    if (dist < 1.5 && isSearching && attackCooldownRef.current <= 0) {
      takeDamage(15);
      showDialogue("It found you!");
      attackCooldownRef.current = 1.5;
    }
    
    if (isAttacking && !wasAttackingRef.current && dist < 2) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage;
        if (newHealth <= 0) {
          onDefeat();
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh position={[0, 0.8, 0]}>
        <capsuleGeometry args={[0.4, 1, 8, 16]} />
        <meshStandardMaterial color="#2a2a3a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.35]} />
        <meshStandardMaterial color="#2a2a3a" roughness={0.7} />
      </mesh>
      <mesh position={[-0.15, 1.7, 0.2]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0.15, 1.7, 0.2]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      {isSearching && <pointLight color="#ff0000" intensity={0.5} distance={3} />}
    </group>
  );
}

function WaterWraith({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(50);
  const [isVisible, setIsVisible] = useState(true);
  const [phaseTimer, setPhaseTimer] = useState(0);
  const wasAttackingRef = useRef(false);
  const timeOffset = useMemo(() => id * 2.3, [id]);
  const attackCooldownRef = useRef(0);
  
  const { isAttacking, attackType, weapon, takeDamage, showDialogue, phase } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    setPhaseTimer((t) => t + delta);
    
    if (phaseTimer > 3) {
      setIsVisible((v) => !v);
      setPhaseTimer(0);
      if (!isVisible) {
        showDialogue("The water shifts...");
      }
    }
    
    const time = state.clock.elapsedTime + timeOffset;
    meshRef.current.position.x = position[0] + Math.sin(time * 0.8) * 4;
    meshRef.current.position.y = position[1] + Math.sin(time * 0.6) * 2;
    meshRef.current.position.z = position[2] + Math.cos(time * 0.7) * 3;
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    if (attackCooldownRef.current > 0) {
      attackCooldownRef.current -= delta;
    }
    
    if (isVisible && dist < 2 && attackCooldownRef.current <= 0) {
      takeDamage(12);
      showDialogue("The wraith whispers death...");
      attackCooldownRef.current = 2;
    }
    
    if (isAttacking && !wasAttackingRef.current && isVisible && dist < 2.5) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage;
        if (newHealth <= 0) {
          onDefeat();
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial 
          color="#4488aa"
          transparent
          opacity={isVisible ? 0.6 : 0.1}
          emissive="#2266aa"
          emissiveIntensity={isVisible ? 0.5 : 0.1}
        />
      </mesh>
      {isVisible && <pointLight color="#4488aa" intensity={1} distance={5} />}
    </group>
  );
}

function AncientGuardian({ position, onDefeat, id }: EnemyProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [health, setHealth] = useState(300);
  const [attackPhase, setAttackPhase] = useState(0);
  const [attackCooldown, setAttackCooldown] = useState(0);
  const [hasSpoken, setHasSpoken] = useState(false);
  const wasAttackingRef = useRef(false);
  
  const { isAttacking, attackType, weapon, takeDamage, showDialogue, phase, currentLevel } = useCaveGame();
  
  useFrame((state, delta) => {
    if (!meshRef.current || health <= 0 || phase !== "playing") return;
    
    if (!hasSpoken) {
      setHasSpoken(true);
      showDialogue("Why have you entered my domain?");
    }
    
    const playerPos = PlayerPositionRef.get();
    const dist = meshRef.current.position.distanceTo(playerPos);
    
    meshRef.current.lookAt(playerPos);
    meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.3;
    
    if (attackCooldown > 0) {
      setAttackCooldown((c) => c - delta);
    } else {
      setAttackPhase((p) => (p + 1) % 3);
      
      if (dist < 5) {
        const damage = currentLevel >= 16 ? 25 : 15;
        takeDamage(damage);
        
        const phrases = [
          "You will join the echoes!",
          "The treasure is not yours!",
          "Feel my power!",
        ];
        showDialogue(phrases[attackPhase]);
      }
      
      setAttackCooldown(currentLevel >= 16 ? 2 : 3);
    }
    
    if (isAttacking && !wasAttackingRef.current && dist < 4) {
      const damage = getWeaponDamage(weapon, attackType);
      setHealth((h) => {
        const newHealth = h - damage;
        if (newHealth <= 0) {
          onDefeat();
          showDialogue("The Guardian falls...");
        } else if (newHealth < 100) {
          showDialogue("You... are strong...");
        }
        return newHealth;
      });
    }
    wasAttackingRef.current = isAttacking;
  });
  
  if (health <= 0) return null;
  
  const healthPercent = health / 300;
  
  return (
    <group ref={meshRef} position={position}>
      <mesh>
        <boxGeometry args={[3, 4, 2]} />
        <meshStandardMaterial 
          color="#3a3a4a"
          emissive={healthPercent < 0.3 ? "#ff2200" : "#442244"}
          emissiveIntensity={0.3}
          roughness={0.8}
        />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <boxGeometry args={[2, 1.5, 1.5]} />
        <meshStandardMaterial color="#4a4a5a" roughness={0.8} />
      </mesh>
      <mesh position={[-0.4, 2.7, 0.6]}>
        <sphereGeometry args={[0.2]} />
        <meshStandardMaterial 
          color="#ff4400"
          emissive="#ff4400"
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[0.4, 2.7, 0.6]}>
        <sphereGeometry args={[0.2]} />
        <meshStandardMaterial 
          color="#ff4400"
          emissive="#ff4400"
          emissiveIntensity={1}
        />
      </mesh>
      <mesh position={[-2, 1, 0]}>
        <boxGeometry args={[1.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#3a3a4a" />
      </mesh>
      <mesh position={[2, 1, 0]}>
        <boxGeometry args={[1.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#3a3a4a" />
      </mesh>
      <pointLight color="#ff4400" intensity={2} distance={10} />
    </group>
  );
}

export function Enemies() {
  const { currentLevel, defeatEnemy, phase } = useCaveGame();
  const [defeatedIds, setDefeatedIds] = useState<Set<number>>(new Set());
  
  useEffect(() => {
    setDefeatedIds(new Set());
  }, [currentLevel]);
  
  const levelData = LEVELS[currentLevel - 1];
  
  const enemies = useMemo(() => {
    const result: Array<{ type: string; position: [number, number, number]; id: number }> = [];
    const seed = currentLevel * 54321;
    const random = (offset: number) => {
      const x = Math.sin(seed + offset) * 10000;
      return x - Math.floor(x);
    };
    
    let id = 0;
    levelData?.enemies.forEach((enemyType, typeIndex) => {
      const count = enemyType === "ancientGuardian" ? 1 : 2 + Math.floor(random(typeIndex * 10) * 3);
      
      for (let i = 0; i < count; i++) {
        const isUnderwater = levelData.isUnderwater;
        result.push({
          type: enemyType,
          position: [
            (random(id * 3) - 0.5) * 20,
            isUnderwater ? -2 - random(id * 3 + 1) * 3 : 0.5,
            -5 - random(id * 3 + 2) * 10,
          ] as [number, number, number],
          id: id++,
        });
      }
    });
    
    return result;
  }, [currentLevel, levelData]);
  
  const handleDefeat = (id: number, type: string) => {
    if (defeatedIds.has(id)) return;
    
    setDefeatedIds((prev) => new Set(Array.from(prev).concat([id])));
    
    const shardReward = {
      shadowEel: 5,
      caveCrawler: 8,
      stoneGolem: 20,
      blindHunter: 12,
      waterWraith: 15,
      ancientGuardian: 100,
    }[type] || 5;
    
    defeatEnemy(shardReward);
  };
  
  if (phase !== "playing") return null;
  
  return (
    <group>
      {enemies.map((enemy) => {
        if (defeatedIds.has(enemy.id)) return null;
        
        const props = {
          position: enemy.position,
          id: enemy.id,
          type: enemy.type,
          onDefeat: () => handleDefeat(enemy.id, enemy.type),
        };
        
        switch (enemy.type) {
          case "shadowEel":
            return <ShadowEel key={enemy.id} {...props} />;
          case "caveCrawler":
            return <CaveCrawler key={enemy.id} {...props} />;
          case "stoneGolem":
            return <StoneGolem key={enemy.id} {...props} />;
          case "blindHunter":
            return <BlindHunter key={enemy.id} {...props} />;
          case "waterWraith":
            return <WaterWraith key={enemy.id} {...props} />;
          case "ancientGuardian":
            return <AncientGuardian key={enemy.id} {...props} />;
          default:
            return null;
        }
      })}
    </group>
  );
}
