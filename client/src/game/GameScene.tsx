import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useSkyDash } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";
import { Player } from "./Player";
import { Track } from "./Track";
import { Obstacles } from "./Obstacles";
import { Collectibles } from "./Collectibles";

function SpeedManager() {
  const { phase, distance, increaseSpeed } = useSkyDash();
  const lastSpeedIncrease = useRef(0);
  
  useFrame(() => {
    if (phase !== "playing") return;
    
    if (distance - lastSpeedIncrease.current > 100) {
      lastSpeedIncrease.current = distance;
      increaseSpeed();
    }
  });
  
  return null;
}

function DistanceTracker() {
  const { phase, speed, updateDistance, checkMilestone, updatePowerUps } = useSkyDash();
  
  useFrame((_, delta) => {
    if (phase !== "playing") return;
    updateDistance(speed * delta * 0.5);
    checkMilestone();
    updatePowerUps();
  });
  
  return null;
}

function MusicController() {
  const { phase } = useSkyDash();
  const { backgroundMusic, isMuted } = useAudio();
  
  useEffect(() => {
    if (backgroundMusic) {
      if (phase === "playing" && !isMuted) {
        backgroundMusic.play().catch(() => {});
      } else {
        backgroundMusic.pause();
      }
    }
  }, [phase, backgroundMusic, isMuted]);
  
  return null;
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <hemisphereLight args={["#87CEEB", "#8B4513", 0.3]} />
    </>
  );
}

export function GameScene() {
  const { phase } = useSkyDash();
  
  return (
    <>
      <Lights />
      <MusicController />
      
      {phase === "playing" && (
        <>
          <SpeedManager />
          <DistanceTracker />
          <Track />
          <Player />
          <Obstacles />
          <Collectibles />
        </>
      )}
      
      {phase !== "playing" && (
        <>
          <Track />
        </>
      )}
    </>
  );
}
