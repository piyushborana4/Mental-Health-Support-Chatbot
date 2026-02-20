import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { Mic, PenTool, Sparkles, Save, ChevronRight } from 'lucide-react';
import { analyzeJournalEntry } from '../services/geminiService';

interface JournalProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
}

const Journal: React.FC<JournalProps> = ({ entries, onAddEntry }) => {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSave = async () => {
    if (!text.trim()) return;
    
    setIsAnalyzing(true);
    const insight = await analyzeJournalEntry(text);
    setIsAnalyzing(false);

    const newEntry: JournalEntry = {
        id: Date.now().toString(),
        text: text,
        timestamp: Date.now(),
        aiInsight: insight
    };

    onAddEntry(newEntry);
    setText('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
            <h2 className="text-3xl font-light text-white mb-2">Mind Journal</h2>
            <p className="text-slate-400">Pour your thoughts out. Let AI find the clarity.</p>
        </div>

        {/* Entry Input */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 relative">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What's on your mind today?"
                className="w-full h-40 bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none text-lg leading-relaxed"
            />
            
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                <button className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                    <Mic size={20} />
                </button>
                <button 
                    onClick={handleSave}
                    disabled={!text.trim() || isAnalyzing}
                    className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-6 py-2 rounded-full font-medium shadow-lg shadow-cyan-900/50 transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isAnalyzing ? (
                        <><Sparkles size={18} className="animate-spin" /> Analyzing...</>
                    ) : (
                        <><Save size={18} /> Save Entry</>
                    )}
                </button>
            </div>
        </div>

        {/* History */}
        <div className="space-y-4">
            <h3 className="text-xl font-medium text-white/80 ml-2">Recent Reflections</h3>
            {entries.length === 0 ? (
                <div className="text-center py-12 text-slate-500 italic">No entries yet. Start your journey above.</div>
            ) : (
                entries.slice().reverse().map(entry => (
                    <div key={entry.id} className="glass-panel p-6 rounded-2xl hover:bg-white/5 transition-colors group">
                        <div className="flex justify-between items-start mb-3">
                            <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">
                                {new Date(entry.timestamp).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                            </span>
                            <span className="text-xs text-slate-500">
                                {new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                        </div>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-wrap mb-4 font-light">
                            {entry.text}
                        </p>
                        {entry.aiInsight && (
                            <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-4 flex gap-3">
                                <Sparkles size={18} className="text-indigo-400 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-indigo-200">
                                    <span className="font-semibold block mb-1 text-indigo-300">AI Insight</span>
                                    {entry.aiInsight}
                                </div>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    </div>
  );
};

export default Journal;