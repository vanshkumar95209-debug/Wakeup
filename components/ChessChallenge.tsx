import React, { useState, useEffect } from 'react';
import { Trophy, Loader2, HelpCircle } from 'lucide-react';
import { generateChessPuzzle } from '../services/geminiService';
import { ChallengeProps } from '../types';

// Simple FEN parser helper to get an 8x8 grid
const parseFEN = (fen: string) => {
  const [placement] = fen.split(' ');
  const rows = placement.split('/');
  const board: string[][] = [];

  for (let r = 0; r < 8; r++) {
    const rowStr = rows[r];
    const rowArr: string[] = [];
    for (let char of rowStr) {
      if (isNaN(parseInt(char))) {
        rowArr.push(char);
      } else {
        const emptyCount = parseInt(char);
        for (let k = 0; k < emptyCount; k++) rowArr.push('');
      }
    }
    board.push(rowArr);
  }
  return board;
};

// Map pieces to Unicode
const PIECES: Record<string, string> = {
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟',
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙'
};

const ChessChallenge: React.FC<ChallengeProps> = ({ onSuccess, difficulty }) => {
  const [fen, setFen] = useState<string>('');
  const [solution, setSolution] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [board, setBoard] = useState<string[][]>([]);
  const [selectedSquare, setSelectedSquare] = useState<{r: number, c: number} | null>(null);
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'FAIL'>('IDLE');
  
  // Who's turn is it? (Derived from FEN usually, but we assume user plays the active side)
  const [isWhiteTurn, setIsWhiteTurn] = useState(true);

  useEffect(() => {
    const loadPuzzle = async () => {
      setLoading(true);
      const puzzle = await generateChessPuzzle(difficulty);
      setFen(puzzle.fen);
      setSolution(puzzle.solution);
      setDescription(puzzle.description);
      setBoard(parseFEN(puzzle.fen));
      
      const turn = puzzle.fen.split(' ')[1];
      setIsWhiteTurn(turn === 'w');
      
      setLoading(false);
      setStatus('IDLE');
      setSelectedSquare(null);
    };
    loadPuzzle();
  }, [difficulty]);

  const getSquareName = (r: number, c: number) => {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const rank = 8 - r;
    return `${files[c]}${rank}`;
  };

  const handleSquareClick = (r: number, c: number) => {
    if (status === 'SUCCESS' || loading) return;

    const piece = board[r][c];
    
    // Select a piece
    if (!selectedSquare) {
      if (!piece) return; // Can't select empty square
      // Check if it's user's piece (very basic check)
      const isWhitePiece = piece === piece.toUpperCase();
      if (isWhitePiece !== isWhiteTurn) {
         // Allow selecting anyway for flexibility, but could restrict
      }
      setSelectedSquare({ r, c });
      return;
    }

    // Move logic
    // If clicking same square, deselect
    if (selectedSquare.r === r && selectedSquare.c === c) {
      setSelectedSquare(null);
      return;
    }

    // Attempt move
    const start = getSquareName(selectedSquare.r, selectedSquare.c);
    const end = getSquareName(r, c);
    const move = `${start}${end}`; // UCI format e.g. e2e4

    // Check if correct (ignoring promotion suffix for simplicity unless critical)
    const isCorrect = solution.startsWith(move);

    if (isCorrect) {
      // Update board visually
      const newBoard = [...board.map(row => [...row])];
      newBoard[r][c] = newBoard[selectedSquare.r][selectedSquare.c];
      newBoard[selectedSquare.r][selectedSquare.c] = '';
      setBoard(newBoard);
      
      setStatus('SUCCESS');
      if (navigator.vibrate) navigator.vibrate(50);
      setTimeout(onSuccess, 800);
    } else {
      setStatus('FAIL');
      if (navigator.vibrate) navigator.vibrate(200);
      setSelectedSquare(null);
      setTimeout(() => setStatus('IDLE'), 1000);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-800 rounded-xl">
        <Loader2 className="animate-spin text-cyan-400 mb-4" size={48} />
        <p className="text-slate-300">Setting up the board...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-2xl p-4 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      <div className="flex items-center gap-2 mb-4 text-amber-400">
        <Trophy />
        <h2 className="text-2xl font-bold text-white">Chess Puzzle</h2>
      </div>

      <div className="mb-6 flex items-center gap-2 text-slate-200 bg-slate-900 px-6 py-3 rounded-lg w-full justify-center">
        <HelpCircle size={20} />
        <span className="text-base font-medium">{description}</span>
      </div>

      <div className="bg-[#5c4033] p-4 rounded-md shadow-2xl">
        <div className="grid grid-cols-8 grid-rows-8 gap-0 border-4 border-[#8b4513]">
          {board.map((row, r) => (
            row.map((piece, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected = selectedSquare?.r === r && selectedSquare?.c === c;
              
              let bgClass = isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]';
              if (isSelected) bgClass = 'bg-yellow-400/80';
              if (status === 'FAIL' && isSelected) bgClass = 'bg-red-500';

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => handleSquareClick(r, c)}
                  className={`
                    w-10 h-10 
                    mobile:w-12 mobile:h-12 
                    sm:w-16 sm:h-16 
                    md:w-20 md:h-20 
                    flex items-center justify-center 
                    cursor-pointer select-none transition-colors duration-150
                    ${bgClass}
                  `}
                  style={{ color: PIECES[piece] && piece === piece.toUpperCase() ? 'white' : 'black' }}
                >
                  <span 
                    className={`
                      ${piece === piece.toUpperCase() ? 'drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]' : ''}
                      text-3xl mobile:text-4xl sm:text-5xl md:text-6xl
                    `}
                  >
                    {PIECES[piece]}
                  </span>
                </div>
              );
            })
          ))}
        </div>
      </div>
      
      <div className="mt-6 text-center">
        <p className="text-lg text-slate-300 font-bold uppercase tracking-widest">{isWhiteTurn ? "White" : "Black"} to move</p>
        {status === 'FAIL' && <p className="text-red-400 font-bold mt-2 animate-pulse text-xl">Wrong move! Try again.</p>}
      </div>
    </div>
  );
};

export default ChessChallenge;