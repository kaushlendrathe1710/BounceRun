import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSkyDash } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";

const LANE_WIDTH = 2.5;
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const SPAWN_DISTANCE = -80;
const DESPAWN_DISTANCE = 10;

function Obstacle({ id, lane, initialZ, type }: { id: string; lane: number; initialZ: number; type: "ground" | "aerial" }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed, playerLane, isJumping, isSliding, loseLife, removeObstacle, hasPowerUp, addNearMiss, activePowerUps } = useSkyDash();
  const { playHit, playSuccess } = useAudio();
  const hasCollided = useRef(false);
  const nearMissTriggered = useRef(false);
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing") return;
    
    meshRef.current.position.z += speed * delta;
    
    if (meshRef.current.position.z > DESPAWN_DISTANCE) {
      removeObstacle(id);
      return;
    }
    
    const playerZ = 0;
    const obstacleZ = meshRef.current.position.z;
    const distanceZ = Math.abs(obstacleZ - playerZ);
    
    if (distanceZ < 0.3 && distanceZ > 0.1 && lane === playerLane && !nearMissTriggered.current) {
      let wouldHaveCollided = false;
      if (type === "ground" && isJumping) {
        wouldHaveCollided = true;
      } else if (type === "aerial" && isSliding) {
        wouldHaveCollided = true;
      }
      if (wouldHaveCollided) {
        nearMissTriggered.current = true;
        addNearMiss();
      }
    }
    
    if (distanceZ < 1 && lane === playerLane && !hasCollided.current) {
      let collision = false;
      
      if (type === "ground" && !isJumping) {
        collision = true;
      } else if (type === "aerial" && !isSliding) {
        collision = true;
      }
      
      if (collision) {
        hasCollided.current = true;
        
        if (hasPowerUp("shield")) {
          playSuccess();
          const newPowerUps = activePowerUps.filter(p => p.type !== "shield");
          useSkyDash.setState({ activePowerUps: newPowerUps });
        } else {
          playHit();
          loseLife();
        }
      }
    }
  });
  
  const xPos = LANE_POSITIONS[lane];
  const yPos = type === "ground" ? 0.5 : 1.8;
  const color = type === "ground" ? "#E74C3C" : "#9B59B6";
  const height = type === "ground" ? 1 : 0.6;
  
  return (
    <mesh ref={meshRef} position={[xPos, yPos, initialZ]} castShadow>
      <boxGeometry args={[1.5, height, 1]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export function Obstacles() {
  const { phase, obstacles, addObstacle, distance, speed } = useSkyDash();
  const lastSpawnDistance = useRef(0);
  const obstacleId = useRef(0);
  
  useEffect(() => {
    if (phase === "playing") {
      lastSpawnDistance.current = 0;
      obstacleId.current = 0;
    }
  }, [phase]);
  
  useFrame(() => {
    if (phase !== "playing") return;
    
    const spawnInterval = Math.max(15, 30 - speed * 0.5);
    
    if (distance - lastSpawnDistance.current > spawnInterval) {
      lastSpawnDistance.current = distance;
      
      const lane = Math.floor(Math.random() * 3);
      const type = Math.random() > 0.5 ? "ground" : "aerial";
      
      addObstacle({
        id: `obstacle-${obstacleId.current++}`,
        lane,
        z: SPAWN_DISTANCE,
        type,
      });
      
      if (Math.random() > 0.6) {
        const secondLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        addObstacle({
          id: `obstacle-${obstacleId.current++}`,
          lane: secondLane,
          z: SPAWN_DISTANCE,
          type: Math.random() > 0.5 ? "ground" : "aerial",
        });
      }
    }
  });
  
  if (phase !== "playing") return null;
  
  return (
    <>
      {obstacles.map((obstacle) => (
        <Obstacle
          key={obstacle.id}
          id={obstacle.id}
          lane={obstacle.lane}
          initialZ={obstacle.z}
          type={obstacle.type}
        />
      ))}
    </>
  );
}
