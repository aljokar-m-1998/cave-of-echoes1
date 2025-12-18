import * as THREE from "three";

const playerPosition = new THREE.Vector3(0, 1, 5);
let positionListeners: Set<() => void> = new Set();

export const PlayerPositionRef = {
  current: playerPosition,
  
  set(x: number, y: number, z: number) {
    playerPosition.set(x, y, z);
  },
  
  setFromVector(v: THREE.Vector3) {
    playerPosition.copy(v);
  },
  
  get(): THREE.Vector3 {
    return playerPosition;
  },
  
  getX(): number {
    return playerPosition.x;
  },
  
  getY(): number {
    return playerPosition.y;
  },
  
  getZ(): number {
    return playerPosition.z;
  },
  
  distanceTo(other: THREE.Vector3): number {
    return playerPosition.distanceTo(other);
  },
};

export function getPlayerPosition(): THREE.Vector3 {
  return PlayerPositionRef.current;
}

export function setPlayerPosition(v: THREE.Vector3) {
  PlayerPositionRef.setFromVector(v);
}
