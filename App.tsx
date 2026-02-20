
import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { MoodType, MoodLog, UserProgress, Badge, JournalEntry, CommunityPost } from './types';
import Background from './components/Background';
import Navigation from './components/Navigation';
import Hero3D from './components/Hero3D';
import MoodTracker from './components/MoodTracker';
import Breathing from './components/Breathing';
import ChatAssistant from './components/ChatAssistant';
import Dashboard from './components/Dashboard';
import Progress from './components/Progress';
import Journal from './components/Journal';
import Community from './components/Community';
import Learn from './components/Learn';
import Emergency from './components/Emergency';
import Login from './components/Login';
import MusicPlayer from './components/MusicPlayer';
import Settings from './components/Settings';
import SleepTracker from './components/SleepTracker';
import FocusTimer from './components/FocusTimer';
import BodyScan from './components/BodyScan';
import DailyRitual from './components/DailyRitual';
import MindGarden from './components/MindGarden';
import ThoughtBuster from './components/ThoughtBuster';
import { ShieldAlert } from 'lucide-react';
import { getDailyQuote } from './services/geminiService';
import { 
  addMoodLog, 
  getMoodHistory, 
  initializeUserStats, 
  getUserProgress, 
  recordBreathingSession, 
  addJournalEntry, 
  getJournalEntries, 
  subscribeToCommunityPosts, 
  addCommunityPost 
} from './services/db';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('home');
  const [currentMood, setCurrentMood] = useState<MoodType | null>(null);
  const [moodHistory, setMoodHistory] = useState<MoodLog[]>([]);
  const [showEmergency, setShowEmergency] = useState(false);
  const [dailyQuote, setDailyQuote] = useState('');

  // Data State
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);

  // Progress State
  const [userProgress, setUserProgress] = useState<UserProgress>({
    totalMoodLogs: 0,
    totalBreathingMinutes: 0,
    currentStreak: 0,
    lastActivityDate: null,
    totalSleepLogs: 0,
    totalFocusMinutes: 0
  });

  // Badge Configuration
  const [badges, setBadges] = useState<Badge[]>([
    { id: '1', name: 'First Step', description: 'Log your first mood entry.', icon: 'smile', type: 'mood', threshold: 1, unlocked: false },
    { id: '2', name: 'Self Aware', description: 'Log 5 mood entries.', icon: 'star', type: 'mood', threshold: 5, unlocked: false },
    { id: '3', name: 'Deep Breather', description: 'Complete 1 minute of breathing.', icon: 'wind', type: 'breathe', threshold: 1, unlocked: false },
    { id: '4', name: 'Zen Master', description: 'Accumulate 10 minutes of breathing.', icon: 'trophy', type: 'breathe', threshold: 10, unlocked: false },
    { id: '5', name: 'Consistency Is Key', description: 'Reach a 3-day streak.', icon: 'flame', type: 'streak', threshold: 3, unlocked: false },
    { id: '6', name: 'Emotional Intelligence', description: 'Log 20 mood entries.', icon: 'zap', type: 'mood', threshold: 20, unlocked: false },
  ]);

  // Initial Data Fetching
  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        await initializeUserStats(user.uid);
        
        // Parallel data fetching
        const [moods, progress, journals] = await Promise.all([
          getMoodHistory(user.uid),
          getUserProgress(user.uid),
          getJournalEntries(user.uid)
        ]);

        setMoodHistory(moods);
        setUserProgress(progress);
        setJournalEntries(journals);
        if (moods.length > 0) setCurrentMood(moods[0].mood);
      };
      fetchData();

      // Subscribe to real-time community posts
      const unsubscribe = subscribeToCommunityPosts((posts) => {
        setCommunityPosts(posts);
      });

      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    getDailyQuote().then(setDailyQuote);
  }, []);

  // Update Badges based on new progress
  useEffect(() => {
     const updatedBadges = badges.map(badge => {
        if (badge.unlocked) return badge;
        let isUnlocked = false;
        if (badge.type === 'mood' && userProgress.totalMoodLogs >= badge.threshold) isUnlocked = true;
        if (badge.type === 'breathe' && userProgress.totalBreathingMinutes >= badge.threshold) isUnlocked = true;
        if (badge.type === 'streak' && userProgress.currentStreak >= badge.threshold) isUnlocked = true;
        return isUnlocked ? { ...badge, unlocked: true } : badge;
      });
      
      // Simple deep compare to avoid infinite loops
      if (JSON.stringify(updatedBadges) !== JSON.stringify(badges)) {
        setBadges(updatedBadges);
      }
  }, [userProgress]);


  const handleLogMood = async (mood: MoodType) => {
    setCurrentMood(mood);
    // Optimistic UI Update
    const newLog: MoodLog = { id: 'temp', mood, timestamp: Date.now() };
    setMoodHistory(prev => [newLog, ...prev]);
    setUserProgress(prev => ({...prev, totalMoodLogs: prev.totalMoodLogs + 1, currentStreak: prev.currentStreak + 1})); // Approximate streak update

    if (user) {
      await addMoodLog(user.uid, mood);
      // Re-fetch exact progress from server to ensure accuracy
      const freshProgress = await getUserProgress(user.uid);
      setUserProgress(freshProgress);
    }
  };

  const handleBreathComplete = async (minutes: number) => {
      setUserProgress(prev => ({...prev, totalBreathingMinutes: prev.totalBreathingMinutes + minutes}));
      if (user) {
        await recordBreathingSession(user.uid, minutes);
      }
  };

  const handleAddJournal = async (entry: JournalEntry) => {
      setJournalEntries(prev => [entry, ...prev]);
      if (user) {
          await addJournalEntry(user.uid, { text: entry.text, aiInsight: entry.aiInsight });
      }
  };

  const handleAddPost = async (content: string, category: 'Gratitude' | 'Support' | 'Vent') => {
      if (user) {
          await addCommunityPost({
              author: 'Anonymous', // Keep it anonymous as requested
              content,
              category
          });
      }
  };

  if (!user) {
    return (
        <LanguageProvider>
            <Login />
        </LanguageProvider>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <>
            <Hero3D onStart={() => setActiveTab('dashboard')} currentMood={currentMood} />
            <div className="pb-32 px-4 space-y-20">
                 <MoodTracker onLogMood={handleLogMood} history={moodHistory} />
                 
                 <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button onClick={() => setActiveTab('breathe')} className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                        <span className="text-2xl">🌬️</span>
                        <span className="text-sm font-medium">{t('breathe')}</span>
                    </button>
                     <button onClick={() => setActiveTab('chat')} className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                        <span className="text-2xl">🤖</span>
                        <span className="text-sm font-medium">{t('chat')}</span>
                    </button>
                    <button onClick={() => setActiveTab('focus')} className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                        <span className="text-2xl">⏱️</span>
                        <span className="text-sm font-medium">Focus</span>
                    </button>
                    <button onClick={() => setShowEmergency(true)} className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-red-500/20 transition-colors">
                        <span className="text-2xl">🆘</span>
                        <span className="text-sm font-medium text-red-200">{t('sos')}</span>
                    </button>
                 </div>
            </div>
          </>
        );
      case 'dashboard':
        return (
          <div className="pt-24 pb-32 px-4">
             <div className="max-w-5xl mx-auto mb-8 flex justify-between items-center">
                 <h2 className="text-3xl font-light text-white">{t('dashboard')}</h2>
             </div>
             <Dashboard history={moodHistory} />
             <div className="mt-12">
                 <Progress progress={userProgress} badges={badges} />
             </div>
          </div>
        );
      case 'journal':
        return (
            <div className="pt-24 pb-32 px-4">
                <Journal entries={journalEntries} onAddEntry={handleAddJournal} />
            </div>
        );
      case 'community':
        return (
            <div className="pt-24 pb-32 px-4">
                <Community posts={communityPosts} onAddPost={handleAddPost} />
            </div>
        );
      case 'learn':
        return (
            <div className="pt-24 pb-32 px-4">
                <Learn />
            </div>
        );
      case 'breathe':
        return (
          <div className="pt-24 pb-32 px-4">
            <Breathing onSessionComplete={handleBreathComplete} />
          </div>
        );
      case 'chat':
        return (
          <div className="pt-24 pb-32 px-4">
            <ChatAssistant currentMood={currentMood} />
          </div>
        );
      case 'progress':
          return (
             <div className="pt-24 pb-32 px-4">
                 <Progress progress={userProgress} badges={badges} />
             </div>
          );
      case 'music':
          return (
              <MusicPlayer />
          );
      case 'settings':
          return (
              <Settings />
          );
      case 'sleep':
          return <SleepTracker />;
      case 'focus':
          return <FocusTimer />;
      case 'body':
          return <BodyScan />;
      case 'rituals':
          return <DailyRitual />;
      case 'garden':
          return <MindGarden />;
      case 'thoughts':
          return <ThoughtBuster />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden font-sans text-white">
      <Background mood={currentMood} />

      <button 
        onClick={() => setShowEmergency(true)}
        className="fixed top-6 right-6 z-50 bg-red-500/80 hover:bg-red-600 text-white p-3 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.4)] backdrop-blur-sm transition-transform hover:scale-110 animate-pulse-slow"
        title="Emergency SOS"
      >
        <ShieldAlert size={24} />
      </button>

      <main className="relative z-10 min-h-screen">
        {renderContent()}
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      {showEmergency && <Emergency onClose={() => setShowEmergency(false)} />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
    </AuthProvider>
  );
};

export default App;
