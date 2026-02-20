
import React, { useState } from 'react';
import { CloudLightning, X, Sparkles, Plus } from 'lucide-react';
import { ThoughtBubble } from '../types';

const ThoughtBuster: React.FC = () => {
    const [thoughtInput, setThoughtInput] = useState('');
    const [bubbles, setBubbles] = useState<ThoughtBubble[]>([]);
    const [activeReframeId, setActiveReframeId] = useState<string | null>(null);
    const [reframeInput, setReframeInput] = useState('');

    const addBubble = () => {
        if (!thoughtInput.trim()) return;
        const newBubble: ThoughtBubble = {
            id: Date.now().toString(),
            negativeThought: thoughtInput,
            x: Math.random() * 60 + 20, // 20% to 80% screen width
            y: Math.random() * 40 + 20, // 20% to 60% screen height
            isPopped: false
        };
        setBubbles(prev => [...prev, newBubble]);
        setThoughtInput('');
    };

    const popBubble = (id: string) => {
        setBubbles(prev => prev.map(b => b.id === id ? { ...b, isPopped: true } : b));
        setTimeout(() => {
            setActiveReframeId(id);
        }, 600); // Wait for pop animation
    };

    const handleReframe = () => {
        if (!activeReframeId) return;
        setBubbles(prev => prev.map(b => b.id === activeReframeId ? { ...b, positiveReframe: reframeInput } : b));
        setActiveReframeId(null);
        setReframeInput('');
    };

    return (
        <div className="w-full max-w-5xl mx-auto pt-24 pb-32 px-4 animate-fade-in relative min-h-[80vh]">
            <h2 className="text-3xl font-light text-white mb-4 text-center">Thought Buster</h2>
            <p className="text-center text-slate-400 mb-12 max-w-xl mx-auto">
                Identify negative thoughts, visualize them as floating clouds, and physically burst them to reclaim your mental space.
            </p>

            {/* Input Area */}
            <div className="glass-panel p-2 rounded-full border border-white/20 max-w-xl mx-auto flex items-center mb-12 relative z-20 shadow-xl">
                <input 
                    type="text"
                    value={thoughtInput}
                    onChange={(e) => setThoughtInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addBubble()}
                    placeholder="I am worried about..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-white px-6 py-3 placeholder-slate-500"
                />
                <button 
                    onClick={addBubble}
                    disabled={!thoughtInput.trim()}
                    className="p-3 bg-red-500 hover:bg-red-400 rounded-full text-white transition-colors disabled:opacity-50"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Bubbles Container */}
            <div className="relative h-[500px] w-full border-2 border-dashed border-white/5 rounded-[40px] overflow-hidden bg-gradient-to-b from-slate-900/50 to-indigo-950/30">
                {bubbles.filter(b => !b.positiveReframe).map(bubble => (
                    <div
                        key={bubble.id}
                        onClick={() => !bubble.isPopped && popBubble(bubble.id)}
                        className={`
                            absolute cursor-pointer transition-all duration-500 ease-out flex items-center justify-center p-6 text-center
                            ${bubble.isPopped ? 'scale-150 opacity-0 pointer-events-none' : 'scale-100 opacity-100 animate-float'}
                        `}
                        style={{
                            left: `${bubble.x}%`,
                            top: `${bubble.y}%`,
                            transform: `translate(-50%, -50%)`,
                        }}
                    >
                         {/* Cloud Shape Visual */}
                         <div className={`
                            absolute inset-0 bg-slate-200/10 backdrop-blur-md rounded-[50%] shadow-[0_0_30px_rgba(255,255,255,0.1)] border border-white/20
                            ${bubble.isPopped ? 'bg-red-500/20' : ''}
                         `}></div>
                         
                         <div className="relative z-10 text-white font-medium max-w-[200px] text-sm pointer-events-none">
                             {bubble.negativeThought}
                         </div>
                         
                         {!bubble.isPopped && (
                            <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 hover:opacity-100 transition-opacity">
                                <X size={12} />
                            </div>
                         )}
                    </div>
                ))}

                {/* Reframed Thoughts (Stars) */}
                {bubbles.filter(b => b.positiveReframe).map(bubble => (
                    <div
                        key={bubble.id}
                        className="absolute flex flex-col items-center animate-pulse-slow"
                        style={{
                            left: `${bubble.x}%`,
                            top: `${bubble.y}%`,
                            transform: `translate(-50%, -50%)`,
                        }}
                    >
                        <Sparkles size={32} className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />
                        <div className="mt-2 text-xs text-yellow-200 bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm whitespace-nowrap">
                            {bubble.positiveReframe}
                        </div>
                    </div>
                ))}
            </div>

            {/* Reframe Modal */}
            {activeReframeId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="glass-panel p-8 rounded-3xl w-full max-w-lg border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)] animate-pop-in">
                        <h3 className="text-2xl text-white font-light mb-4">Reframe the thought</h3>
                        <div className="bg-white/5 p-4 rounded-xl mb-6 text-slate-400 italic text-sm">
                            "{bubbles.find(b => b.id === activeReframeId)?.negativeThought}"
                        </div>
                        <p className="text-white/80 mb-4">What is a more balanced or positive way to see this?</p>
                        <input 
                            type="text"
                            value={reframeInput}
                            onChange={(e) => setReframeInput(e.target.value)}
                            placeholder="I can handle this..."
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white mb-6 focus:ring-1 focus:ring-cyan-500 outline-none"
                            autoFocus
                        />
                        <button 
                            onClick={handleReframe}
                            disabled={!reframeInput.trim()}
                            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white font-bold hover:shadow-lg hover:shadow-cyan-500/30 transition-all disabled:opacity-50"
                        >
                            Transform Thought
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThoughtBuster;
