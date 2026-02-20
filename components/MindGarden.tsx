
import React, { useEffect, useState } from 'react';
import { UserProgress } from '../types';
import { Droplet, Sun, Sprout, TreeDeciduous, Flower } from 'lucide-react';
import { getUserProgress } from '../services/db';
import { useAuth } from '../contexts/AuthContext';

const MindGarden: React.FC = () => {
    const { user } = useAuth();
    const [progress, setProgress] = useState<UserProgress | null>(null);
    const [waterLevel, setWaterLevel] = useState(0);
    const [isWatering, setIsWatering] = useState(false);

    useEffect(() => {
        if (user) {
            getUserProgress(user.uid).then(setProgress);
        }
    }, [user]);

    const calculateLevel = () => {
        if (!progress) return 1;
        const xp = (progress.totalMoodLogs * 10) + (progress.totalBreathingMinutes * 5);
        if (xp < 50) return 1; // Seed
        if (xp < 150) return 2; // Sprout
        if (xp < 300) return 3; // Flower
        return 4; // Tree
    };

    const handleWater = () => {
        setIsWatering(true);
        setWaterLevel(prev => Math.min(prev + 20, 100));
        setTimeout(() => setIsWatering(false), 2000);
    };

    const level = calculateLevel();

    const renderPlant = () => {
        switch(level) {
            case 1:
                return (
                    <div className="relative animate-float">
                        <div className="w-8 h-8 bg-amber-700 rounded-full mx-auto translate-y-4"></div>
                        <Sprout size={64} className="text-green-400 mx-auto" />
                    </div>
                );
            case 2:
                return (
                     <div className="relative animate-float-delayed">
                        <div className="w-16 h-2 bg-amber-700/50 rounded-full mx-auto translate-y-8 blur-sm"></div>
                        <Sprout size={120} className="text-emerald-400 mx-auto" />
                    </div>
                );
            case 3:
                return (
                    <div className="relative animate-float">
                        <div className="w-24 h-4 bg-amber-700/50 rounded-full mx-auto translate-y-12 blur-sm"></div>
                        <div className="relative">
                            <Flower size={160} className="text-pink-400 mx-auto relative z-10" />
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-pink-500/20 blur-2xl rounded-full"></div>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="relative animate-float-delayed">
                         <div className="w-32 h-6 bg-amber-700/50 rounded-full mx-auto translate-y-16 blur-md"></div>
                         <div className="relative">
                            <TreeDeciduous size={240} className="text-green-300 mx-auto relative z-10 drop-shadow-[0_0_30px_rgba(74,222,128,0.4)]" />
                            <div className="absolute top-10 left-1/4 w-2 h-2 bg-yellow-200 rounded-full animate-pulse"></div>
                            <div className="absolute top-20 right-1/3 w-2 h-2 bg-yellow-200 rounded-full animate-pulse delay-700"></div>
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-green-500/10 blur-3xl rounded-full"></div>
                        </div>
                    </div>
                );
            default: return <Sprout size={64} />;
        }
    };

    const getPlantName = () => {
        switch(level) {
            case 1: return "Dormant Seed";
            case 2: return "Hopeful Sprout";
            case 3: return "Blooming Mind";
            case 4: return "Tree of Wisdom";
            default: return "Plant";
        }
    }

    return (
        <div className="w-full max-w-4xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
             <div className="text-center mb-10">
                <h2 className="text-3xl font-light text-white mb-2">Mind Garden</h2>
                <p className="text-slate-400">Your mental wellness helps this digital ecosystem thrive.</p>
            </div>

            <div className="relative h-[500px] glass-panel rounded-[50px] border border-white/10 overflow-hidden flex flex-col items-center justify-center group">
                {/* Environment Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/50 to-emerald-900/50 -z-10"></div>
                <div className="absolute top-10 right-10">
                    <Sun size={64} className="text-yellow-400 animate-spin-slow opacity-80" />
                    <div className="absolute inset-0 bg-yellow-400/20 blur-xl rounded-full"></div>
                </div>

                {/* Rain/Water Animation */}
                {isWatering && (
                    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20">
                        <div className="flex gap-4">
                            <div className="w-1 h-8 bg-blue-400 rounded-full animate-[slideUp_1s_infinite_reverse]"></div>
                            <div className="w-1 h-12 bg-blue-400 rounded-full animate-[slideUp_1.2s_infinite_reverse] delay-100"></div>
                            <div className="w-1 h-6 bg-blue-400 rounded-full animate-[slideUp_0.8s_infinite_reverse] delay-200"></div>
                        </div>
                    </div>
                )}

                {/* The Plant */}
                <div className="z-10 transition-transform duration-1000 transform group-hover:scale-105">
                    {renderPlant()}
                </div>

                {/* HUD */}
                <div className="absolute bottom-0 w-full p-8 bg-black/30 backdrop-blur-md border-t border-white/5 flex items-center justify-between">
                    <div>
                        <h3 className="text-2xl font-bold text-white mb-1">{getPlantName()}</h3>
                        <div className="text-xs text-emerald-300 uppercase tracking-widest font-bold">Level {level}</div>
                    </div>

                    <div className="flex gap-4 items-center">
                        <div className="flex flex-col items-end">
                            <div className="text-xs text-blue-300 mb-1">Hydration</div>
                            <div className="w-32 h-2 bg-blue-900/50 rounded-full overflow-hidden border border-blue-500/30">
                                <div 
                                    className="h-full bg-blue-500 transition-all duration-500"
                                    style={{ width: `${waterLevel}%` }}
                                ></div>
                            </div>
                        </div>

                        <button 
                            onClick={handleWater}
                            disabled={waterLevel >= 100}
                            className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Droplet size={24} fill="currentColor" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <div className="text-slate-400 text-sm mb-2">Growth Factor</div>
                    <div className="text-white font-medium">Consistency</div>
                    <p className="text-xs text-slate-500 mt-2">Log daily to evolve your plant.</p>
                </div>
                <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <div className="text-slate-400 text-sm mb-2">Total XP</div>
                    <div className="text-white font-medium">{((progress?.totalMoodLogs || 0) * 10) + ((progress?.totalBreathingMinutes || 0) * 5)} Points</div>
                    <p className="text-xs text-slate-500 mt-2">Earned through self-care.</p>
                </div>
                 <div className="glass-panel p-6 rounded-2xl border border-white/5">
                    <div className="text-slate-400 text-sm mb-2">Status</div>
                    <div className="text-emerald-400 font-medium">Thriving</div>
                    <p className="text-xs text-slate-500 mt-2">Environment is optimal.</p>
                </div>
            </div>
        </div>
    );
};

export default MindGarden;
