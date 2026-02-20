
import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode } from '../types';
import { translations } from '../lib/translations';
import { getUserLanguage, saveUserLanguage } from '../services/db';
import { useAuth } from './AuthContext';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: keyof typeof translations['en']) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [language, setLanguageState] = useState<LanguageCode>('en');

  // Load language from DB or LocalStorage on mount/login
  useEffect(() => {
    const loadLang = async () => {
      if (user) {
        const lang = await getUserLanguage(user.uid);
        setLanguageState(lang);
      } else {
        // Check local storage for guest preference
        const saved = localStorage.getItem('mindwell_lang') as LanguageCode;
        if (saved) setLanguageState(saved);
      }
    };
    loadLang();
  }, [user]);

  const setLanguage = async (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('mindwell_lang', lang);
    if (user) {
      await saveUserLanguage(user.uid, lang);
    }
  };

  const t = (key: keyof typeof translations['en']) => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
