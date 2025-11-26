
import React, { useState, useEffect } from 'react';
import { generateTypingChallenge } from '../services/geminiService';
import { Keyboard, Loader2 } from 'lucide-react';
import { ChallengeProps } from '../types';

const TypingChallenge: React.FC<ChallengeProps> = ({ onSuccess, difficulty }) => {
  const [targetText, setTargetText] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChallenge = async () => {
      setLoading(true);
      const text = await generateTypingChallenge(difficulty);
      setTargetText(text);
      setLoading(false);
    };
    fetchChallenge();
  }, [difficulty]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setInput(val);
    if (val === targetText) {
      onSuccess();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-800 rounded-xl">
        <Loader2 className="animate-spin text-cyan-400 mb-4" size={48} />
        <p className="text-slate-300">Generating Challenge...</p>
      </div>
    );
  }

  // Calculate matching characters for styling
  const getCharClass = (char: string, index: number) => {
    if (index >= input.length) return 'text-slate-500';
    return char === input[index] ? 'text-green-400' : 'text-red-500 bg-red-900/30';
  };

  return (
    <div className="flex flex-col w-full max-w-2xl p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      <div className="flex items-center gap-2 mb-4 text-purple-400">
        <Keyboard />
        <h2 className="text-xl font-bold text-white">Type Exact Sentence</h2>
      </div>

      <div className="mb-2 text-sm text-slate-400">Difficulty: {difficulty}</div>

      <div className="mb-6 text-xl font-mono leading-relaxed bg-slate-900 p-4 rounded-lg select-none break-all whitespace-pre-wrap">
        {targetText.split('').map((char, idx) => (
          <span key={idx} className={getCharClass(char, idx)}>{char}</span>
        ))}
      </div>

      <textarea
        value={input}
        onChange={handleChange}
        placeholder="Start typing here..."
        className="w-full h-32 bg-slate-700 text-white p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-lg resize-none"
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
      />
      
      <p className="text-slate-400 text-sm mt-4 text-center">
        Type the text exactly as shown above to stop the alarm.
      </p>
    </div>
  );
};

export default TypingChallenge;
