import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash, PowerUpType } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";

const LANE_WIDTH = 2.5;
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const SPAWN_DISTANCE = -80;
const DESPAWN_DISTANCE = 10;

const POWERUP_COLORS: Record<PowerUpType, string> = {
  magnet: "#9C27B0",
  shield: "#2196F3", 
  multiplier: "#FF9800",
};

function Coin({ id, lane, initialZ }: { id: string; lane: number; initialZ: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed, playerLane, isJumping, addCoin, collectItem, removeCollectible, collectibles, hasPowerUp } = useSkyDash();
  const { playSuccess } = useAudio();
  const collected = useRef(false);
  const currentLane = useRef(lane);
  
  const isCollected = collectibles.find(c => c.id === id)?.collected || false;
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing" || isCollected) return;
    
    meshRef.current.position.z += speed * delta;
    meshRef.current.rotation.y += delta * 3;
    
    if (hasPowerUp("magnet") && meshRef.current.position.z > -10 && meshRef.current.position.z < 5) {
      const targetX = LANE_POSITIONS[playerLane];
      const currentX = meshRef.current.position.x;
      meshRef.current.position.x = THREE.MathUtils.lerp(currentX, targetX, 0.1);
      meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, 0, 0.05);
      currentLane.current = playerLane;
    }
    
    if (meshRef.current.position.z > DESPAWN_DISTANCE) {
      removeCollectible(id);
      return;
    }
    
    const playerZ = 0;
    const coinZ = meshRef.current.position.z;
    const distanceZ = Math.abs(coinZ - playerZ);
    const playerY = isJumping ? 2 : 0.5;
    const coinY = meshRef.current.position.y;
    const distanceY = Math.abs(coinY - playerY);
    
    const collectRadius = hasPowerUp("magnet") ? 3 : 1.5;
    const inLane = hasPowerUp("magnet") ? Math.abs(meshRef.current.position.x - LANE_POSITIONS[playerLane]) < 2 : lane === playerLane;
    
    if (distanceZ < collectRadius && distanceY < 2.5 && inLane && !collected.current) {
      collected.current = true;
      collectItem(id);
      addCoin();
      playSuccess();
    }
  });
  
  if (isCollected) return null;
  
  const xPos = LANE_POSITIONS[lane];
  
  return (
    <mesh ref={meshRef} position={[xPos, 1.2, initialZ]}>
      <cylinderGeometry args={[0.4, 0.4, 0.1, 16]} />
      <meshStandardMaterial color="#F1C40F" metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

function PowerUp({ id, lane, initialZ, powerType }: { id: string; lane: number; initialZ: number; powerType: PowerUpType }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed, playerLane, isJumping, activatePowerUp, collectItem, removeCollectible, collectibles } = useSkyDash();
  const { playSuccess } = useAudio();
  const collected = useRef(false);
  
  const isCollected = collectibles.find(c => c.id === id)?.collected || false;
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing" || isCollected) return;
    
    meshRef.current.position.z += speed * delta;
    meshRef.current.rotation.y += delta * 4;
    meshRef.current.rotation.x += delta * 2;
    
    const floatOffset = Math.sin(Date.now() * 0.005) * 0.2;
    meshRef.current.position.y = 1.5 + floatOffset;
    
    if (meshRef.current.position.z > DESPAWN_DISTANCE) {
      removeCollectible(id);
      return;
    }
    
    const playerZ = 0;
    const powerZ = meshRef.current.position.z;
    const distanceZ = Math.abs(powerZ - playerZ);
    const playerY = isJumping ? 2 : 0.5;
    const powerY = meshRef.current.position.y;
    const distanceY = Math.abs(powerY - playerY);
    
    if (distanceZ < 1.5 && distanceY < 2.5 && lane === playerLane && !collected.current) {
      collected.current = true;
      collectItem(id);
      activatePowerUp(powerType);
      playSuccess();
    }
  });
  
  if (isCollected) return null;
  
  const xPos = LANE_POSITIONS[lane];
  const color = POWERUP_COLORS[powerType];
  
  return (
    <mesh ref={meshRef} position={[xPos, 1.5, initialZ]}>
      <boxGeometry args={[0.8, 0.8, 0.8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} metalness={0.8} roughness={0.2} />
    </mesh>
  );
}

function Heart({ id, lane, initialZ }: { id: string; lane: number; initialZ: number }) {
  const meshRef = useRef<THREE.Group>(null);
  const { phase, speed, playerLane, isJumping, addLife, collectItem, removeCollectible, collectibles } = useSkyDash();
  const { playSuccess } = useAudio();
  const collected = useRef(false);
  
  const isCollected = collectibles.find(c => c.id === id)?.collected || false;
  
  let heartModel: any = null;
  try {
    heartModel = useGLTF("/geometries/heart.gltf");
  } catch (e) {
    // Heart model not available
  }
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing" || isCollected) return;
    
    meshRef.current.position.z += speed * delta;
    meshRef.current.rotation.y += delta * 2;
    
    if (meshRef.current.position.z > DESPAWN_DISTANCE) {
      removeCollectible(id);
      return;
    }
    
    const playerZ = 0;
    const heartZ = meshRef.current.position.z;
    const distanceZ = Math.abs(heartZ - playerZ);
    const playerY = isJumping ? 2 : 0.5;
    const heartY = meshRef.current.position.y;
    const distanceY = Math.abs(heartY - playerY);
    
    if (distanceZ < 1.5 && distanceY < 2 && lane === playerLane && !collected.current) {
      collected.current = true;
      collectItem(id);
      addLife();
      playSuccess();
    }
  });
  
  if (isCollected) return null;
  
  const xPos = LANE_POSITIONS[lane];
  
  return (
    <group ref={meshRef} position={[xPos, 1.5, initialZ]} scale={[0.5, 0.5, 0.5]}>
      {heartModel ? (
        <primitive object={heartModel.scene.clone()} />
      ) : (
        <mesh>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial color="#E91E63" />
        </mesh>
      )}
    </group>
  );
}

export function Collectibles() {
  const { phase, collectibles, addCollectible, distance } = useSkyDash();
  const lastSpawnDistance = useRef(0);
  const collectibleId = useRef(0);
  
  useEffect(() => {
    if (phase === "playing") {
      lastSpawnDistance.current = 0;
      collectibleId.current = 0;
    }
  }, [phase]);
  
  useFrame(() => {
    if (phase !== "playing") return;
    
    if (distance - lastSpawnDistance.current > 8) {
      lastSpawnDistance.current = distance;
      
      const lane = Math.floor(Math.random() * 3);
      const rand = Math.random();
      
      let type: "coin" | "heart" | "magnet" | "shield" | "multiplier" = "coin";
      if (rand > 0.97) {
        type = "multiplier";
      } else if (rand > 0.94) {
        type = "shield";
      } else if (rand > 0.91) {
        type = "magnet";
      } else if (rand > 0.88) {
        type = "heart";
      }
      
      addCollectible({
        id: `collectible-${collectibleId.current++}`,
        lane,
        z: SPAWN_DISTANCE,
        type,
        collected: false,
      });
      
      if (type === "coin" && Math.random() > 0.4) {
        const coinCount = Math.floor(Math.random() * 3) + 2;
        for (let i = 1; i <= coinCount; i++) {
          addCollectible({
            id: `collectible-${collectibleId.current++}`,
            lane,
            z: SPAWN_DISTANCE - i * 2.5,
            type: "coin",
            collected: false,
          });
        }
      }
    }
  });
  
  if (phase !== "playing") return null;
  
  return (
    <>
      {collectibles.map((collectible) => {
        if (collectible.type === "coin") {
          return (
            <Coin
              key={collectible.id}
              id={collectible.id}
              lane={collectible.lane}
              initialZ={collectible.z}
            />
          );
        } else if (collectible.type === "heart") {
          return (
            <Heart
              key={collectible.id}
              id={collectible.id}
              lane={collectible.lane}
              initialZ={collectible.z}
            />
          );
        } else {
          return (
            <PowerUp
              key={collectible.id}
              id={collectible.id}
              lane={collectible.lane}
              initialZ={collectible.z}
              powerType={collectible.type as PowerUpType}
            />
          );
        }
      })}
    </>
  );
}
