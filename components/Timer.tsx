
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface TimerProps {
  onTimerEnd: () => void;
}

const Timer: React.FC<TimerProps> = ({ onTimerEnd }) => {
  // Input state
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  
  // Running state
  const [timeLeft, setTimeLeft] = useState(0); // in milliseconds
  const [totalTime, setTotalTime] = useState(0); // in milliseconds
  const [isRunning, setIsRunning] = useState(false);
  const [isEditing, setIsEditing] = useState(true);

  // Refs for animation loop
  const endTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);

  const animate = () => {
    const now = Date.now();
    const remaining = Math.max(0, endTimeRef.current - now);
    
    setTimeLeft(remaining);

    if (remaining <= 0) {
      setIsRunning(false);
      onTimerEnd();
    } else {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isRunning) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isRunning]);

  const startTimer = () => {
    if (hours === 0 && minutes === 0 && seconds === 0 && timeLeft === 0) return;
    
    let currentRemaining = timeLeft;

    // If starting from edit mode, calculate total duration
    if (isEditing) {
      const durationMs = (hours * 3600 + minutes * 60 + seconds) * 1000;
      if (durationMs === 0) return;
      currentRemaining = durationMs;
      setTotalTime(durationMs);
      setTimeLeft(durationMs);
      setIsEditing(false);
    }

    // Set end time relative to now
    endTimeRef.current = Date.now() + currentRemaining;
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    // timeLeft state is already updated by the loop
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsEditing(true);
    setTimeLeft(0);
    setTotalTime(0);
  };

  const formatTimeDisplay = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Progress depletes from 100 to 0 (Full circle -> Empty)
  const progress = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  
  // Color transition based on progress percentage
  let progressColor = 'text-cyan-500';
  let strokeColorClass = 'text-cyan-500';
  
  if (!isEditing && totalTime > 0) {
      const percentage = (timeLeft / totalTime) * 100;
      if (percentage < 20) {
          progressColor = 'text-red-500';
          strokeColorClass = 'text-red-500';
      } else if (percentage < 50) {
          progressColor = 'text-amber-500';
          strokeColorClass = 'text-amber-500';
      }
  }

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto p-4">
      
      {/* Display / Input */}
      <div className="relative mb-12">
         {/* Progress Circle (Visual only when not editing) */}
         {!isEditing && (
            <div className="absolute inset-0 -m-4 rounded-full border-4 border-slate-800">
               {/* Background Track */}
               <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                 <circle 
                    cx="50" cy="50" r="48" 
                    fill="none" 
                    stroke="#1e293b" 
                    strokeWidth="4"
                 />
                 <circle 
                    cx="50" cy="50" r="48" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="4"
                    className={`${strokeColorClass} transition-colors duration-300`} 
                    strokeDasharray="301.59"
                    // Offset goes from 0 (Full) to 301.59 (Empty)
                    strokeDashoffset={301.59 - (301.59 * progress) / 100}
                    strokeLinecap="round"
                 />
               </svg>
            </div>
         )}
         
         {/* "Loading" Spinner Ring - Active when running */}
         {isRunning && (
            <div className="absolute inset-0 -m-4 rounded-full border-t-4 border-cyan-500/50 animate-spin pointer-events-none"></div>
         )}

         <div className="w-72 h-72 rounded-full bg-slate-800 flex items-center justify-center shadow-2xl z-10 relative border border-slate-700">
            {isEditing ? (
              <div className="flex items-center gap-2 text-4xl font-mono font-bold text-white">
                 <div className="flex flex-col items-center group">
                    <input 
                      type="number" 
                      value={hours} 
                      onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))} 
                      className="bg-transparent w-16 text-center focus:outline-none focus:text-cyan-400 border-b-2 border-transparent focus:border-cyan-500 transition-all placeholder-slate-600"
                    />
                    <span className="text-xs text-slate-500 font-sans mt-1 group-focus-within:text-cyan-500">HR</span>
                 </div>
                 <span className="pb-6 text-slate-600">:</span>
                 <div className="flex flex-col items-center group">
                    <input 
                      type="number" 
                      value={minutes} 
                      onChange={(e) => setMinutes(Math.max(0, parseInt(e.target.value) || 0))} 
                      className="bg-transparent w-16 text-center focus:outline-none focus:text-cyan-400 border-b-2 border-transparent focus:border-cyan-500 transition-all placeholder-slate-600"
                    />
                    <span className="text-xs text-slate-500 font-sans mt-1 group-focus-within:text-cyan-500">MIN</span>
                 </div>
                 <span className="pb-6 text-slate-600">:</span>
                 <div className="flex flex-col items-center group">
                    <input 
                      type="number" 
                      value={seconds} 
                      onChange={(e) => setSeconds(Math.max(0, parseInt(e.target.value) || 0))} 
                      className="bg-transparent w-16 text-center focus:outline-none focus:text-cyan-400 border-b-2 border-transparent focus:border-cyan-500 transition-all placeholder-slate-600"
                    />
                    <span className="text-xs text-slate-500 font-sans mt-1 group-focus-within:text-cyan-500">SEC</span>
                 </div>
              </div>
            ) : (
              <div className={`text-6xl font-mono font-bold ${progressColor} transition-all duration-300 ${isRunning ? 'animate-pulse' : ''}`}>
                {formatTimeDisplay(timeLeft)}
              </div>
            )}
         </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button 
          onClick={resetTimer}
          className="w-16 h-16 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-all border border-slate-700 active:scale-95"
        >
          <RotateCcw size={24} />
        </button>

        <button 
          onClick={isRunning ? pauseTimer : startTimer}
          className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${isRunning ? 'bg-amber-500/20 text-amber-500 border-2 border-amber-500' : 'bg-cyan-500 text-white shadow-cyan-500/30 hover:bg-cyan-400'}`}
        >
          {isRunning ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
        </button>
      </div>

      {/* Presets */}
      {isEditing && (
        <div className="mt-12 grid grid-cols-4 gap-3 w-full">
           {[1, 5, 10, 30].map(m => (
             <button 
               key={m}
               onClick={() => { setHours(0); setMinutes(m); setSeconds(0); }}
               className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 py-3 rounded-xl text-sm font-bold transition-all hover:border-cyan-500 hover:text-cyan-400 active:scale-95"
             >
               {m} m
             </button>
           ))}
        </div>
      )}
    </div>
  );
};

export default Timer;
