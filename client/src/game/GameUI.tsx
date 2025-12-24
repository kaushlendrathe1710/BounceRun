import { useSkyDash, CHARACTERS, CharacterType } from "@/lib/stores/useSkyDash";
import { useAudio } from "@/lib/stores/useAudio";
import { useEffect, useState } from "react";

function StartScreen() {
  const { goToCharacterSelect, highScore } = useSkyDash();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  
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
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-sky-400 to-sky-600">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-2 drop-shadow-lg animate-pulse">
          SKY DASH
        </h1>
        <p className="text-xl text-white/80 mb-8">Endless Runner</p>
        
        <button
          onClick={goToCharacterSelect}
          className="px-12 py-4 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-bold text-2xl rounded-full shadow-lg transform hover:scale-105 transition-all"
        >
          PLAY NOW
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

function CharacterSelectScreen() {
  const { selectedCharacter, selectCharacter, startGame } = useSkyDash();
  const { toggleMute, isMuted } = useAudio();
  const [hoveredCharacter, setHoveredCharacter] = useState<CharacterType | null>(null);
  
  const handleStart = () => {
    if (isMuted) {
      toggleMute();
    }
    startGame();
  };
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-purple-500 to-indigo-600">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
          Choose Your Runner
        </h2>
        <p className="text-white/70 mb-8">Pick your favorite character!</p>
        
        <div className="flex flex-wrap justify-center gap-4 mb-8 max-w-xl">
          {CHARACTERS.map((char) => (
            <button
              key={char.id}
              onClick={() => selectCharacter(char.id)}
              onMouseEnter={() => setHoveredCharacter(char.id)}
              onMouseLeave={() => setHoveredCharacter(null)}
              className={`
                p-4 rounded-2xl transition-all transform
                ${selectedCharacter === char.id 
                  ? 'bg-white scale-110 shadow-2xl ring-4 ring-yellow-400' 
                  : 'bg-white/20 hover:bg-white/40 hover:scale-105'}
              `}
            >
              <div 
                className="w-20 h-20 rounded-xl mb-2 flex items-center justify-center text-4xl"
                style={{ backgroundColor: char.color }}
              >
                {char.id === 'boy' && '👦'}
                {char.id === 'girl' && '👧'}
                {char.id === 'bunny' && '🐰'}
                {char.id === 'puppy' && '🐕'}
                {char.id === 'robot' && '🤖'}
              </div>
              <p className={`font-bold text-sm ${selectedCharacter === char.id ? 'text-gray-900' : 'text-white'}`}>
                {char.name}
              </p>
            </button>
          ))}
        </div>
        
        <button
          onClick={handleStart}
          className="px-12 py-4 bg-green-500 hover:bg-green-400 text-white font-bold text-2xl rounded-full shadow-lg transform hover:scale-105 transition-all"
        >
          START RUNNING!
        </button>
        
        <p className="mt-4 text-white/60 text-sm">
          Selected: {CHARACTERS.find(c => c.id === selectedCharacter)?.name}
        </p>
      </div>
    </div>
  );
}

function GameHUD() {
  const { score, coins, lives, distance, speed, selectedCharacter } = useSkyDash();
  const character = CHARACTERS.find(c => c.id === selectedCharacter);
  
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
      
      <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1 flex items-center gap-2">
        <span className="text-lg">
          {selectedCharacter === 'boy' && '👦'}
          {selectedCharacter === 'girl' && '👧'}
          {selectedCharacter === 'bunny' && '🐰'}
          {selectedCharacter === 'puppy' && '🐕'}
          {selectedCharacter === 'robot' && '🤖'}
        </span>
        <p className="text-white/70 text-sm">
          {Math.floor(distance)}m | Speed: {speed.toFixed(1)}
        </p>
      </div>
    </div>
  );
}

function GameOverScreen() {
  const { score, coins, highScore, distance, restartGame, selectedCharacter } = useSkyDash();
  const isNewRecord = score >= highScore && score > 0;
  
  const goToMenu = () => {
    useSkyDash.setState({ phase: "menu" });
  };
  
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="text-center bg-gray-900/90 rounded-2xl p-8 shadow-2xl">
        <div className="text-4xl mb-2">
          {selectedCharacter === 'boy' && '👦'}
          {selectedCharacter === 'girl' && '👧'}
          {selectedCharacter === 'bunny' && '🐰'}
          {selectedCharacter === 'puppy' && '🐕'}
          {selectedCharacter === 'robot' && '🤖'}
        </div>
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
        
        <div className="flex gap-4 justify-center">
          <button
            onClick={restartGame}
            className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-full shadow-lg transform hover:scale-105 transition-all"
          >
            PLAY AGAIN
          </button>
          <button
            onClick={goToMenu}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white font-bold rounded-full shadow-lg transform hover:scale-105 transition-all"
          >
            MENU
          </button>
        </div>
      </div>
    </div>
  );
}

export function GameUI() {
  const { phase } = useSkyDash();
  
  return (
    <>
      {phase === "menu" && <StartScreen />}
      {phase === "characterSelect" && <CharacterSelectScreen />}
      {phase === "playing" && <GameHUD />}
      {phase === "gameOver" && <GameOverScreen />}
    </>
  );
}
