
import React from 'react';
import { MoodType, MoodLog } from '../types';
import { Smile, Meh, Frown, Sun, CloudRain } from 'lucide-react';

interface MoodTrackerProps {
  onLogMood: (mood: MoodType) => void;
  history: MoodLog[];
}

// Simple Wind Icon component
const WindIcon = ({ size }: { size: number }) => (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
        <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
    </svg>
);

const MoodTracker: React.FC<MoodTrackerProps> = ({ onLogMood, history }) => {
  const moods = [
    { type: MoodType.HAPPY, icon: <Smile size={32} />, color: 'bg-yellow-500/20 hover:bg-yellow-500/40 border-yellow-500/50', glow: 'shadow-yellow-500/20' },
    { type: MoodType.CALM, icon: <Sun size={32} />, color: 'bg-teal-500/20 hover:bg-teal-500/40 border-teal-500/50', glow: 'shadow-teal-500/20' },
    { type: MoodType.STRESSED, icon: <WindIcon size={32} />, color: 'bg-red-500/20 hover:bg-red-500/40 border-red-500/50', glow: 'shadow-red-500/20' },
    { type: MoodType.SAD, icon: <CloudRain size={32} />, color: 'bg-blue-500/20 hover:bg-blue-500/40 border-blue-500/50', glow: 'shadow-blue-500/20' },
    { type: MoodType.ANXIOUS, icon: <Meh size={32} />, color: 'bg-purple-500/20 hover:bg-purple-500/40 border-purple-500/50', glow: 'shadow-purple-500/20' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-6 animate-fade-in">
      <h2 className="text-4xl font-light text-center mb-12 text-white/90">How is your spirit?</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {moods.map((m, index) => (
          <button
            key={m.type}
            onClick={() => onLogMood(m.type)}
            className={`
              group relative flex flex-col items-center justify-center p-8 rounded-2xl 
              glass-panel border-t border-white/20 transition-all duration-500
              ${m.color}
              hover:-translate-y-2 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.5)]
              ${m.glow}
            `}
            style={{
                animationDelay: `${index * 100}ms`
            }}
          >
            <div className="mb-4 transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300 text-white/90">
              {m.icon}
            </div>
            <span className="text-sm font-medium tracking-widest uppercase text-white/80">{m.type}</span>
            
            {/* Reflection shine */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
          </button>
        ))}
      </div>

      <div className="mt-12 glass-panel p-6 rounded-3xl">
        <h3 className="text-lg font-medium mb-4 text-white/80">Recent Pulses</h3>
        {history.length === 0 ? (
            <div className="text-slate-500 text-center py-8 italic">No entries yet. Start by selecting a mood above.</div>
        ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
                {history.slice().reverse().map((log) => (
                    <div key={log.id} className="flex-shrink-0 min-w-[120px] bg-white/5 rounded-xl p-4 border border-white/5 flex flex-col items-center">
                        <span className="text-xs text-slate-400 mb-2">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'})}</span>
                        <span className="font-medium text-cyan-200">{log.mood}</span>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default MoodTracker;
