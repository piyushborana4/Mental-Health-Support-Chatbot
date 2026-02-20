import React from 'react';
import { MoodLog, MoodType } from '../types';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Activity, Calendar, Zap } from 'lucide-react';

interface DashboardProps {
  history: MoodLog[];
}

const Dashboard: React.FC<DashboardProps> = ({ history }) => {
  // Aggregate data for chart (Last 7 entries for simplicity)
  const safeHistory = history || [];
  const data = safeHistory.slice(-7).map((log, idx) => ({
    name: new Date(log.timestamp).toLocaleDateString(undefined, { weekday: 'short' }),
    moodValue: 
      log.mood === MoodType.HAPPY ? 5 :
      log.mood === MoodType.CALM ? 4 :
      log.mood === MoodType.STRESSED ? 2 :
      log.mood === MoodType.SAD ? 1 : 3, // Anxious
    mood: log.mood
  }));

  const getBarColor = (mood: string) => {
      switch(mood) {
          case MoodType.HAPPY: return '#eab308';
          case MoodType.CALM: return '#14b8a6';
          case MoodType.STRESSED: return '#ef4444';
          case MoodType.SAD: return '#3b82f6';
          default: return '#a855f7';
      }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in-up">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stat Card 1 */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 bg-cyan-500/20 w-24 h-24 rounded-full blur-2xl group-hover:bg-cyan-500/30 transition-colors"></div>
          <div className="flex items-center gap-3 mb-2 text-cyan-200">
            <Activity size={20} />
            <span className="text-sm font-medium uppercase tracking-wider">Entries</span>
          </div>
          <div className="text-4xl font-bold text-white">{safeHistory.length}</div>
          <div className="text-xs text-slate-400 mt-2">Total mood logs recorded</div>
        </div>

        {/* Stat Card 2 */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 bg-purple-500/20 w-24 h-24 rounded-full blur-2xl group-hover:bg-purple-500/30 transition-colors"></div>
          <div className="flex items-center gap-3 mb-2 text-purple-200">
            <Zap size={20} />
            <span className="text-sm font-medium uppercase tracking-wider">Latest Mood</span>
          </div>
          <div className="text-4xl font-bold text-white">{safeHistory.length > 0 ? safeHistory[0].mood : '-'}</div>
          <div className="text-xs text-slate-400 mt-2">Recorded just now</div>
        </div>

        {/* Stat Card 3 */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 bg-emerald-500/20 w-24 h-24 rounded-full blur-2xl group-hover:bg-emerald-500/30 transition-colors"></div>
          <div className="flex items-center gap-3 mb-2 text-emerald-200">
            <Calendar size={20} />
            <span className="text-sm font-medium uppercase tracking-wider">Streak</span>
          </div>
          <div className="text-4xl font-bold text-white">{safeHistory.length > 0 ? '1 Day' : '0 Days'}</div>
          <div className="text-xs text-slate-400 mt-2">Keep the consistency flowing</div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 min-h-[400px]">
        <h3 className="text-xl font-medium text-white mb-6">Emotional Rhythm</h3>
        {safeHistory.length > 0 ? (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                />
                <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                />
                <Bar dataKey="moodValue" radius={[8, 8, 8, 8]} barSize={40} animationDuration={1500}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getBarColor(entry.mood)} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-slate-500">
              Not enough data to visualize your flow yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;