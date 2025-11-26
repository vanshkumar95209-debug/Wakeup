
import React, { useState, useEffect, useCallback } from 'react';
import { Grid3X3 } from 'lucide-react';
import { ChallengeProps, Difficulty } from '../types';

const MemoryChallenge: React.FC<ChallengeProps> = ({ onSuccess, difficulty }) => {
  const [gridSize, setGridSize] = useState(3);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [gameState, setGameState] = useState<'SHOWING' | 'WAITING' | 'PLAYING' | 'SUCCESS' | 'FAIL'>('WAITING');
  const [round, setRound] = useState(1);
  const totalRounds = 3;

  useEffect(() => {
    // Determine grid size and difficulty based on prop
    if (difficulty === Difficulty.EASY) {
      setGridSize(3); // 3x3
    } else if (difficulty === Difficulty.MEDIUM) {
      setGridSize(4); // 4x4
    } else if (difficulty === Difficulty.HARD) {
      setGridSize(5); // 5x5
    } else {
      setGridSize(6); // EXTREME: 6x6
    }
    startRound();
  }, [difficulty, round]);

  const startRound = useCallback(() => {
    setGameState('WAITING');
    setUserSequence([]);
    
    // Determine number of tiles to remember based on difficulty and round
    let tilesCount = 3;
    if (difficulty === Difficulty.EASY) tilesCount = 3 + (round - 1);
    else if (difficulty === Difficulty.MEDIUM) tilesCount = 4 + (round - 1);
    else if (difficulty === Difficulty.HARD) tilesCount = 5 + round;
    else tilesCount = 6 + (round * 2); // EXTREME: starts at 8, then 10, then 12

    const totalTiles = gridSize * gridSize;
    const newSequence: number[] = [];
    
    // Generate unique random tiles
    while(newSequence.length < tilesCount) {
      const rand = Math.floor(Math.random() * totalTiles);
      if(!newSequence.includes(rand)) {
        newSequence.push(rand);
      }
    }

    setSequence(newSequence);
    
    // Show sequence after short delay
    setTimeout(() => {
      setGameState('SHOWING');
      // Hide after N seconds
      // Extreme mode gives less time per tile
      const timePerTile = difficulty === Difficulty.EXTREME ? 300 : 500;
      setTimeout(() => {
        setGameState('PLAYING');
      }, 1000 + (round * timePerTile)); 
    }, 1000);
  }, [difficulty, gridSize, round]);

  const handleTileClick = (index: number) => {
    if (gameState !== 'PLAYING') return;

    // Check if clicked tile is in sequence
    const isCorrectTile = sequence.includes(index);
    const alreadyClicked = userSequence.includes(index);

    if (isCorrectTile && !alreadyClicked) {
      const newUserSequence = [...userSequence, index];
      setUserSequence(newUserSequence);

      if (navigator.vibrate) navigator.vibrate(50);

      // Check if round complete
      if (newUserSequence.length === sequence.length) {
        if (round >= totalRounds) {
          setGameState('SUCCESS');
          setTimeout(onSuccess, 500);
        } else {
          setRound(r => r + 1);
        }
      }
    } else if (!isCorrectTile) {
      // Wrong tile clicked
      setGameState('FAIL');
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setTimeout(() => {
        startRound(); // Restart current round
      }, 1000);
    }
  };

  const renderGrid = () => {
    const tiles = [];
    const total = gridSize * gridSize;
    
    for (let i = 0; i < total; i++) {
      let bgColor = 'bg-slate-700';
      
      if (gameState === 'SHOWING' && sequence.includes(i)) {
        bgColor = 'bg-green-400 shadow-[0_0_15px_rgba(74,222,128,0.5)] scale-105';
      } else if (gameState === 'PLAYING' && userSequence.includes(i)) {
        bgColor = 'bg-green-500';
      } else if (gameState === 'FAIL' && !sequence.includes(i) && userSequence.includes(i)) {
        // Did we click this one wrong? Not tracking individual clicks perfectly here for simplicity,
        // but general red flash is handled by container usually.
        // Let's just reset.
      } else if (gameState === 'FAIL') {
         bgColor = 'bg-red-500/20';
      }

      tiles.push(
        <button
          key={i}
          onClick={() => handleTileClick(i)}
          disabled={gameState !== 'PLAYING' || userSequence.includes(i)}
          className={`
            w-full aspect-square rounded-lg transition-all duration-200 
            ${bgColor}
            hover:opacity-90 active:scale-95
          `}
        />
      );
    }
    return tiles;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      <div className="flex items-center gap-2 mb-4 text-green-400">
        <Grid3X3 />
        <h2 className="text-xl font-bold text-white">Memory Matrix</h2>
      </div>

      <div className="w-full flex justify-between items-center mb-4 text-sm text-slate-400">
        <span>Round {round} / {totalRounds}</span>
        <span>{difficulty}</span>
      </div>

      <div 
        className="grid gap-2 w-full max-w-[320px] mb-6"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {renderGrid()}
      </div>

      <p className="text-center text-slate-300 h-6">
        {gameState === 'SHOWING' && "Memorize the pattern..."}
        {gameState === 'PLAYING' && "Repeat the pattern!"}
        {gameState === 'FAIL' && "Wrong! Try again."}
        {gameState === 'WAITING' && "Get ready..."}
      </p>
    </div>
  );
};

export default MemoryChallenge;
