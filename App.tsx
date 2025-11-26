

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Volume2, Bell, X, Brain, Keyboard, Grid3X3, Music, Pencil, Play, Square, Upload, Trophy, Timer as TimerIcon, Watch } from 'lucide-react';
import { Alarm, ChallengeType, Difficulty } from './types';
import MathChallenge from './components/MathChallenge';
import TypingChallenge from './components/TypingChallenge';
import MemoryChallenge from './components/MemoryChallenge';
import ChessChallenge from './components/ChessChallenge';
import Stopwatch from './components/Stopwatch';
import Timer from './components/Timer';

// Sound Library
const ALARM_SOUNDS = [
  { name: 'Classic Alarm', url: 'https://assets.mixkit.co/active_storage/sfx/995/995-preview.mp3' },
  { name: 'Morning Birds', url: 'https://assets.mixkit.co/active_storage/sfx/120/120-preview.mp3' },
  { name: 'Sci-Fi Alert', url: 'https://assets.mixkit.co/active_storage/sfx/2860/2860-preview.mp3' },
  { name: 'Energetic Beat', url: 'https://assets.mixkit.co/active_storage/sfx/219/219-preview.mp3' },
  { name: 'Digital Beep', url: 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3' },
  { name: 'Gentle Guitar', url: 'https://assets.mixkit.co/active_storage/sfx/138/138-preview.mp3' },
];

const formatTime = (date: Date) => {
  return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
};

const formatTimeWithSeconds = (date: Date) => {
  return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

type Tab = 'ALARM' | 'STOPWATCH' | 'TIMER';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('ALARM');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const saved = localStorage.getItem('alarms');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [ringingAlarm, setRingingAlarm] = useState<Alarm | null>(null);
  
  // Alarm Form State
  const [formTime, setFormTime] = useState('07:00');
  const [formType, setFormType] = useState<ChallengeType>(ChallengeType.MATH);
  const [formLabel, setFormLabel] = useState('Wake Up');
  const [formDifficulty, setFormDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [formSound, setFormSound] = useState(ALARM_SOUNDS[0].url);
  const [customSoundName, setCustomSoundName] = useState<string>('');

  // Audio Refs
  const mainAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  // Initialize Audio
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    mainAudioRef.current = audio;

    const preview = new Audio();
    previewAudioRef.current = preview;
    preview.onended = () => setIsPreviewing(false);

    return () => {
      audio.pause();
      mainAudioRef.current = null;
      preview.pause();
      previewAudioRef.current = null;
    };
  }, []);

  // Timer Tick and Alarm Check
  useEffect(() => {
    const checkAlarms = (now: Date) => {
      if (ringingAlarm) return;

      const currentStr = formatTime(now);
      const currentSeconds = now.getSeconds();

      if (currentSeconds !== 0) return; 

      const foundAlarm = alarms.find(a => a.isActive && a.time === currentStr);

      if (foundAlarm) {
        triggerAlarm(foundAlarm);
      }
    };

    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      checkAlarms(now);
    }, 1000);

    return () => clearInterval(timer);
  }, [alarms, ringingAlarm]);

  // Save alarms to local storage
  useEffect(() => {
    localStorage.setItem('alarms', JSON.stringify(alarms));
  }, [alarms]);

  const triggerAlarm = (alarm: Alarm) => {
    setRingingAlarm(alarm);
    if (mainAudioRef.current) {
      mainAudioRef.current.src = alarm.sound;
      mainAudioRef.current.currentTime = 0;
      const playPromise = mainAudioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.log("Audio play prevented/interrupted:", e));
      }
    }
  };

  const stopAlarm = () => {
    if (mainAudioRef.current) {
      mainAudioRef.current.pause();
      mainAudioRef.current.currentTime = 0;
    }
    setRingingAlarm(null);
  };

  const handleTimerEnd = () => {
    // Create a temporary alarm for the timer
    const timerAlarm: Alarm = {
      id: 'timer-' + Date.now(),
      time: formatTime(new Date()),
      isActive: true,
      label: 'Timer Finished',
      challengeType: ChallengeType.SIMPLE,
      difficulty: Difficulty.EASY,
      sound: ALARM_SOUNDS[4].url, // Digital Beep
      days: []
    };
    triggerAlarm(timerAlarm);
  };

  const openAddModal = () => {
    setEditingAlarmId(null);
    setFormTime('07:00');
    setFormLabel('Wake Up');
    setFormType(ChallengeType.MATH);
    setFormDifficulty(Difficulty.MEDIUM);
    setFormSound(ALARM_SOUNDS[0].url);
    setCustomSoundName('');
    setIsModalOpen(true);
  };

  const openEditModal = (alarm: Alarm) => {
    setEditingAlarmId(alarm.id);
    setFormTime(alarm.time);
    setFormLabel(alarm.label);
    setFormType(alarm.challengeType);
    setFormDifficulty(alarm.difficulty);
    setFormSound(alarm.sound);
    
    // Check if sound is custom (not in list)
    const isStandard = ALARM_SOUNDS.some(s => s.url === alarm.sound);
    setCustomSoundName(isStandard ? '' : 'Custom Sound');
    
    setIsModalOpen(true);
  };

  const handleSaveAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingAlarmId) {
      // Update existing
      setAlarms(alarms.map(a => a.id === editingAlarmId ? {
        ...a,
        time: formTime,
        label: formLabel,
        challengeType: formType,
        difficulty: formDifficulty,
        sound: formSound,
      } : a));
    } else {
      // Create new
      const newAlarm: Alarm = {
        id: Date.now().toString(),
        time: formTime,
        label: formLabel,
        isActive: true,
        challengeType: formType,
        difficulty: formDifficulty,
        sound: formSound,
        days: [0, 1, 2, 3, 4, 5, 6]
      };
      setAlarms([...alarms, newAlarm]);
    }
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      setIsPreviewing(false);
    }
  };

  const deleteAlarm = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setAlarms(prevAlarms => prevAlarms.filter(a => a.id !== id));
  };

  const toggleAlarm = (id: string) => {
    setAlarms(alarms.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large! Please choose a file under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setFormSound(result);
        setCustomSoundName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const togglePreview = () => {
    if (!previewAudioRef.current) return;

    if (isPreviewing) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      setIsPreviewing(false);
    } else {
      previewAudioRef.current.src = formSound;
      const playPromise = previewAudioRef.current.play();
      setIsPreviewing(true);
      
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.log("Preview playback interrupted:", error);
          setIsPreviewing(false);
        });
      }
    }
  };

  const getChallengeIcon = (type: ChallengeType) => {
    switch(type) {
      case ChallengeType.MATH: return <Brain size={16} />;
      case ChallengeType.TYPING: return <Keyboard size={16} />;
      case ChallengeType.MEMORY: return <Grid3X3 size={16} />;
      case ChallengeType.CHESS: return <Trophy size={16} />;
      default: return <Bell size={16} />;
    }
  };

  // Full Screen Challenge View
  if (ringingAlarm) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center p-4">
        {/* Background Animation */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-gradient-to-br from-red-500/20 via-transparent to-purple-500/20 animate-pulse"></div>
        </div>

        <div className="z-10 flex flex-col items-center mb-8 animate-ring">
          <Bell size={64} className="text-red-500 mb-4" />
          <h1 className="text-6xl font-bold text-white mb-2">{ringingAlarm.time}</h1>
          <p className="text-2xl text-red-300 font-semibold">{ringingAlarm.label}</p>
          {ringingAlarm.challengeType !== ChallengeType.SIMPLE && (
             <p className="text-sm text-slate-400 mt-2 uppercase tracking-widest">{ringingAlarm.difficulty} Challenge</p>
          )}
        </div>

        <div className="z-10 w-full flex justify-center">
          {ringingAlarm.challengeType === ChallengeType.MATH && (
            <MathChallenge onSuccess={stopAlarm} difficulty={ringingAlarm.difficulty} />
          )}
          {ringingAlarm.challengeType === ChallengeType.TYPING && (
            <TypingChallenge onSuccess={stopAlarm} difficulty={ringingAlarm.difficulty} />
          )}
          {ringingAlarm.challengeType === ChallengeType.MEMORY && (
            <MemoryChallenge onSuccess={stopAlarm} difficulty={ringingAlarm.difficulty} />
          )}
          {ringingAlarm.challengeType === ChallengeType.CHESS && (
            <ChessChallenge onSuccess={stopAlarm} difficulty={ringingAlarm.difficulty} />
          )}
          {ringingAlarm.challengeType === ChallengeType.SIMPLE && (
            <div className="flex flex-col items-center gap-6 p-8 bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl max-w-sm w-full">
              <div className="w-24 h-24 rounded-full bg-cyan-500/20 flex items-center justify-center animate-bounce">
                  <TimerIcon size={48} className="text-cyan-400" />
              </div>
              <h2 className="text-3xl font-bold text-white">Time's Up!</h2>
              <button
                onClick={stopAlarm}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl text-xl transition-all shadow-lg hover:shadow-red-500/30 active:scale-95"
              >
                Stop Timer
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center relative overflow-hidden font-sans">
      
      {/* Header Area */}
      <header className="w-full max-w-2xl p-6 md:p-8 flex flex-col items-center z-10">
        {activeTab === 'ALARM' && (
          <>
            <div className="text-slate-400 text-sm font-bold tracking-widest uppercase mb-4">Current Time</div>
            <div className="text-6xl md:text-8xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-lg">
              {formatTimeWithSeconds(currentTime)}
            </div>
            <div className="text-xl text-slate-400 mt-2">
                {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
          </>
        )}
        {activeTab === 'STOPWATCH' && <h1 className="text-2xl font-bold text-cyan-400 tracking-widest uppercase">Stopwatch</h1>}
        {activeTab === 'TIMER' && <h1 className="text-2xl font-bold text-cyan-400 tracking-widest uppercase">Timer</h1>}
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-lg px-4 pb-32 z-10 flex flex-col gap-4 flex-1">
        
        {/* Alarm View */}
        <div className={activeTab === 'ALARM' ? 'block' : 'hidden'}>
          {alarms.length === 0 && (
            <div className="text-center p-8 text-slate-500 bg-slate-800/50 rounded-2xl border border-slate-700/50 backdrop-blur-sm">
              <Volume2 className="mx-auto mb-3 opacity-50" size={32} />
              <p>No alarms set. Add one to wake up!</p>
            </div>
          )}

          <div className="space-y-4">
            {alarms.map(alarm => (
              <div key={alarm.id} className={`relative group p-6 rounded-2xl border transition-all duration-300 ${alarm.isActive ? 'bg-slate-800 border-slate-600 shadow-lg' : 'bg-slate-900 border-slate-800 opacity-60'}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-4xl font-mono font-bold text-white tracking-tight">{alarm.time}</div>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-sm font-medium text-slate-400">{alarm.label}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-700 text-cyan-300 flex items-center gap-1 border border-slate-600">
                          {getChallengeIcon(alarm.challengeType)}
                          {alarm.challengeType}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full border text-white font-bold
                          ${alarm.difficulty === Difficulty.EASY ? 'bg-green-900/50 border-green-500' : 
                            alarm.difficulty === Difficulty.MEDIUM ? 'bg-yellow-900/50 border-yellow-500' : 
                            alarm.difficulty === Difficulty.HARD ? 'bg-orange-900/50 border-orange-500' : 'bg-red-900/50 border-red-500 animate-pulse'}`}>
                          {alarm.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleAlarm(alarm.id)}
                      className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 mr-2 ${alarm.isActive ? 'bg-cyan-600' : 'bg-slate-700'}`}
                    >
                        <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${alarm.isActive ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                    
                    <button 
                        onClick={() => openEditModal(alarm)}
                        className="p-2 text-slate-400 hover:text-cyan-400 transition-colors bg-slate-700/50 rounded-lg"
                        title="Edit Alarm"
                      >
                        <Pencil size={18} />
                    </button>

                    <button 
                        onClick={(e) => deleteAlarm(e, alarm.id)}
                        className="p-2 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors bg-red-900/20 rounded-lg relative z-20"
                        title="Delete Alarm"
                      >
                        <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stopwatch View */}
        <div className={activeTab === 'STOPWATCH' ? 'block' : 'hidden'}>
           <Stopwatch />
        </div>

        {/* Timer View */}
        <div className={activeTab === 'TIMER' ? 'block' : 'hidden'}>
           <Timer onTimerEnd={handleTimerEnd} />
        </div>

      </main>

      {/* Floating Action Button (Only for Alarm) */}
      {activeTab === 'ALARM' && (
        <button
          onClick={openAddModal}
          className="fixed bottom-24 right-8 w-16 h-16 bg-cyan-500 hover:bg-cyan-400 text-white rounded-full shadow-lg shadow-cyan-500/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95 z-40"
        >
          <Plus size={32} />
        </button>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full bg-slate-800 border-t border-slate-700 pb-safe z-40">
        <div className="max-w-md mx-auto flex justify-around p-2">
          <button 
            onClick={() => setActiveTab('ALARM')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors w-20 ${activeTab === 'ALARM' ? 'text-cyan-400 bg-slate-700/50' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Bell size={24} fill={activeTab === 'ALARM' ? "currentColor" : "none"} />
            <span className="text-[10px] font-bold">Alarm</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('STOPWATCH')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors w-20 ${activeTab === 'STOPWATCH' ? 'text-cyan-400 bg-slate-700/50' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Watch size={24} />
            <span className="text-[10px] font-bold">Stopwatch</span>
          </button>

          <button 
            onClick={() => setActiveTab('TIMER')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors w-20 ${activeTab === 'TIMER' ? 'text-cyan-400 bg-slate-700/50' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <TimerIcon size={24} />
            <span className="text-[10px] font-bold">Timer</span>
          </button>
        </div>
      </nav>

      {/* Add/Edit Alarm Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-700 max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-800 z-10">
                <h2 className="text-2xl font-bold text-white">{editingAlarmId ? 'Edit Alarm' : 'New Alarm'}</h2>
                <button onClick={closeModal} className="text-slate-400 hover:text-white"><X /></button>
             </div>
             <form onSubmit={handleSaveAlarm} className="p-6 flex flex-col gap-6">
                <div>
                  <label className="block text-slate-400 text-xs font-bold mb-2 tracking-wider">TIME</label>
                  <input 
                    type="time" 
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-600 text-white text-3xl p-4 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                   <label className="block text-slate-400 text-xs font-bold mb-2 tracking-wider">CHALLENGE TYPE</label>
                   <div className="grid grid-cols-4 gap-2">
                      {[
                        { type: ChallengeType.MATH, icon: Brain, label: 'Math' },
                        { type: ChallengeType.MEMORY, icon: Grid3X3, label: 'Memory' },
                        { type: ChallengeType.TYPING, icon: Keyboard, label: 'Typing' },
                        { type: ChallengeType.CHESS, icon: Trophy, label: 'Chess' }
                      ].map((item) => (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setFormType(item.type)}
                          className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${formType === item.type ? 'bg-cyan-900/50 border-cyan-500 text-cyan-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                        >
                           <item.icon size={20} />
                           <span className="text-[10px] font-bold uppercase">{item.label}</span>
                        </button>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 text-xs font-bold mb-2 tracking-wider">DIFFICULTY</label>
                    <select 
                      value={formDifficulty}
                      onChange={(e) => setFormDifficulty(e.target.value as Difficulty)}
                      className="w-full bg-slate-900 border border-slate-600 text-white p-3 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none appearance-none"
                    >
                      <option value={Difficulty.EASY}>Easy</option>
                      <option value={Difficulty.MEDIUM}>Medium</option>
                      <option value={Difficulty.HARD}>Hard</option>
                      <option value={Difficulty.EXTREME}>Extreme</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-xs font-bold mb-2 tracking-wider">SOUND</label>
                    <div className="relative">
                      <select 
                        value={customSoundName ? '' : formSound}
                        onChange={(e) => {
                          if (e.target.value) {
                            setFormSound(e.target.value);
                            setCustomSoundName('');
                          }
                        }}
                        className="w-full bg-slate-900 border border-slate-600 text-white p-3 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none appearance-none pr-8 text-sm"
                      >
                        {ALARM_SOUNDS.map(s => <option key={s.name} value={s.url}>{s.name}</option>)}
                        {customSoundName && <option value="">{customSoundName} (Custom)</option>}
                      </select>
                      <Music className="absolute right-3 top-3.5 text-slate-500 pointer-events-none" size={16} />
                    </div>
                  </div>
                </div>
                
                {/* Custom Sound Upload & Preview */}
                <div className="flex items-center gap-2">
                  <label className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-700 border border-slate-600 border-dashed text-slate-400 p-3 rounded-xl cursor-pointer transition-colors text-sm">
                    <Upload size={16} />
                    <span className="truncate max-w-[120px]">{customSoundName || "Upload Custom (.mp3)"}</span>
                    <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  
                  <button
                    type="button"
                    onClick={togglePreview}
                    className={`p-3 rounded-xl border transition-all ${isPreviewing ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-slate-900 border-slate-600 text-slate-400 hover:text-white'}`}
                  >
                    {isPreviewing ? <Square size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                  </button>
                </div>

                <div>
                  <label className="block text-slate-400 text-xs font-bold mb-2 tracking-wider">LABEL</label>
                  <input 
                    type="text" 
                    value={formLabel}
                    onChange={(e) => setFormLabel(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 text-white p-3 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    placeholder="e.g. Morning Workout"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition-all mt-2"
                >
                  {editingAlarmId ? 'Update Alarm' : 'Set Alarm'}
                </button>
             </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;