
import React, { useState, useEffect } from 'react';
import { Moon, Star, Clock, BedDouble } from 'lucide-react';
import { SleepLog } from '../types';
import { addSleepLog, getSleepLogs } from '../services/db';
import { useAuth } from '../contexts/AuthContext';
import { BarChart, Bar, Tooltip, ResponsiveContainer } from 'recharts';

type QualityRating = 1 | 2 | 3 | 4 | 5;

const SleepTracker: React.FC = () => {
  const { user } = useAuth();
  const [hours, setHours] = useState(7);
  const [quality, setQuality] = useState<QualityRating>(3);
  const [history, setHistory] = useState<SleepLog[]>([]);

  useEffect(() => {
    if (user) {
      getSleepLogs(user.uid).then(logs => {
        setHistory(logs);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    const newLog: SleepLog = {
      id: Date.now().toString(),
      duration: hours,
      quality: quality,
      timestamp: Date.now()
    };
    
    // Optimistic Update
    setHistory(prev => [newLog, ...prev]);
    
    await addSleepLog(user.uid, hours, quality);
  };

  const chartData = history.slice(0, 7).reverse().map(log => ({
    day: new Date(log.timestamp).toLocaleDateString(undefined, { weekday: 'short' }),
    hours: log.duration,
    quality: log.quality
  }));

  return (
    <div className="w-full max-w-4xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
      <h2 className="text-3xl font-light text-white mb-8 text-center">Dream Journal</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        
        {/* Logger Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
          
          <h3 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
            <Moon size={20} className="text-indigo-400" /> Log Last Night
          </h3>

          <div className="space-y-8">
             {/* Duration Slider */}
             <div>
                <div className="flex justify-between text-sm text-slate-400 mb-2">
                   <span>Duration</span>
                   <span className="text-indigo-300 font-bold text-lg">{hours} hrs</span>
                </div>
                <input 
                  type="range" 
                  min="3" max="12" step="0.5" 
                  value={hours}
                  onChange={(e) => setHours(parseFloat(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-indigo-500"
                />
             </div>

             {/* Quality Stars */}
             <div>
                <div className="text-sm text-slate-400 mb-3">Quality</div>
                <div className="flex gap-2">
                   {[1, 2, 3, 4, 5].map((star) => (
                     <button
                       key={star}
                       onClick={() => setQuality(star as QualityRating)}
                       className={`p-2 rounded-xl transition-all ${quality >= star ? 'text-yellow-400 bg-yellow-400/10 scale-110' : 'text-slate-600 bg-white/5'}`}
                     >
                       <Star size={24} fill={quality >= star ? "currentColor" : "none"} />
                     </button>
                   ))}
                </div>
             </div>

             <button 
               onClick={handleSave}
               className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition-all active:scale-95"
             >
               Save Sleep Log
             </button>
          </div>
        </div>

        {/* Stats Card */}
        <div className="glass-panel p-8 rounded-3xl border border-white/10 flex flex-col justify-center relative overflow-hidden">
           <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 blur-[60px] rounded-full translate-y-1/2 -translate-x-1/2"></div>
           
           <h3 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
              <Clock size={20} className="text-purple-400" /> Recent Rest
           </h3>

           <div className="h-48 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={chartData}>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e1b4b', border: 'none', borderRadius: '12px' }}
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                      />
                      <Bar dataKey="hours" fill="#818cf8" radius={[4, 4, 4, 4]} />
                   </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 italic">No logs yet</div>
              )}
           </div>
        </div>
      </div>

      {/* History List */}
      <div className="glass-panel p-6 rounded-3xl">
         <h3 className="text-lg font-medium text-white mb-4 pl-2 border-l-4 border-indigo-500">History</h3>
         <div className="space-y-3">
            {history.map(log => (
               <div key={log.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                     <div className="p-3 bg-indigo-500/20 rounded-full text-indigo-300">
                        <BedDouble size={20} />
                     </div>
                     <div>
                        <div className="text-white font-medium">{new Date(log.timestamp).toLocaleDateString()}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          {log.quality} Stars
                        </div>
                     </div>
                  </div>
                  <div className="text-xl font-light text-white">{log.duration}h</div>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default SleepTracker;
