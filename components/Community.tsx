import React, { useState } from 'react';
import { CommunityPost } from '../types';
import { Heart, MessageCircle } from 'lucide-react';

interface CommunityProps {
    posts: CommunityPost[];
    onAddPost: (content: string, category: 'Gratitude' | 'Support' | 'Vent') => void;
}

const Community: React.FC<CommunityProps> = ({ posts, onAddPost }) => {
    const [newPost, setNewPost] = useState('');
    const [category, setCategory] = useState<'Gratitude' | 'Support' | 'Vent'>('Gratitude');

    const handleSubmit = () => {
        if (!newPost.trim()) return;
        onAddPost(newPost, category);
        setNewPost('');
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8 animate-fade-in">
             <div className="text-center">
                <h2 className="text-3xl font-light text-white mb-2">Community Safe Space</h2>
                <p className="text-slate-400">Anonymous support. Share gratitude, vent freely, or find comfort.</p>
            </div>

            {/* Post Creator */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10">
                <textarea
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                    placeholder={`Share your ${category.toLowerCase()}... (Anonymous)`}
                    className="w-full h-24 bg-transparent text-white placeholder-slate-500 resize-none focus:outline-none"
                />
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-4">
                    <div className="flex gap-2">
                        {(['Gratitude', 'Support', 'Vent'] as const).map(cat => (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                    category === cat 
                                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200' 
                                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={handleSubmit}
                        disabled={!newPost.trim()}
                        className="w-full sm:w-auto px-6 py-2 bg-white text-slate-900 rounded-full font-semibold hover:bg-cyan-50 transition-colors disabled:opacity-50"
                    >
                        Post Anonymously
                    </button>
                </div>
            </div>

            {/* Feed */}
            <div className="space-y-4">
                {posts.length === 0 && (
                    <div className="text-center text-slate-500 py-10">No posts yet. Be the first to share.</div>
                )}
                {posts.map(post => (
                    <div key={post.id} className="glass-panel p-6 rounded-2xl border border-white/5 animate-slide-up">
                        <div className="flex justify-between items-start mb-3">
                             <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                    post.category === 'Gratitude' ? 'bg-yellow-400' :
                                    post.category === 'Support' ? 'bg-blue-400' : 'bg-red-400'
                                }`}></div>
                                <span className="text-xs text-slate-400 font-medium">{post.author}</span>
                             </div>
                             <span className="text-xs text-slate-600">
                                {new Date(post.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             </span>
                        </div>
                        <p className="text-slate-200 mb-4 font-light leading-relaxed">{post.content}</p>
                        <div className="flex gap-4 border-t border-white/5 pt-3">
                            <button className="flex items-center gap-1.5 text-slate-400 hover:text-pink-400 transition-colors text-xs">
                                <Heart size={14} /> {post.likes}
                            </button>
                             <button className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs">
                                <MessageCircle size={14} /> Reply
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Community;