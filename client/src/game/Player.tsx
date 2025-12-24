import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash } from "@/lib/stores/useSkyDash";

const LANE_WIDTH = 2.5;
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const JUMP_HEIGHT = 2.5;
const JUMP_DURATION = 0.5;

enum Controls {
  left = "left",
  right = "right",
  jump = "jump",
  slide = "slide",
}

export function Player() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { 
    phase, 
    playerLane, 
    setPlayerLane, 
    isJumping, 
    setJumping,
    isSliding,
    setSliding,
  } = useSkyDash();
  
  const jumpProgress = useRef(0);
  const slideProgress = useRef(0);
  const targetX = useRef(0);
  const canSwitchLane = useRef(true);
  
  const [, getKeys] = useKeyboardControls<Controls>();
  
  useEffect(() => {
    targetX.current = LANE_POSITIONS[playerLane];
  }, [playerLane]);
  
  useFrame((_, delta) => {
    if (!meshRef.current || phase !== "playing") return;
    
    const keys = getKeys();
    
    if (keys.left && canSwitchLane.current && playerLane > 0) {
      setPlayerLane(playerLane - 1);
      canSwitchLane.current = false;
      setTimeout(() => { canSwitchLane.current = true; }, 150);
    }
    
    if (keys.right && canSwitchLane.current && playerLane < 2) {
      setPlayerLane(playerLane + 1);
      canSwitchLane.current = false;
      setTimeout(() => { canSwitchLane.current = true; }, 150);
    }
    
    if (keys.jump && !isJumping && !isSliding) {
      setJumping(true);
      jumpProgress.current = 0;
    }
    
    if (keys.slide && !isSliding && !isJumping) {
      setSliding(true);
      slideProgress.current = 0;
    }
    
    const currentX = meshRef.current.position.x;
    const targetXPos = LANE_POSITIONS[playerLane];
    meshRef.current.position.x = THREE.MathUtils.lerp(currentX, targetXPos, 0.2);
    
    if (isJumping) {
      jumpProgress.current += delta / JUMP_DURATION;
      if (jumpProgress.current >= 1) {
        jumpProgress.current = 0;
        setJumping(false);
        meshRef.current.position.y = 0.5;
      } else {
        const jumpY = Math.sin(jumpProgress.current * Math.PI) * JUMP_HEIGHT;
        meshRef.current.position.y = 0.5 + jumpY;
      }
    }
    
    if (isSliding) {
      slideProgress.current += delta / 0.6;
      if (slideProgress.current >= 1) {
        slideProgress.current = 0;
        setSliding(false);
        meshRef.current.scale.y = 1;
        meshRef.current.position.y = 0.5;
      } else {
        meshRef.current.scale.y = 0.3;
        meshRef.current.position.y = 0.15;
      }
    }
  });
  
  if (phase !== "playing") return null;
  
  return (
    <mesh ref={meshRef} position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[0.8, 1, 0.8]} />
      <meshStandardMaterial color="#4FC3F7" />
    </mesh>
  );
}
