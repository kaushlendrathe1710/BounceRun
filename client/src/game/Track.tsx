import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash } from "@/lib/stores/useSkyDash";

const TRACK_LENGTH = 100;
const LANE_WIDTH = 2.5;

function TrackSegment({ zOffset }: { zOffset: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed } = useSkyDash();
  
  const skyTexture = useTexture("/textures/sky.png");
  skyTexture.wrapS = skyTexture.wrapT = THREE.RepeatWrapping;
  skyTexture.repeat.set(4, 4);
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing") return;
    
    meshRef.current.position.z += speed * delta;
    
    if (meshRef.current.position.z > 20) {
      meshRef.current.position.z -= TRACK_LENGTH * 2;
    }
  });
  
  return (
    <mesh 
      ref={meshRef} 
      position={[0, -0.1, zOffset]} 
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[LANE_WIDTH * 3 + 2, TRACK_LENGTH]} />
      <meshStandardMaterial color="#2C3E50" />
    </mesh>
  );
}

function LaneMarker({ lane, zOffset }: { lane: number; zOffset: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { phase, speed } = useSkyDash();
  
  const xPos = (lane - 1) * LANE_WIDTH;
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing") return;
    
    meshRef.current.position.z += speed * delta;
    
    if (meshRef.current.position.z > 20) {
      meshRef.current.position.z -= 80;
    }
  });
  
  return (
    <mesh ref={meshRef} position={[xPos, 0.01, zOffset]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.1, 4]} />
      <meshBasicMaterial color="#F39C12" />
    </mesh>
  );
}

function Cloud({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);
  const { phase, speed } = useSkyDash();
  const initialZ = useRef(position[2]);
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing") return;
    
    meshRef.current.position.z += speed * delta * 0.3;
    
    if (meshRef.current.position.z > 30) {
      meshRef.current.position.z = initialZ.current - 100;
    }
  });
  
  return (
    <group ref={meshRef} position={position}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2, 8, 8]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      <mesh position={[1.5, 0, 0]}>
        <sphereGeometry args={[1.5, 8, 8]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      <mesh position={[-1.5, 0, 0]}>
        <sphereGeometry args={[1.5, 8, 8]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

export function Track() {
  const clouds = useMemo(() => {
    const cloudData: [number, number, number][] = [];
    for (let i = 0; i < 15; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      cloudData.push([
        side * (15 + Math.random() * 20),
        5 + Math.random() * 10,
        -i * 15 - Math.random() * 10,
      ]);
    }
    return cloudData;
  }, []);
  
  const laneMarkers = useMemo(() => {
    const markers: { lane: number; z: number; key: string }[] = [];
    for (let z = 0; z < 80; z += 10) {
      for (let lane = 0; lane < 3; lane++) {
        markers.push({ lane, z: -z, key: `marker-${lane}-${z}` });
      }
    }
    return markers;
  }, []);
  
  return (
    <>
      <TrackSegment zOffset={-TRACK_LENGTH / 2} />
      <TrackSegment zOffset={-TRACK_LENGTH * 1.5} />
      
      {laneMarkers.map((marker) => (
        <LaneMarker key={marker.key} lane={marker.lane} zOffset={marker.z} />
      ))}
      
      {clouds.map((pos, i) => (
        <Cloud key={`cloud-${i}`} position={pos} />
      ))}
      
      <mesh position={[0, -50, -200]} rotation={[0, 0, 0]}>
        <sphereGeometry args={[300, 32, 32]} />
        <meshBasicMaterial color="#87CEEB" side={THREE.BackSide} />
      </mesh>
    </>
  );
}
