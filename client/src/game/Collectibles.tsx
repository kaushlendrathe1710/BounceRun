import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";

const LANE_WIDTH = 2.5;
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const SPAWN_DISTANCE = -80;
const DESPAWN_DISTANCE = 10;

function Coin({ id, lane, initialZ }: { id: string; lane: number; initialZ: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed, playerLane, isJumping, addCoin, collectItem, removeCollectible, collectibles } = useSkyDash();
  const { playSuccess } = useAudio();
  const collected = useRef(false);
  
  const isCollected = collectibles.find(c => c.id === id)?.collected || false;
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing" || isCollected) return;
    
    meshRef.current.position.z += speed * delta;
    meshRef.current.rotation.y += delta * 3;
    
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
    
    if (distanceZ < 1.5 && distanceY < 2 && lane === playerLane && !collected.current) {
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
      const isHeart = Math.random() > 0.92;
      
      addCollectible({
        id: `collectible-${collectibleId.current++}`,
        lane,
        z: SPAWN_DISTANCE,
        type: isHeart ? "heart" : "coin",
        collected: false,
      });
      
      if (!isHeart && Math.random() > 0.5) {
        for (let i = 1; i <= 2; i++) {
          addCollectible({
            id: `collectible-${collectibleId.current++}`,
            lane,
            z: SPAWN_DISTANCE - i * 3,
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
      {collectibles.map((collectible) =>
        collectible.type === "coin" ? (
          <Coin
            key={collectible.id}
            id={collectible.id}
            lane={collectible.lane}
            initialZ={collectible.z}
          />
        ) : (
          <Heart
            key={collectible.id}
            id={collectible.id}
            lane={collectible.lane}
            initialZ={collectible.z}
          />
        )
      )}
    </>
  );
}
