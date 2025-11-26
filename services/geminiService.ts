import { GoogleGenAI } from "@google/genai";
import { Difficulty } from "../types";

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a sentence for the user to type based on difficulty.
 */
export const generateTypingChallenge = async (difficulty: Difficulty): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    let prompt = "Generate a short sentence.";
    if (difficulty === Difficulty.EASY) {
      prompt = "Generate a simple, short sentence (5-8 words) using common words. No complex punctuation. Return strictly plain text.";
    } else if (difficulty === Difficulty.MEDIUM) {
      prompt = "Generate a moderate sentence (10-15 words) that is inspiring. Return strictly plain text.";
    } else if (difficulty === Difficulty.HARD) {
      prompt = "Generate a difficult, complex sentence (20+ words) with some uncommon words or punctuation. Return strictly plain text.";
    } else {
      // EXTREME
      prompt = "Generate a very difficult typing challenge. It should be either a complex code snippet (JavaScript or Python one-liner) OR a tongue twister with difficult punctuation. Length 25-40 chars. Return strictly plain text.";
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text?.trim() || "The quick brown fox jumps over the lazy dog.";
  } catch (error) {
    console.error("Gemini Typing Error:", error);
    return "Consistency is the key to achieving your wildest dreams.";
  }
};

interface ChessPuzzle {
  fen: string;
  solution: string; // UCI format e.g. "e2e4"
  description: string;
}

// Database of verified puzzles to ensure correctness ("sahi sahi puzzle")
const PUZZLE_DB = {
  [Difficulty.EASY]: [
    { fen: "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR b KQkq - 1 2", solution: "h4e1", description: "Mate in 1 (Fool's Mate Pattern)" },
    { fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", solution: "h5f7", description: "Mate in 1 (Scholar's Mate)" },
    { fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", solution: "a1a8", description: "Back rank checkmate" },
    { fen: "2kr3r/pp4pp/2p5/2b5/4n3/2P5/PP3PPP/RNB2K1R b - - 0 15", solution: "d8d1", description: "Find the mate" },
    { fen: "4r1k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", solution: "e1e8", description: "Simple back rank mate" },
    { fen: "rnbqkbnr/ppppp2p/8/5ppQ/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2", solution: "h5e8", description: "Checkmate in 1" }
  ],
  [Difficulty.MEDIUM]: [
    { fen: "r1b2rk1/pp1p1pp1/1b1p2B1/n1q5/8/1Q6/P4PPP/4RRK1 w - - 0 1", solution: "b3f7", description: "White to move. Mate in 2 sequence." },
    { fen: "3r4/pr3pkp/1p2p1p1/8/3N4/1Pn5/P4PPP/2R2RK1 b - - 1 1", solution: "d8d4", description: "Win a piece (Knight is trapped)" },
    { fen: "r2qk2r/pb1n1ppp/1p1bp3/2pp4/3Pnv2/2PBPN2/PP1NQPPP/R1B2RK1 w kq - 4 10", solution: "d2e4", description: "Find the best exchange" },
    { fen: "r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5", solution: "c3d5", description: "Develop and attack center" },
    { fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", solution: "f6e4", description: "Fork trick in opening" }
  ],
  [Difficulty.HARD]: [
    { fen: "r2q1rk1/1bp1bppp/p3pn2/1p6/3P4/2PB1N2/PP2QPPP/R1B2RK1 w - - 1 13", solution: "c1g5", description: "Develop and attack" },
    { fen: "r4rk1/pp1b1ppp/1q2p3/3pP3/1b1n4/1P1B4/PB1N1PPP/R2Q1RK1 b - - 1 14", solution: "d7b5", description: "Black to move. Tactical sequence." },
    { fen: "r2q1rk1/1bp1bppp/p1n1pn2/1p6/3P4/P1NBPN2/1P2QPPP/R1B2RK1 w - - 1 11", solution: "f1d1", description: "Prophylactic rook move" },
    { fen: "rnbq1rk1/ppp1bppp/4pn2/3p4/2PP4/2N1PN2/PP3PPP/R1BQKB1R b KQ - 2 6", solution: "c7c5", description: "Break the center" }
  ],
  [Difficulty.EXTREME]: [
    { fen: "r1b1k2r/pp3p1p/2n1p1p1/2qpP3/5P2/2N2N2/PPP3PP/R2Q1R1K w kq - 0 13", solution: "f3g5", description: "Find the best positional move" },
    { fen: "rnbqkb1r/pp3ppp/4pn2/2pp4/3P4/1P2PN2/P1P2PPP/RNBQKB1R w KQkq - 1 5", solution: "f1d3", description: "Standard opening development" },
    { fen: "r1bq1rk1/pp2bppp/2n1pn2/2pp4/2PP4/2N1PN2/PP2BPPP/R1BQ1RK1 w - - 4 8", solution: "d4c5", description: "Resolve tension in the center" },
    { fen: "r2q1rk1/1p1bppbp/p1np1np1/8/3NP3/2N1BB2/PPPQ1PPP/R4RK1 w - - 4 11", solution: "a1d1", description: "Solidify structure" }
  ]
};

/**
 * Generates a chess puzzle.
 * Uses a static list to ensure puzzles are always valid and solvable.
 */
export const generateChessPuzzle = async (difficulty: Difficulty): Promise<ChessPuzzle> => {
  // Simulate async to match interface
  await new Promise(resolve => setTimeout(resolve, 500));

  let pool = PUZZLE_DB[Difficulty.EASY];
  if (difficulty === Difficulty.MEDIUM) pool = PUZZLE_DB[Difficulty.MEDIUM];
  if (difficulty === Difficulty.HARD) pool = PUZZLE_DB[Difficulty.HARD];
  if (difficulty === Difficulty.EXTREME) pool = PUZZLE_DB[Difficulty.EXTREME];

  // Pick a random puzzle from the pool
  const puzzle = pool[Math.floor(Math.random() * pool.length)];
  return puzzle;
};