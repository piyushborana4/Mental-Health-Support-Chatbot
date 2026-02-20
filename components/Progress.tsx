import React, { useEffect, useState } from 'react';
import { Badge, UserProgress } from '../types';
import { Trophy, Flame, Wind, Activity, Lock, Star, Zap } from 'lucide-react';

interface ProgressProps {
  progress: UserProgress;
  badges: Badge[];
}

const Progress: React.FC<ProgressProps> = ({ progress, badges }) => {
  
  const getIcon = (iconName: string, size: number = 24) => {
    switch (iconName) {
      case 'smile': return <Activity size={size} />;
      case 'wind': return <Wind size={size} />;
      case 'flame': return <Flame size={size} />;
      case 'star': return <Star size={size} />;
      case 'trophy': return <Trophy size={size} />;
      case 'zap': return <Zap size={size} />;
      default: return <Star size={size} />;
    }
  };

  const calculateLevel = () => {
    const totalXP = (progress.totalMoodLogs * 10) + (progress.totalBreathingMinutes * 5);
    return Math.floor(Math.sqrt(totalXP) / 2) + 1;
  };

  const level = calculateLevel();
  const nextLevelXP = Math.pow((level) * 2, 2); 
  const currentXP = (progress.totalMoodLogs * 10) + (progress.totalBreathingMinutes * 5);
  // Ensure percentage doesn't exceed 100 for calculation
  const progressPercent = Math.min(100, (currentXP / nextLevelXP) * 100);

  // Animation state for circular progress
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    // Small delay to ensure transition occurs after render for visual effect
    const timer = setTimeout(() => {
      setDisplayPercent(progressPercent);
    }, 150);
    return () => clearTimeout(timer);
  }, [progressPercent]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 pb-20">
      
      {/* Header & Level */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden animate-slide-up opacity-0" style={{ animationDelay: '0ms' }}>
         <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
         
         <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
                <h2 className="text-3xl font-light text-white mb-2">Your Journey</h2>
                <p className="text-slate-400">Consistency creates clarity. Keep moving forward.</p>
            </div>
            
            <div className="flex items-center gap-6">
                <div className="text-right">
                    <div className="text-sm text-cyan-300 font-medium uppercase tracking-wider animate-pulse">Level {level}</div>
                    <div className="text-xs text-slate-500">{currentXP} XP / {nextLevelXP} XP</div>
                </div>
                <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90 transform">
                        <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
                        <circle 
                            cx="32" cy="32" r="28" 
                            stroke="#06b6d4" strokeWidth="4" fill="none" 
                            strokeDasharray="175" 
                            strokeDashoffset={175 - (175 * displayPercent) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-[1500ms] ease-out"
                        />
                    </svg>
                    <div className="relative z-10 transition-transform duration-500 hover:rotate-12">
                      <Star size={24} className="text-yellow-400 fill-yellow-400/20 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
                    </div>
                </div>
            </div>
         </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
            icon={<Flame size={24} className="text-orange-400" />}
            label="Current Streak"
            value={`${progress.currentStreak} Days`}
            subtext="Consecutive days active"
            color="orange"
            className="animate-slide-up opacity-0"
            style={{ animationDelay: '100ms' }}
        />
        <StatCard 
            icon={<Activity size={24} className="text-purple-400" />}
            label="Moods Logged"
            value={progress.totalMoodLogs.toString()}
            subtext="Moments of self-reflection"
            color="purple"
            className="animate-slide-up opacity-0"
            style={{ animationDelay: '200ms' }}
        />
        <StatCard 
            icon={<Wind size={24} className="text-teal-400" />}
            label="Mindful Minutes"
            value={Math.round(progress.totalBreathingMinutes).toString()}
            subtext="Time spent breathing"
            color="teal"
            className="animate-slide-up opacity-0"
            style={{ animationDelay: '300ms' }}
        />
      </div>

      {/* Badges Section */}
      <div className="space-y-6">
        <h3 className="text-xl font-medium text-white pl-2 border-l-4 border-cyan-500 animate-slide-up opacity-0" style={{ animationDelay: '350ms' }}>Achievements</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {badges.map((badge, index) => (
                <div 
                    key={badge.id}
                    className={`
                        relative p-6 rounded-2xl border transition-all duration-500 overflow-hidden group animate-pop-in opacity-0
                        ${badge.unlocked 
                            ? 'bg-gradient-to-br from-white/10 to-white/5 border-white/20 shadow-lg hover:shadow-[0_0_25px_rgba(6,182,212,0.25)] hover:border-cyan-500/30' 
                            : 'bg-white/5 border-white/5 opacity-60 grayscale hover:opacity-80'}
                    `}
                    style={{ animationDelay: `${400 + (index * 80)}ms` }}
                >
                    {/* Unlocked Glow Effect */}
                    {badge.unlocked && (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <div className="absolute -right-8 -top-8 w-24 h-24 bg-cyan-400/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        </>
                    )}

                    <div className="flex items-start gap-4 relative z-10">
                        <div className={`
                            p-3 rounded-xl flex-shrink-0 transition-all duration-300 group-hover:scale-110
                            ${badge.unlocked ? 'bg-white/10 text-cyan-300 animate-pulse-glow' : 'bg-white/5 text-slate-500'}
                        `}>
                            {badge.unlocked ? getIcon(badge.icon) : <Lock size={24} />}
                        </div>
                        <div className="flex-1">
                            <h4 className={`font-medium mb-1 transition-colors ${badge.unlocked ? 'text-white group-hover:text-cyan-200' : 'text-slate-400'}`}>
                                {badge.name}
                            </h4>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                {badge.description}
                            </p>
                            {badge.unlocked && (
                                <div className="mt-3 flex items-center gap-2">
                                  <span className="inline-block text-[10px] font-bold tracking-widest uppercase text-green-400 bg-green-400/10 px-2 py-1 rounded-md shadow-[0_0_10px_rgba(74,222,128,0.2)]">
                                      Unlocked
                                  </span>
                                  <div className="h-px flex-1 bg-gradient-to-r from-green-500/50 to-transparent"></div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

// Helper Sub-component for Stats
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
  color: 'orange' | 'purple' | 'teal';
  className?: string;
  style?: React.CSSProperties;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, subtext, color, className = '', style = {} }) => {
    const colorClasses: Record<string, string> = {
        orange: 'bg-orange-500/10 border-orange-500/20 group-hover:border-orange-500/40 hover:shadow-[0_0_20px_rgba(249,115,22,0.2)]',
        purple: 'bg-purple-500/10 border-purple-500/20 group-hover:border-purple-500/40 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]',
        teal: 'bg-teal-500/10 border-teal-500/20 group-hover:border-teal-500/40 hover:shadow-[0_0_20px_rgba(20,184,166,0.2)]',
    };

    return (
        <div className={`glass-panel p-6 rounded-3xl border transition-all duration-300 group hover:-translate-y-1 ${colorClasses[color]} ${className}`} style={style}>
            <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-white/5 rounded-lg transition-transform group-hover:rotate-6">{icon}</div>
                <div className={`w-2 h-2 rounded-full ${color === 'orange' ? 'bg-orange-400' : color === 'purple' ? 'bg-purple-400' : 'bg-teal-400'} animate-pulse`}></div>
            </div>
            <div className="text-2xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">{value}</div>
            <div className="text-sm font-medium text-slate-300 mb-1">{label}</div>
            <div className="text-xs text-slate-500">{subtext}</div>
        </div>
    );
};

export default Progress;