
import React from 'react';
import { Home, Users, BookHeart, GraduationCap, Music, Settings, Moon, Clock, User, CheckSquare, Flower, CloudLightning } from 'lucide-react';
import { NavItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useLanguage();

  const items: NavItem[] = [
    { label: t('navHome'), path: 'home', icon: <Home size={20} /> },
    { label: t('navJournal'), path: 'journal', icon: <BookHeart size={20} /> },
    { label: 'Sleep', path: 'sleep', icon: <Moon size={20} /> },
    { label: 'Focus', path: 'focus', icon: <Clock size={20} /> },
    { label: 'Garden', path: 'garden', icon: <Flower size={20} /> }, // New
    { label: 'Thoughts', path: 'thoughts', icon: <CloudLightning size={20} /> }, // New
    { label: 'Body', path: 'body', icon: <User size={20} /> }, 
    { label: 'Rituals', path: 'rituals', icon: <CheckSquare size={20} /> }, 
    { label: t('navCommunity'), path: 'community', icon: <Users size={20} /> },
    { label: t('navLearn'), path: 'learn', icon: <GraduationCap size={20} /> },
    { label: t('navMusic'), path: 'music', icon: <Music size={20} /> },
    { label: t('navSettings'), path: 'settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-[95vw] sm:max-w-fit">
      <nav className="glass-panel px-2 sm:px-4 py-2 rounded-full flex items-center justify-around sm:justify-center gap-1 sm:gap-1 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl bg-slate-900/40 overflow-x-auto scrollbar-hide">
        {items.map((item) => {
          const isActive = activeTab === item.path;
          return (
            <button
              key={item.path}
              onClick={() => setActiveTab(item.path)}
              className={`relative px-3 sm:px-4 py-3 rounded-full transition-all duration-300 flex items-center gap-2 group flex-shrink-0
                ${isActive ? 'text-white' : 'text-slate-400 hover:text-white'}
              `}
            >
              {isActive && (
                <div className="absolute inset-0 bg-white/10 rounded-full blur-md -z-10 animate-pulse"></div>
              )}
              <span className={`transform transition-transform duration-300 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className={`text-sm font-medium transition-all duration-300 hidden md:block ${isActive ? 'opacity-100 max-w-[100px] ml-1' : 'opacity-0 max-w-0'}`}>
                {item.label}
              </span>
              
              {/* Bottom Glow for active state */}
              {isActive && (
                 <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-[1px]"></span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Navigation;
