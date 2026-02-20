
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Brain } from 'lucide-react';
import { recordFocusSession } from '../services/db';
import { useAuth } from '../contexts/AuthContext';

const FocusTimer: React.FC = () => {
  const { user } = useAuth();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const durationRef = useRef(25 * 60);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (mode === 'focus' && user) {
        recordFocusSession(user.uid, durationRef.current / 60);
        // Play notification sound here in real app
      }
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode, user]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(durationRef.current);
  };

  const setTimerMode = (newMode: 'focus' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsActive(false);
    let newDuration = 25 * 60;
    if (newMode === 'shortBreak') newDuration = 5 * 60;
    if (newMode === 'longBreak') newDuration = 15 * 60;
    durationRef.current = newDuration;
    setTimeLeft(newDuration);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((durationRef.current - timeLeft) / durationRef.current) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto pt-24 pb-32 px-4 animate-fade-in flex flex-col items-center">
      <h2 className="text-3xl font-light text-white mb-8 text-center">Deep Focus</h2>

      {/* Mode Selectors */}
      <div className="flex gap-4 mb-12">
        <button 
          onClick={() => setTimerMode('focus')}
          className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'focus' ? 'bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'bg-white/5 text-slate-400'}`}
        >
          Focus
        </button>
        <button 
          onClick={() => setTimerMode('shortBreak')}
          className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'shortBreak' ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-white/5 text-slate-400'}`}
        >
          Short Break
        </button>
        <button 
          onClick={() => setTimerMode('longBreak')}
          className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'longBreak' ? 'bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]' : 'bg-white/5 text-slate-400'}`}
        >
          Long Break
        </button>
      </div>

      {/* 3D Timer Display */}
      <div className="relative w-80 h-80 flex items-center justify-center mb-12 group">
         {/* Background Glow */}
         <div className={`absolute inset-0 rounded-full blur-[80px] transition-colors duration-1000 ${isActive ? 'bg-cyan-500/20' : 'bg-white/5'}`}></div>

         {/* SVG Progress Ring */}
         <svg className="w-full h-full -rotate-90 transform relative z-10">
            <circle cx="160" cy="160" r="140" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="none" />
            <circle 
              cx="160" cy="160" r="140" 
              stroke={mode === 'focus' ? '#06b6d4' : mode === 'shortBreak' ? '#10b981' : '#a855f7'} 
              strokeWidth="8" 
              fill="none" 
              strokeDasharray="880"
              strokeDashoffset={880 - (880 * progress) / 100}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear"
            />
         </svg>

         {/* Center Time */}
         <div className="absolute flex flex-col items-center">
            <div className="text-6xl font-bold text-white tracking-widest font-mono mb-2 drop-shadow-lg">
                {formatTime(timeLeft)}
            </div>
            <div className="text-slate-400 uppercase tracking-[0.2em] text-sm animate-pulse">
                {isActive ? (mode === 'focus' ? 'Flowing' : 'Resting') : 'Paused'}
            </div>
         </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
         <button 
           onClick={resetTimer}
           className="p-4 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
         >
            <RotateCcw size={24} />
         </button>

         <button 
           onClick={toggleTimer}
           className={`
             w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95
             ${isActive 
                ? 'bg-white/10 border border-white/20 text-white' 
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-500/30'}
           `}
         >
            {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
         </button>
      </div>

      {/* Tips */}
      <div className="mt-12 glass-panel p-6 rounded-2xl max-w-md text-center border border-white/5">
         <div className="flex items-center justify-center gap-2 text-cyan-300 mb-2">
            <Brain size={18} />
            <span className="font-medium">Productivity Tip</span>
         </div>
         <p className="text-slate-400 text-sm">
            {mode === 'focus' 
                ? "Single-tasking allows your brain to enter a flow state. Put your phone away for these 25 minutes." 
                : "Stand up, stretch, and look at something 20 feet away to rest your eyes."}
         </p>
      </div>
    </div>
  );
};

export default FocusTimer;
