import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls, PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { useCaveGame, LEVELS } from "@/lib/stores/useCaveGame";
import { PlayerPositionRef } from "@/lib/stores/usePlayerPosition";

export enum Controls {
  forward = "forward",
  back = "back",
  left = "left",
  right = "right",
  jump = "jump",
  sprint = "sprint",
  stealth = "stealth",
  lightAttack = "lightAttack",
  heavyAttack = "heavyAttack",
  dodge = "dodge",
  interact = "interact",
  flashlight = "flashlight",
}

interface PlayerProps {
  position?: [number, number, number];
}

export function Player({ position = [0, 1, 5] }: PlayerProps) {
  const playerRef = useRef<THREE.Group>(null);
  const velocityRef = useRef(new THREE.Vector3());
  const directionRef = useRef(new THREE.Vector3());
  const headBobRef = useRef(0);
  
  const prevKeysRef = useRef({
    flashlight: false,
    lightAttack: false,
    heavyAttack: false,
    dodge: false,
  });
  
  const [, getKeys] = useKeyboardControls<Controls>();
  
  const {
    phase,
    currentLevel,
    movementMode,
    playerStats,
    flashlightOn,
    isAttacking,
    isDodging,
    setMovementMode,
    toggleFlashlight,
    useOxygen,
    useStamina,
    regenStamina,
    useBattery,
    attack,
    dodge,
  } = useCaveGame();
  
  const levelData = LEVELS[currentLevel - 1];
  const isUnderwater = levelData?.isUnderwater || false;
  const hasDarkness = levelData?.hasDarkness || false;
  
  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.position.set(position[0], position[1], position[2]);
      PlayerPositionRef.set(position[0], position[1], position[2]);
    }
  }, [currentLevel]);
  
  useEffect(() => {
    if (isUnderwater) {
      setMovementMode("swimming");
    } else {
      setMovementMode("walking");
    }
  }, [currentLevel, isUnderwater, setMovementMode]);
  
  useFrame((state, delta) => {
    if (phase !== "playing" || !playerRef.current) return;
    
    const keys = getKeys();
    const velocity = velocityRef.current;
    const direction = directionRef.current;
    const prevKeys = prevKeysRef.current;
    
    if (keys.flashlight && !prevKeys.flashlight) {
      toggleFlashlight();
    }
    prevKeys.flashlight = keys.flashlight;
    
    if (keys.lightAttack && !prevKeys.lightAttack && !isAttacking) {
      attack("light");
    }
    prevKeys.lightAttack = keys.lightAttack;
    
    if (keys.heavyAttack && !prevKeys.heavyAttack && !isAttacking) {
      attack("heavy");
    }
    prevKeys.heavyAttack = keys.heavyAttack;
    
    if (keys.dodge && !prevKeys.dodge && !isDodging) {
      dodge();
    }
    prevKeys.dodge = keys.dodge;
    
    let speed = playerStats.moveSpeed * 4;
    let friction = 0.9;
    
    if (!isUnderwater) {
      if (keys.stealth && !keys.sprint) {
        setMovementMode("stealth");
        speed *= 0.4;
      } else if (keys.sprint && playerStats.stamina > 0) {
        setMovementMode("running");
        speed *= 1.8;
        useStamina(delta * 15);
      } else {
        setMovementMode("walking");
      }
    } else {
      friction = 0.95;
      speed *= 0.7;
      useOxygen(delta * 5);
    }
    
    if (movementMode !== "running") {
      regenStamina(delta * playerStats.staminaRegen * 10);
    }
    
    if (hasDarkness && flashlightOn) {
      useBattery(delta * 2);
    }
    
    direction.set(0, 0, 0);
    
    if (keys.forward) direction.z -= 1;
    if (keys.back) direction.z += 1;
    if (keys.left) direction.x -= 1;
    if (keys.right) direction.x += 1;
    
    if (isUnderwater) {
      if (keys.jump) direction.y += 1;
      if (keys.stealth) direction.y -= 1;
    }
    
    if (direction.length() > 0) {
      direction.normalize();
      
      const camera = state.camera;
      const cameraDirection = new THREE.Vector3();
      camera.getWorldDirection(cameraDirection);
      cameraDirection.y = 0;
      cameraDirection.normalize();
      
      const right = new THREE.Vector3();
      right.crossVectors(new THREE.Vector3(0, 1, 0), cameraDirection).normalize();
      
      const moveDirection = new THREE.Vector3();
      moveDirection.addScaledVector(cameraDirection, -direction.z);
      moveDirection.addScaledVector(right, -direction.x);
      
      if (isUnderwater) {
        moveDirection.y = direction.y;
      }
      
      velocity.add(moveDirection.multiplyScalar(speed * delta));
    }
    
    velocity.multiplyScalar(friction);
    
    playerRef.current.position.add(velocity);
    
    playerRef.current.position.x = Math.max(-14, Math.min(14, playerRef.current.position.x));
    playerRef.current.position.z = Math.max(-25, Math.min(15, playerRef.current.position.z));
    
    const minY = isUnderwater ? -5 : 0.5;
    const maxY = isUnderwater ? 0 : 2;
    playerRef.current.position.y = Math.max(minY, Math.min(maxY, playerRef.current.position.y));
    
    if (!isUnderwater) {
      playerRef.current.position.y = 1;
    }
    
    PlayerPositionRef.setFromVector(playerRef.current.position);
    
    if (movementMode === "walking" || movementMode === "running") {
      const bobSpeed = movementMode === "running" ? 12 : 8;
      const bobAmount = movementMode === "running" ? 0.05 : 0.02;
      if (velocity.length() > 0.01) {
        headBobRef.current += delta * bobSpeed;
        state.camera.position.y = playerRef.current.position.y + 0.5 + Math.sin(headBobRef.current) * bobAmount;
      }
    }
    
    state.camera.position.x = playerRef.current.position.x;
    state.camera.position.z = playerRef.current.position.z;
    if (isUnderwater) {
      state.camera.position.y = playerRef.current.position.y + 0.5;
    }
  });
  
  return (
    <>
      <PointerLockControls />
      <group ref={playerRef} position={position}>
        <mesh visible={false}>
          <boxGeometry args={[0.5, 1.8, 0.5]} />
          <meshStandardMaterial color="#4a9eff" transparent opacity={0.3} />
        </mesh>
        
        {flashlightOn && (
          <spotLight
            position={[0, 0.5, 0]}
            target-position={[0, 0, -10]}
            angle={0.4}
            penumbra={0.5}
            intensity={2 + (useCaveGame.getState().upgrades.flashlightLevel * 0.5)}
            distance={15 + (useCaveGame.getState().upgrades.flashlightLevel * 3)}
            color="#ffffcc"
            castShadow
          />
        )}
        
        {isAttacking && (
          <mesh position={[0.3, 0.2, -0.5]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.6, 0.1]} />
            <meshStandardMaterial 
              color={useCaveGame.getState().weapon === "stunDevice" ? "#00ffff" : "#8b4513"} 
              emissive={useCaveGame.getState().weapon === "stunDevice" ? "#00ffff" : "#000000"}
              emissiveIntensity={0.5}
            />
          </mesh>
        )}
      </group>
    </>
  );
}
