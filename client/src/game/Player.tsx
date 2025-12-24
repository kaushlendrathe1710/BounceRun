import { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useSkyDash, CHARACTERS } from "@/lib/stores/useSkyDash";

const LANE_WIDTH = 2.5;
const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH];
const JUMP_HEIGHT = 3.5;
const JUMP_DURATION = 0.35;
const LANE_SWITCH_SPEED = 0.4;
const LANE_COOLDOWN = 80;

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
      rotation={[0, -Math.PI / 2, 0]}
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
  const tiltAngle = useRef(0);
  const targetTilt = useRef(0);
  const squashStretch = useRef({ x: 1, y: 1, z: 1 });
  
  const [, getKeys] = useKeyboardControls<Controls>();
  
  const character = CHARACTERS.find(c => c.id === selectedCharacter) || CHARACTERS[0];
  
  useFrame((_, delta) => {
    if (!groupRef.current || phase !== "playing") return;
    
    const keys = getKeys();
    
    if (keys.left && canSwitchLane.current && playerLane > 0) {
      setPlayerLane(playerLane - 1);
      canSwitchLane.current = false;
      targetTilt.current = 0.4;
      squashStretch.current = { x: 0.9, y: 1.1, z: 1.1 };
      setTimeout(() => { canSwitchLane.current = true; }, LANE_COOLDOWN);
    }
    
    if (keys.right && canSwitchLane.current && playerLane < 2) {
      setPlayerLane(playerLane + 1);
      canSwitchLane.current = false;
      targetTilt.current = -0.4;
      squashStretch.current = { x: 0.9, y: 1.1, z: 1.1 };
      setTimeout(() => { canSwitchLane.current = true; }, LANE_COOLDOWN);
    }
    
    if (keys.jump && !isJumping && !isSliding) {
      setJumping(true);
      jumpProgress.current = 0;
      squashStretch.current = { x: 0.8, y: 1.3, z: 0.8 };
    }
    
    if (keys.slide && !isSliding && !isJumping) {
      setSliding(true);
      slideProgress.current = 0;
    }
    
    const currentX = groupRef.current.position.x;
    const targetXPos = LANE_POSITIONS[playerLane];
    groupRef.current.position.x = THREE.MathUtils.lerp(currentX, targetXPos, LANE_SWITCH_SPEED);
    
    tiltAngle.current = THREE.MathUtils.lerp(tiltAngle.current, targetTilt.current, 0.25);
    targetTilt.current = THREE.MathUtils.lerp(targetTilt.current, 0, 0.15);
    groupRef.current.rotation.z = tiltAngle.current;
    
    squashStretch.current.x = THREE.MathUtils.lerp(squashStretch.current.x, 1, 0.2);
    squashStretch.current.y = THREE.MathUtils.lerp(squashStretch.current.y, 1, 0.2);
    squashStretch.current.z = THREE.MathUtils.lerp(squashStretch.current.z, 1, 0.2);
    
    bobOffset.current += delta * 18;
    const bobAmount = Math.sin(bobOffset.current) * 0.1;
    const bobSquash = 1 + Math.sin(bobOffset.current * 2) * 0.05;
    
    if (isJumping) {
      jumpProgress.current += delta / JUMP_DURATION;
      if (jumpProgress.current >= 1) {
        jumpProgress.current = 0;
        setJumping(false);
        groupRef.current.position.y = 0;
        squashStretch.current = { x: 1.2, y: 0.8, z: 1.2 };
      } else {
        const jumpY = Math.sin(jumpProgress.current * Math.PI) * JUMP_HEIGHT;
        groupRef.current.position.y = jumpY;
        
        if (jumpProgress.current < 0.3) {
          squashStretch.current = { x: 0.85, y: 1.2, z: 0.85 };
        } else if (jumpProgress.current > 0.7) {
          squashStretch.current = { x: 1.1, y: 0.9, z: 1.1 };
        }
      }
      groupRef.current.scale.set(
        squashStretch.current.x,
        squashStretch.current.y,
        squashStretch.current.z
      );
    } else if (isSliding) {
      slideProgress.current += delta / 0.5;
      if (slideProgress.current >= 1) {
        slideProgress.current = 0;
        setSliding(false);
        groupRef.current.scale.set(1, 1, 1);
        groupRef.current.position.y = 0;
        groupRef.current.rotation.x = 0;
      } else {
        groupRef.current.scale.set(1.3, 0.4, 1);
        groupRef.current.position.y = -0.3;
        groupRef.current.rotation.x = -0.3;
      }
    } else {
      groupRef.current.position.y = bobAmount;
      groupRef.current.scale.set(
        squashStretch.current.x * bobSquash,
        squashStretch.current.y / bobSquash,
        squashStretch.current.z * bobSquash
      );
      groupRef.current.rotation.x = Math.sin(bobOffset.current) * 0.05;
    }
  });
  
  if (phase !== "playing") return null;
  
  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <CharacterWrapper modelPath={character.model} color={character.color} />
    </group>
  );
}
