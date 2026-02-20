import React from 'react';
import { MoodType } from '../types';

interface BackgroundProps {
  mood: MoodType | null;
}

const Background: React.FC<BackgroundProps> = ({ mood }) => {
  // Dynamic gradient based on mood
  const getGradient = () => {
    switch (mood) {
      case MoodType.HAPPY:
        return 'from-yellow-900/40 via-orange-900/40 to-pink-900/40';
      case MoodType.SAD:
        return 'from-blue-900/40 via-slate-900/40 to-gray-900/40';
      case MoodType.STRESSED:
        return 'from-red-900/30 via-purple-900/40 to-slate-900/40';
      case MoodType.CALM:
        return 'from-teal-900/30 via-emerald-900/30 to-slate-900/40';
      case MoodType.ANXIOUS:
        return 'from-indigo-900/40 via-violet-900/40 to-slate-900/40';
      default:
        return 'from-indigo-950 via-purple-950 to-slate-950'; // Default deep space
    }
  };

  return (
    <div className={`fixed inset-0 -z-10 w-full h-full transition-colors duration-[2000ms] ease-in-out bg-gradient-to-br ${getGradient()}`}>
      {/* Deep noise overlay */}
      <div className="absolute inset-0 opacity-20 mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      {/* Floating Orbs - Simulated 3D Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-[100px] animate-float mix-blend-screen"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] animate-float-delayed mix-blend-screen"></div>
      
      {/* Central Breathing Element (subtle) */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse-slow"></div>
    </div>
  );
};

export default Background;