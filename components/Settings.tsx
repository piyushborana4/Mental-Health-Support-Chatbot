
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { LanguageCode } from '../types';
import { Globe, LogOut, Moon, Bell } from 'lucide-react';

const Settings: React.FC = () => {
    const { language, setLanguage } = useLanguage();
    const { logout, user } = useAuth();

    const languages: { code: LanguageCode; name: string }[] = [
        { code: 'en', name: 'English' },
        { code: 'hi', name: 'हिंदी (Hindi)' },
        { code: 'es', name: 'Español (Spanish)' },
        { code: 'fr', name: 'Français (French)' },
    ];

    return (
        <div className="w-full max-w-2xl mx-auto pt-24 pb-32 px-4 animate-fade-in">
             <h2 className="text-3xl font-light text-white mb-8">Settings</h2>
             
             {/* Profile */}
             <div className="glass-panel p-6 rounded-2xl mb-6 flex items-center gap-4">
                 <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-xl font-bold">
                     {user?.email?.[0].toUpperCase() || 'U'}
                 </div>
                 <div>
                     <div className="font-medium text-white">{user?.displayName || 'User'}</div>
                     <div className="text-sm text-slate-400">{user?.email}</div>
                 </div>
             </div>

             {/* Language Section */}
             <div className="glass-panel p-6 rounded-2xl mb-6">
                 <div className="flex items-center gap-3 mb-4 text-cyan-200">
                     <Globe size={20} />
                     <h3 className="font-medium">Language</h3>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                     {languages.map((lang) => (
                         <button
                            key={lang.code}
                            onClick={() => setLanguage(lang.code)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                                language === lang.code 
                                ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                            }`}
                         >
                             <div className="font-medium">{lang.name}</div>
                         </button>
                     ))}
                 </div>
             </div>

             {/* Appearance (Mock) */}
             <div className="glass-panel p-6 rounded-2xl mb-6 opacity-75">
                 <div className="flex items-center justify-between mb-4">
                     <div className="flex items-center gap-3 text-purple-200">
                        <Moon size={20} />
                        <h3 className="font-medium">Dark Mode</h3>
                     </div>
                     <div className="w-12 h-6 bg-cyan-600 rounded-full relative cursor-not-allowed">
                         <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                     </div>
                 </div>
                 <p className="text-xs text-slate-500">MindWell is designed in Dark Mode by default for eye comfort.</p>
             </div>

              {/* Notifications (Mock) */}
              <div className="glass-panel p-6 rounded-2xl mb-8">
                 <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3 text-yellow-200">
                        <Bell size={20} />
                        <h3 className="font-medium">Daily Reminders</h3>
                     </div>
                     <button className="text-sm text-slate-400 hover:text-white">Configure</button>
                 </div>
             </div>

             {/* Logout */}
             <button 
                onClick={logout}
                className="w-full py-4 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2"
             >
                 <LogOut size={20} /> Sign Out
             </button>
        </div>
    );
};

export default Settings;
