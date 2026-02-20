
import { LanguageCode } from '../types';

type TranslationKeys = 
  | 'greeting' 
  | 'moodQuestion' 
  | 'navHome' 
  | 'navJournal' 
  | 'navCommunity' 
  | 'navLearn' 
  | 'navMusic' 
  | 'navSettings'
  | 'startJourney'
  | 'sos'
  | 'dashboard'
  | 'breathe'
  | 'chat';

export const translations: Record<LanguageCode, Record<TranslationKeys, string>> = {
  en: {
    greeting: 'Welcome to MindWell',
    moodQuestion: 'How do you feel today?',
    navHome: 'Home',
    navJournal: 'Journal',
    navCommunity: 'Community',
    navLearn: 'Learn',
    navMusic: 'Music',
    navSettings: 'Settings',
    startJourney: 'Start Journey',
    sos: 'Emergency',
    dashboard: 'Dashboard',
    breathe: 'Breathe',
    chat: 'AI Chat'
  },
  hi: {
    greeting: 'माइंडवेल में आपका स्वागत है',
    moodQuestion: 'आज आप कैसा महसूस कर रहे हैं?',
    navHome: 'होम',
    navJournal: 'डायरी',
    navCommunity: 'समुदाय',
    navLearn: 'सीखें',
    navMusic: 'संगीत',
    navSettings: 'सेटिंग्स',
    startJourney: 'यात्रा शुरू करें',
    sos: 'आपातकालीन',
    dashboard: 'डैशबोर्ड',
    breathe: 'साँस',
    chat: 'AI चैट'
  },
  es: {
    greeting: 'Bienvenido a MindWell',
    moodQuestion: '¿Cómo te sientes hoy?',
    navHome: 'Inicio',
    navJournal: 'Diario',
    navCommunity: 'Comunidad',
    navLearn: 'Aprender',
    navMusic: 'Música',
    navSettings: 'Ajustes',
    startJourney: 'Comenzar Viaje',
    sos: 'Emergencia',
    dashboard: 'Tablero',
    breathe: 'Respirar',
    chat: 'Chat IA'
  },
  fr: {
    greeting: 'Bienvenue sur MindWell',
    moodQuestion: 'Comment vous sentez-vous aujourd\'hui ?',
    navHome: 'Accueil',
    navJournal: 'Journal',
    navCommunity: 'Communauté',
    navLearn: 'Apprendre',
    navMusic: 'Musique',
    navSettings: 'Paramètres',
    startJourney: 'Commencer',
    sos: 'Urgence',
    dashboard: 'Tableau de bord',
    breathe: 'Respirer',
    chat: 'Chat IA'
  }
};
