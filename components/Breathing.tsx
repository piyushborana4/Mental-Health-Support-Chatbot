
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Wind } from 'lucide-react';

interface BreathingProps {
  onSessionComplete: (minutes: number) => void;
}

const Breathing: React.FC<BreathingProps> = ({ onSessionComplete }) => {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [cycleTimer, setCycleTimer] = useState(0); 
  const [sessionDuration, setSessionDuration] = useState(0); 
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive) {
      if (!startTimeRef.current) startTimeRef.current = Date.now();
      
      interval = setInterval(() => {
        // Animation Cycle Logic (4-7-8 Technique)
        setCycleTimer((prev) => {
          const newTime = prev + 1;
          const cycle = newTime % 19; 
          
          if (cycle < 4) setPhase('Inhale');
          else if (cycle < 11) setPhase('Hold');
          else setPhase('Exhale');
          
          return newTime;
        });

        // Track total session duration
        setSessionDuration(prev => prev + 1);
      }, 1000);
    } else {
      // Session stopped
      if (sessionDuration > 10) { 
        const minutes = parseFloat((sessionDuration / 60).toFixed(1));
        if (minutes > 0) {
            onSessionComplete(minutes);
        }
      }
      setSessionDuration(0); 
      setCycleTimer(0);
      setPhase('Inhale');
      startTimeRef.current = null;
    }

    return () => clearInterval(interval);
  }, [isActive]);

  const toggleSession = () => {
    setIsActive(!isActive);
  };

  // Dynamic CSS classes based on phase
  const getScaleClass = () => {
    if (!isActive) return 'scale-100 opacity-30 grayscale';
    switch (phase) {
      case 'Inhale': return 'scale-125 opacity-100'; // Expanding
      case 'Hold': return 'scale-125 opacity-90';   // Holding expansion
      case 'Exhale': return 'scale-75 opacity-60';  // Contracting
      default: return 'scale-100';
    }
  };

  const getColorClass = () => {
    if (!isActive) return 'from-slate-700 to-slate-900';
    switch (phase) {
      case 'Inhale': return 'from-cyan-400 to-blue-500';
      case 'Hold': return 'from-purple-400 to-indigo-500 shadow-[0_0_60px_rgba(168,85,247,0.6)]';
      case 'Exhale': return 'from-emerald-400 to-teal-600';
      default: return 'from-slate-700 to-slate-900';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] relative overflow-hidden animate-fade-in w-full">
      
      {/* 3D Container */}
      <div className="relative w-96 h-96 flex items-center justify-center perspective-1000">
        
        {/* Orbiting Rings (Always moving slightly) */}
        <div className={`absolute inset-0 rounded-full border border-cyan-500/20 animate-[spin_12s_linear_infinite] transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-20'}`}></div>
        <div className={`absolute inset-8 rounded-full border border-purple-500/20 animate-[spin_18s_linear_infinite_reverse] transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-20'}`}></div>
        <div className={`absolute inset-16 rounded-full border-t border-b border-emerald-500/20 animate-[spin_8s_linear_infinite] transition-opacity duration-500 ${isActive ? 'opacity-80' : 'opacity-10'}`}></div>
        
        {/* Layer 1: Outer Aura (Expansion Field) */}
        <div 
            className={`absolute inset-4 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 blur-2xl transition-all duration-[4000ms] ease-in-out
            ${isActive && phase === 'Inhale' ? 'scale-150 opacity-50' : ''}
            ${isActive && phase === 'Hold' ? 'scale-150 opacity-40' : ''}
            ${isActive && phase === 'Exhale' ? 'scale-50 opacity-10' : ''}
            ${!isActive ? 'scale-90 opacity-0' : ''}
            `}
        ></div>

         {/* Layer 2: Core 3D Sphere */}
         <div 
            className={`relative w-64 h-64 rounded-full bg-gradient-to-br ${getColorClass()} blur-sm transition-all duration-[4000ms] ease-in-out shadow-[0_0_40px_rgba(0,0,0,0.5)] z-10 flex items-center justify-center
            ${getScaleClass()}
            `}
        >
             {/* Inner Shine/Reflection for 3D effect */}
             <div className="absolute top-4 left-6 w-16 h-10 bg-white/20 rounded-full blur-lg rotate-[-45deg]"></div>
        </div>

        {/* Layer 3: Wireframe/Focus Ring */}
        <div 
            className={`absolute w-56 h-56 rounded-full border border-white/30 transition-all duration-[4000ms] ease-in-out flex items-center justify-center z-20
            ${isActive && phase === 'Inhale' ? 'scale-125 border-white/50' : ''}
            ${isActive && phase === 'Hold' ? 'scale-125 border-white/50' : ''}
            ${isActive && phase === 'Exhale' ? 'scale-75 border-white/10' : ''}
            ${!isActive ? 'scale-95 border-white/10' : ''}
            `}
        >
             {/* Crosshairs */}
             <div className={`w-full h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent absolute top-1/2 -translate-y-1/2 transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}></div>
             <div className={`h-full w-[1px] bg-gradient-to-b from-transparent via-white/30 to-transparent absolute left-1/2 -translate-x-1/2 transition-all duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`}></div>
        </div>

        {/* Text Center */}
        <div className="absolute z-30 text-center flex flex-col items-center drop-shadow-lg pointer-events-none">
          <div className={`text-4xl font-light tracking-[0.2em] transition-all duration-500 ${isActive ? 'text-white' : 'text-slate-500'}`}>
             {isActive ? phase.toUpperCase() : "BREATHE"}
          </div>
          {isActive && (
            <div className="text-sm text-white/80 mt-2 font-mono tracking-widest bg-black/20 px-3 py-1 rounded-full backdrop-blur-sm">
                {Math.floor(sessionDuration / 60)}:{(sessionDuration % 60).toString().padStart(2, '0')}
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-12 flex flex-col items-center gap-6 z-10 animate-slide-up">
        <button
            onClick={toggleSession}
            className={`
                group flex items-center gap-4 px-10 py-5 rounded-full backdrop-blur-md transition-all duration-300 shadow-[0_0_30px_rgba(0,0,0,0.3)]
                ${isActive 
                    ? 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10' 
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:scale-105 hover:shadow-cyan-500/40 border border-transparent'}
            `}
        >
            {isActive ? <Pause size={24} /> : <Play size={24} fill="currentColor" />}
            <span className="uppercase tracking-widest text-sm font-bold">
            {isActive ? 'Pause Session' : 'Start Session'}
            </span>
        </button>

        <p className="text-slate-400 text-sm max-w-sm text-center leading-relaxed opacity-80">
            Sync your breath with the expanding sphere.<br/>
            <span className="text-cyan-400">Inhale (4s)</span> • <span className="text-purple-400">Hold (7s)</span> • <span className="text-emerald-400">Exhale (8s)</span>
        </p>
      </div>
    </div>
  );
};

export default Breathing;
