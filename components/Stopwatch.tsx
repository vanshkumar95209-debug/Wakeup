
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';

const Stopwatch: React.FC = () => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - time;
      intervalRef.current = window.setInterval(() => {
        setTime(Date.now() - startTimeRef.current);
      }, 10);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const toggleStart = () => {
    setIsRunning(!isRunning);
  };

  const reset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
  };

  const lap = () => {
    setLaps(prev => [time, ...prev]);
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto p-4">
      {/* Main Display */}
      <div className="w-64 h-64 rounded-full border-4 border-slate-700 bg-slate-800 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.15)] mb-12 relative">
        <div className="text-5xl font-mono font-bold text-cyan-400 tracking-wider">
          {formatTime(time)}
        </div>
        {isRunning && (
            <div className="absolute inset-0 rounded-full border-t-4 border-cyan-500 animate-spin opacity-50"></div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6 mb-8">
        <button 
          onClick={reset}
          className="w-16 h-16 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-all border border-slate-700"
        >
          <RotateCcw size={24} />
        </button>

        <button 
          onClick={toggleStart}
          className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${isRunning ? 'bg-red-500/20 text-red-500 border-2 border-red-500' : 'bg-cyan-500 text-white shadow-cyan-500/30'}`}
        >
          {isRunning ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
        </button>

        <button 
          onClick={lap}
          disabled={!isRunning}
          className="w-16 h-16 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-all border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Flag size={24} />
        </button>
      </div>

      {/* Laps */}
      {laps.length > 0 && (
        <div className="w-full bg-slate-800 rounded-xl border border-slate-700 overflow-hidden max-h-60 overflow-y-auto">
          {laps.map((lapTime, index) => (
            <div key={index} className="flex justify-between items-center p-4 border-b border-slate-700 last:border-0 text-slate-300 font-mono">
              <span className="text-slate-500 text-sm">Lap {laps.length - index}</span>
              <span className="text-xl">{formatTime(lapTime)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Stopwatch;
