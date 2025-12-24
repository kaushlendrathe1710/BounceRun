import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash, CHARACTERS } from "@/lib/stores/useSkyDash";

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

interface CharacterModelProps {
  characterId: string;
  modelPath: string;
  onLoad: () => void;
  onError: () => void;
}

function CharacterModelInner({ modelPath }: { modelPath: string }) {
  const { scene } = useGLTF(modelPath);
  
  const clonedScene = scene.clone();
  clonedScene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  
  return (
    <primitive 
      object={clonedScene} 
      scale={[1.2, 1.2, 1.2]} 
      rotation={[0, Math.PI, 0]}
      position={[0, 0.5, 0]}
    />
  );
}

function FallbackCharacter({ color }: { color: string }) {
  return (
    <mesh castShadow position={[0, 0.5, 0]}>
      <capsuleGeometry args={[0.3, 0.6, 8, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function CharacterWrapper({ modelPath, color }: { modelPath: string; color: string }) {
  const [hasError, setHasError] = useState(false);
  
  useEffect(() => {
    setHasError(false);
    useGLTF.preload(modelPath);
  }, [modelPath]);
  
  if (hasError) {
    return <FallbackCharacter color={color} />;
  }
  
  try {
    return <CharacterModelInner modelPath={modelPath} />;
  } catch (e) {
    return <FallbackCharacter color={color} />;
  }
}

export function Player() {
  const groupRef = useRef<THREE.Group>(null);
  
  const { 
    phase, 
    playerLane, 
    setPlayerLane, 
    isJumping, 
    setJumping,
    isSliding,
    setSliding,
    selectedCharacter,
  } = useSkyDash();
  
  const jumpProgress = useRef(0);
  const slideProgress = useRef(0);
  const canSwitchLane = useRef(true);
  const bobOffset = useRef(0);
  
  const [, getKeys] = useKeyboardControls<Controls>();
  
  const character = CHARACTERS.find(c => c.id === selectedCharacter) || CHARACTERS[0];
  
  useFrame((_, delta) => {
    if (!groupRef.current || phase !== "playing") return;
    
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
    
    const currentX = groupRef.current.position.x;
    const targetXPos = LANE_POSITIONS[playerLane];
    groupRef.current.position.x = THREE.MathUtils.lerp(currentX, targetXPos, 0.2);
    
    bobOffset.current += delta * 10;
    const bobAmount = Math.sin(bobOffset.current) * 0.05;
    
    if (isJumping) {
      jumpProgress.current += delta / JUMP_DURATION;
      if (jumpProgress.current >= 1) {
        jumpProgress.current = 0;
        setJumping(false);
        groupRef.current.position.y = 0;
      } else {
        const jumpY = Math.sin(jumpProgress.current * Math.PI) * JUMP_HEIGHT;
        groupRef.current.position.y = jumpY;
      }
    } else if (isSliding) {
      slideProgress.current += delta / 0.6;
      if (slideProgress.current >= 1) {
        slideProgress.current = 0;
        setSliding(false);
        groupRef.current.scale.y = 1;
        groupRef.current.position.y = 0;
      } else {
        groupRef.current.scale.y = 0.3;
        groupRef.current.position.y = -0.35;
      }
    } else {
      groupRef.current.position.y = bobAmount;
      groupRef.current.scale.y = 1;
    }
  });
  
  if (phase !== "playing") return null;
  
  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <CharacterWrapper modelPath={character.model} color={character.color} />
    </group>
  );
}
