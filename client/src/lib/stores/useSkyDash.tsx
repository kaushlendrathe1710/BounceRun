import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "characterSelect" | "playing" | "gameOver";

export type CharacterType = "boy" | "girl" | "bunny" | "puppy" | "robot";

export interface Character {
  id: CharacterType;
  name: string;
  model: string;
  color: string;
}

interface Obstacle {
  id: string;
  lane: number;
  z: number;
  type: "ground" | "aerial";
}

interface Collectible {
  id: string;
  lane: number;
  z: number;
  type: "coin" | "heart" | "magnet" | "shield" | "multiplier";
  collected: boolean;
}

export type PowerUpType = "magnet" | "shield" | "multiplier";

interface ActivePowerUp {
  type: PowerUpType;
  endTime: number;
}

interface SkyDashState {
  phase: GamePhase;
  score: number;
  coins: number;
  lives: number;
  speed: number;
  distance: number;
  highScore: number;
  playerLane: number;
  isJumping: boolean;
  isSliding: boolean;
  obstacles: Obstacle[];
  collectibles: Collectible[];
  selectedCharacter: CharacterType;
  
  combo: number;
  maxCombo: number;
  lastCoinTime: number;
  activePowerUps: ActivePowerUp[];
  nearMissCount: number;
  lastMilestone: number;
  showMilestone: boolean;
  milestoneText: string;
  
  goToCharacterSelect: () => void;
  selectCharacter: (character: CharacterType) => void;
  startGame: () => void;
  endGame: () => void;
  restartGame: () => void;
  addScore: (amount: number) => void;
  addCoin: () => void;
  addLife: () => void;
  loseLife: () => void;
  setPlayerLane: (lane: number) => void;
  setJumping: (jumping: boolean) => void;
  setSliding: (sliding: boolean) => void;
  updateDistance: (delta: number) => void;
  increaseSpeed: () => void;
  addObstacle: (obstacle: Obstacle) => void;
  removeObstacle: (id: string) => void;
  addCollectible: (collectible: Collectible) => void;
  collectItem: (id: string) => void;
  removeCollectible: (id: string) => void;
  clearWorld: () => void;
  
  incrementCombo: () => void;
  resetCombo: () => void;
  activatePowerUp: (type: PowerUpType) => void;
  updatePowerUps: () => void;
  hasPowerUp: (type: PowerUpType) => boolean;
  addNearMiss: () => void;
  checkMilestone: () => void;
  hideMilestone: () => void;
}

const getHighScore = (): number => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("skyDashHighScore");
    return saved ? parseInt(saved, 10) : 0;
  }
  return 0;
};

const saveHighScore = (score: number) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("skyDashHighScore", score.toString());
  }
};

export const CHARACTERS: Character[] = [
  { id: "boy", name: "Running Boy", model: "/models/boy.glb", color: "#4FC3F7" },
  { id: "girl", name: "Running Girl", model: "/models/girl.glb", color: "#F48FB1" },
  { id: "bunny", name: "Bunny", model: "/models/bunny.glb", color: "#FFFFFF" },
  { id: "puppy", name: "Puppy", model: "/models/puppy.glb", color: "#D4A574" },
  { id: "robot", name: "Robot", model: "/models/robot.glb", color: "#90CAF9" },
];

export const useSkyDash = create<SkyDashState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    score: 0,
    coins: 0,
    lives: 3,
    speed: 15,
    distance: 0,
    highScore: getHighScore(),
    playerLane: 1,
    isJumping: false,
    isSliding: false,
    obstacles: [],
    collectibles: [],
    selectedCharacter: "boy" as CharacterType,
    
    combo: 0,
    maxCombo: 0,
    lastCoinTime: 0,
    activePowerUps: [],
    nearMissCount: 0,
    lastMilestone: 0,
    showMilestone: false,
    milestoneText: "",
    
    goToCharacterSelect: () => {
      set({ phase: "characterSelect" });
    },
    
    selectCharacter: (character: CharacterType) => {
      set({ selectedCharacter: character });
    },
    
    startGame: () => {
      set({
        phase: "playing",
        score: 0,
        coins: 0,
        lives: 3,
        speed: 15,
        distance: 0,
        playerLane: 1,
        isJumping: false,
        isSliding: false,
        obstacles: [],
        collectibles: [],
        combo: 0,
        maxCombo: 0,
        lastCoinTime: 0,
        activePowerUps: [],
        nearMissCount: 0,
        lastMilestone: 0,
        showMilestone: false,
        milestoneText: "",
      });
    },
    
    endGame: () => {
      const { score, highScore } = get();
      if (score > highScore) {
        saveHighScore(score);
        set({ highScore: score });
      }
      set({ phase: "gameOver" });
    },
    
    restartGame: () => {
      get().startGame();
    },
    
    addScore: (amount) => {
      set((state) => ({ score: state.score + amount }));
    },
    
    addCoin: () => {
      const { hasPowerUp, incrementCombo, combo } = get();
      const multiplier = hasPowerUp("multiplier") ? 2 : 1;
      const comboBonus = Math.floor(combo / 5);
      incrementCombo();
      const coinValue = (10 + comboBonus * 5) * multiplier;
      set((state) => ({ 
        coins: state.coins + 1, 
        score: state.score + coinValue,
      }));
    },
    
    addLife: () => {
      set((state) => ({ lives: Math.min(state.lives + 1, 5) }));
    },
    
    loseLife: () => {
      const { lives, endGame } = get();
      if (lives <= 1) {
        endGame();
      } else {
        set((state) => ({ lives: state.lives - 1 }));
      }
    },
    
    setPlayerLane: (lane) => {
      set({ playerLane: Math.max(0, Math.min(2, lane)) });
    },
    
    setJumping: (jumping) => {
      set({ isJumping: jumping });
    },
    
    setSliding: (sliding) => {
      set({ isSliding: sliding });
    },
    
    updateDistance: (delta) => {
      set((state) => {
        const newDistance = state.distance + delta;
        const newScore = Math.floor(newDistance);
        return {
          distance: newDistance,
          score: newScore,
        };
      });
    },
    
    increaseSpeed: () => {
      set((state) => ({ speed: Math.min(state.speed + 0.5, 40) }));
    },
    
    addObstacle: (obstacle) => {
      set((state) => ({ obstacles: [...state.obstacles, obstacle] }));
    },
    
    removeObstacle: (id) => {
      set((state) => ({
        obstacles: state.obstacles.filter((o) => o.id !== id),
      }));
    },
    
    addCollectible: (collectible) => {
      set((state) => ({ collectibles: [...state.collectibles, collectible] }));
    },
    
    collectItem: (id) => {
      set((state) => ({
        collectibles: state.collectibles.map((c) =>
          c.id === id ? { ...c, collected: true } : c
        ),
      }));
    },
    
    removeCollectible: (id) => {
      set((state) => ({
        collectibles: state.collectibles.filter((c) => c.id !== id),
      }));
    },
    
    clearWorld: () => {
      set({ obstacles: [], collectibles: [] });
    },
    
    incrementCombo: () => {
      const now = Date.now();
      set((state) => {
        const timeSinceLastCoin = now - state.lastCoinTime;
        if (timeSinceLastCoin > 2000) {
          return { 
            combo: 1, 
            lastCoinTime: now,
            maxCombo: Math.max(state.maxCombo, 1),
          };
        }
        const newCombo = state.combo + 1;
        return {
          combo: newCombo,
          maxCombo: Math.max(state.maxCombo, newCombo),
          lastCoinTime: now,
        };
      });
    },
    
    resetCombo: () => {
      set({ combo: 0 });
    },
    
    activatePowerUp: (type) => {
      const duration = type === "shield" ? 10000 : 8000;
      const endTime = Date.now() + duration;
      set((state) => ({
        activePowerUps: [
          ...state.activePowerUps.filter(p => p.type !== type),
          { type, endTime }
        ],
      }));
    },
    
    updatePowerUps: () => {
      const now = Date.now();
      set((state) => ({
        activePowerUps: state.activePowerUps.filter(p => p.endTime > now),
      }));
    },
    
    hasPowerUp: (type) => {
      const { activePowerUps } = get();
      const now = Date.now();
      return activePowerUps.some(p => p.type === type && p.endTime > now);
    },
    
    addNearMiss: () => {
      const { hasPowerUp } = get();
      const multiplier = hasPowerUp("multiplier") ? 2 : 1;
      set((state) => ({
        nearMissCount: state.nearMissCount + 1,
        score: state.score + 25 * multiplier,
      }));
    },
    
    checkMilestone: () => {
      const { distance, lastMilestone } = get();
      const milestones = [500, 1000, 2000, 3000, 5000, 7500, 10000];
      for (const milestone of milestones) {
        if (distance >= milestone && lastMilestone < milestone) {
          set({
            lastMilestone: milestone,
            showMilestone: true,
            milestoneText: `${milestone}m!`,
          });
          setTimeout(() => get().hideMilestone(), 2000);
          break;
        }
      }
    },
    
    hideMilestone: () => {
      set({ showMilestone: false });
    },
  }))
);
