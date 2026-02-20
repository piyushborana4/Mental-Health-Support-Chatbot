
import React, { useState, useEffect } from 'react';
import { RitualTask } from '../types';
import { getRituals, toggleRitualComplete } from '../services/db';
import { useAuth } from '../contexts/AuthContext';
import { Sun, Moon, Check, Droplet, Activity, Smartphone, List, Calendar } from 'lucide-react';

const DailyRitual: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'morning' | 'evening'>('morning');
    const [tasks, setTasks] = useState<RitualTask[]>([]);
    
    useEffect(() => {
        if (user) {
            getRituals(user.uid).then(setTasks);
        }
    }, [user, activeTab]);

    const handleToggle = async (taskId: string) => {
        if (!user) return;
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        const newStatus = !task.completed;
        
        // Optimistic UI update
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: newStatus } : t));
        
        await toggleRitualComplete(user.uid, taskId, newStatus);
    };

    const currentTasks = tasks.filter(t => t.time === activeTab);
    const progress = Math.round((currentTasks.filter(t => t.completed).length / (currentTasks.length || 1)) * 100);

    const getIcon = (name: string) => {
        switch(name) {
            case 'droplet': return <Droplet size={20} />;
            case 'sun': return <Sun size={20} />;
            case 'activity': return <Activity size={20} />;
            case 'smartphone-off': return <Smartphone size={20} />;
            case 'list': return <List size={20} />;
            case 'calendar': return <Calendar size={20} />;
            default: return <Sun size={20} />;
        }
    }

    return (
        <div className="w-full max-w-3xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
             <div className="text-center mb-10">
                <h2 className="text-3xl font-light text-white mb-2">Daily Rituals</h2>
                <p className="text-slate-400">Structure creates freedom. Build your daily flow.</p>
            </div>

            {/* Tab Switcher */}
            <div className="flex justify-center mb-12">
                <div className="bg-white/5 p-1 rounded-full flex gap-1 border border-white/10">
                    <button
                        onClick={() => setActiveTab('morning')}
                        className={`px-8 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
                            activeTab === 'morning' 
                            ? 'bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-lg' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Sun size={18} /> Morning
                    </button>
                    <button
                        onClick={() => setActiveTab('evening')}
                        className={`px-8 py-3 rounded-full flex items-center gap-2 transition-all duration-300 ${
                            activeTab === 'evening' 
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg' 
                            : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <Moon size={18} /> Evening
                    </button>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
                    <span>{activeTab} Progress</span>
                    <span>{progress}%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-500 ${activeTab === 'morning' ? 'bg-orange-400' : 'bg-indigo-400'}`}
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>
            </div>

            {/* Task List */}
            <div className="grid gap-4">
                {currentTasks.map((task) => (
                    <button
                        key={task.id}
                        onClick={() => handleToggle(task.id)}
                        className={`
                            w-full p-6 rounded-2xl flex items-center justify-between transition-all duration-300 group text-left
                            ${task.completed 
                                ? 'bg-white/5 border border-white/5 opacity-60' 
                                : 'glass-panel border border-white/10 hover:border-white/20 hover:-translate-y-1'
                            }
                        `}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${
                                task.completed 
                                    ? 'bg-green-500/20 text-green-400' 
                                    : activeTab === 'morning' ? 'bg-orange-500/10 text-orange-400' : 'bg-indigo-500/10 text-indigo-400'
                            }`}>
                                {getIcon(task.icon)}
                            </div>
                            <div>
                                <h3 className={`font-medium text-lg ${task.completed ? 'text-slate-400 line-through' : 'text-white'}`}>
                                    {task.title}
                                </h3>
                            </div>
                        </div>

                        <div className={`
                            w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300
                            ${task.completed 
                                ? 'bg-green-500 border-green-500 scale-110' 
                                : 'border-slate-600 group-hover:border-white/50'
                            }
                        `}>
                            {task.completed && <Check size={16} className="text-white" />}
                        </div>
                    </button>
                ))}
            </div>
            
            {progress === 100 && (
                <div className="mt-8 text-center animate-pop-in">
                    <span className="inline-block px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full text-green-400 font-bold text-sm tracking-widest uppercase">
                        {activeTab} Routine Complete
                    </span>
                </div>
            )}
        </div>
    );
};

export default DailyRitual;
