import React, { useRef, useState, useEffect } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { MoodType } from '../types';

interface Hero3DProps {
  onStart: () => void;
  currentMood: MoodType | null;
}

const Hero3D: React.FC<Hero3DProps> = ({ onStart, currentMood }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (-15deg to 15deg)
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateY = ((x - centerX) / centerX) * 10;
    const rotateX = ((centerY - y) / centerY) * 10;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 perspective-1000 relative">
      
      {/* Text Content */}
      <div className="text-center mb-12 relative z-10 animate-float">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel mb-6 border border-white/10">
          <Sparkles size={14} className="text-cyan-400" />
          <span className="text-xs font-medium tracking-wider uppercase text-cyan-200">AI-Powered Wellness</span>
        </div>
        <h1 className="text-6xl md:text-8xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/50 mb-6 drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
          MindWell
        </h1>
        <p className="text-lg md:text-xl text-slate-300 max-w-lg mx-auto leading-relaxed">
          A futuristic journey into your inner calm. Track your mood, breathe deeply, and chat with your intelligent companion.
        </p>
      </div>

      {/* 3D Card Container */}
      <div 
        className="relative w-full max-w-md h-80 preserve-3d transition-transform duration-200 ease-out"
        style={{
            transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* The Card */}
        <div ref={cardRef} className="absolute inset-0 glass-panel rounded-3xl p-8 flex flex-col justify-between overflow-hidden group border border-white/10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)]">
            {/* Glossy reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
            
            <div className="relative z-10">
                <h3 className="text-2xl font-semibold text-white mb-2">How do you feel today?</h3>
                <p className="text-sm text-slate-400">Your emotional state shapes your digital environment.</p>
            </div>

            <div className="relative z-10">
               {currentMood ? (
                   <div className="bg-white/10 rounded-xl p-4 backdrop-blur-md border border-white/10">
                       <span className="text-xs text-slate-400 uppercase tracking-wider">Current Mood</span>
                       <div className="text-3xl font-light text-cyan-300 mt-1">{currentMood}</div>
                   </div>
               ) : (
                <button 
                  onClick={onStart}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all duration-300 shadow-lg shadow-cyan-900/50 hover:shadow-cyan-500/30 hover:scale-[1.02]"
                >
                  Start Journey <ArrowRight size={18} />
                </button>
               )}
            </div>

            {/* Decorative Elements inside card */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 blur-[40px] rounded-full"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/20 blur-[40px] rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default Hero3D;