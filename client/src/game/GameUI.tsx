import { useSkyDash } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";
import { useEffect } from "react";

function StartScreen() {
  const { startGame, highScore } = useSkyDash();
  const { toggleMute, isMuted, setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  
  useEffect(() => {
    const bgMusic = new Audio("/sounds/background.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    setBackgroundMusic(bgMusic);
    
    const hit = new Audio("/sounds/hit.mp3");
    hit.volume = 0.5;
    setHitSound(hit);
    
    const success = new Audio("/sounds/success.mp3");
    success.volume = 0.4;
    setSuccessSound(success);
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);
  
  const handleStart = () => {
    if (isMuted) {
      toggleMute();
    }
    startGame();
  };
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-sky-400 to-sky-600">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-2 drop-shadow-lg animate-pulse">
          SKY DASH
        </h1>
        <p className="text-xl text-white/80 mb-8">Endless Runner</p>
        
        <button
          onClick={handleStart}
          className="px-12 py-4 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold text-2xl rounded-full shadow-lg transform hover:scale-105 transition-all"
        >
          TAP TO PLAY
        </button>
        
        {highScore > 0 && (
          <p className="mt-6 text-white/90 text-lg">
            Best Score: {highScore}
          </p>
        )}
        
        <div className="mt-8 text-white/70 text-sm">
          <p>A/D or Arrow Keys - Switch Lanes</p>
          <p>W/Space - Jump | S - Slide</p>
        </div>
      </div>
    </div>
  );
}

function GameHUD() {
  const { score, coins, lives, distance, speed } = useSkyDash();
  
  return (
    <div className="absolute inset-x-0 top-0 p-4 pointer-events-none">
      <div className="flex justify-between items-start max-w-2xl mx-auto">
        <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
          <p className="text-white font-bold text-xl">{Math.floor(score)}</p>
          <p className="text-white/70 text-sm">Score</p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="text-yellow-400 text-xl">$</span>
            <span className="text-white font-bold">{coins}</span>
          </div>
          
          <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className={`text-xl ${i < lives ? "text-red-500" : "text-gray-600"}`}
              >
                ♥
              </span>
            ))}
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
        <p className="text-white/70 text-sm">
          {Math.floor(distance)}m | Speed: {speed.toFixed(1)}
        </p>
      </div>
    </div>
  );
}

function GameOverScreen() {
  const { score, coins, highScore, distance, restartGame } = useSkyDash();
  const isNewRecord = score >= highScore && score > 0;
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="text-center bg-gray-900/90 rounded-2xl p-8 shadow-2xl">
        <h2 className="text-4xl font-bold text-red-500 mb-2">GAME OVER</h2>
        
        {isNewRecord && (
          <p className="text-yellow-400 text-xl font-bold mb-4 animate-pulse">
            NEW HIGH SCORE!
          </p>
        )}
        
        <div className="space-y-2 mb-6">
          <p className="text-white text-2xl">
            Score: <span className="font-bold text-yellow-400">{Math.floor(score)}</span>
          </p>
          <p className="text-white/80">
            Distance: {Math.floor(distance)}m
          </p>
          <p className="text-white/80">
            Coins: {coins}
          </p>
          <p className="text-white/60 text-sm">
            Best: {highScore}
          </p>
        </div>
        
        <button
          onClick={restartGame}
          className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-full shadow-lg transform hover:scale-105 transition-all"
        >
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}

export function GameUI() {
  const { phase } = useSkyDash();
  
  return (
    <>
      {phase === "menu" && <StartScreen />}
      {phase === "playing" && <GameHUD />}
      {phase === "gameOver" && <GameOverScreen />}
    </>
  );
}
