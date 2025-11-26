
import React, { useState, useEffect } from 'react';
import { Check, Brain } from 'lucide-react';
import { ChallengeProps, Difficulty } from '../types';

const MathChallenge: React.FC<ChallengeProps> = ({ onSuccess, difficulty }) => {
  const [problem, setProblem] = useState<{ q: string; a: number }>({ q: '', a: 0 });
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [questionsLeft, setQuestionsLeft] = useState(5);

  const generateProblem = () => {
    let q = '';
    let a = 0;

    const operators = ['+', '-', '*'];
    
    if (difficulty === Difficulty.EASY) {
      // Simple addition/subtraction
      const op = operators[Math.floor(Math.random() * 2)]; // + or -
      const n1 = Math.floor(Math.random() * 20) + 1;
      const n2 = Math.floor(Math.random() * 10) + 1;
      q = `${n1} ${op} ${n2}`;
    } else if (difficulty === Difficulty.MEDIUM) {
      // 3 numbers or multiplication
      const type = Math.random() > 0.5 ? 'MIXED' : 'MULT';
      if (type === 'MULT') {
        const n1 = Math.floor(Math.random() * 12) + 2;
        const n2 = Math.floor(Math.random() * 12) + 2;
        q = `${n1} * ${n2}`;
      } else {
        const n1 = Math.floor(Math.random() * 50);
        const n2 = Math.floor(Math.random() * 20);
        const n3 = Math.floor(Math.random() * 20);
        const op1 = operators[Math.floor(Math.random() * 2)];
        const op2 = operators[Math.floor(Math.random() * 2)];
        q = `${n1} ${op1} ${n2} ${op2} ${n3}`;
      }
    } else if (difficulty === Difficulty.HARD) {
      // HARD: Larger numbers, multiplication mixed
      const n1 = Math.floor(Math.random() * 20) + 5;
      const n2 = Math.floor(Math.random() * 10) + 2;
      const n3 = Math.floor(Math.random() * 50) + 10;
      q = `${n1} * ${n2} + ${n3}`; // e.g. 15 * 5 + 30
    } else {
      // EXTREME: 3 operators, parenthesis maybe? Or just bigger.
      // Let's do (A * B) - C + D
      const n1 = Math.floor(Math.random() * 20) + 10;
      const n2 = Math.floor(Math.random() * 15) + 3;
      const n3 = Math.floor(Math.random() * 100) + 50;
      const n4 = Math.floor(Math.random() * 50) + 1;
      q = `${n1} * ${n2} - ${n3} + ${n4}`;
    }

    // eslint-disable-next-line no-eval
    a = eval(q);
    
    setProblem({ q, a });
    setInput('');
    setError(false);
  };

  useEffect(() => {
    generateProblem();
  }, [questionsLeft]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(input) === problem.a) {
      if (questionsLeft > 1) {
        setQuestionsLeft(prev => prev - 1);
        // Vibrate for success
        if (navigator.vibrate) navigator.vibrate(50);
      } else {
        onSuccess();
      }
    } else {
      setError(true);
      setInput('');
      // Vibrate for error
      if (navigator.vibrate) navigator.vibrate(200);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="text-cyan-400" />
        <h2 className="text-2xl font-bold text-white">Math Awake</h2>
      </div>
      
      <div className="w-full bg-slate-700 h-2 rounded-full mb-6 overflow-hidden">
        <div 
          className="bg-cyan-500 h-full transition-all duration-300"
          style={{ width: `${((6 - questionsLeft) / 5) * 100}%` }}
        />
      </div>
      <p className="text-slate-400 text-sm mb-2">Question {6 - questionsLeft} of 5</p>

      <div className="text-4xl font-mono text-cyan-400 mb-8 bg-slate-900 px-6 py-4 rounded-lg tracking-wider text-center">
        {problem.q}
      </div>
      
      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Answer"
          className={`w-full bg-slate-700 text-white text-3xl text-center py-4 rounded-lg focus:outline-none focus:ring-4 transition-all ${error ? 'ring-4 ring-red-500' : 'focus:ring-cyan-500'}`}
          autoFocus
        />
        <button
          type="submit"
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 rounded-lg text-xl flex items-center justify-center gap-2 transition-colors"
        >
          <Check size={24} /> Submit
        </button>
      </form>
      
      {error && <p className="text-red-400 mt-4 font-bold animate-pulse">Incorrect. Try again!</p>}
    </div>
  );
};

export default MathChallenge;
