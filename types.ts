
export enum MoodType {
  HAPPY = 'Happy',
  CALM = 'Calm',
  STRESSED = 'Stressed',
  SAD = 'Sad',
  ANXIOUS = 'Anxious'
}

export interface MoodLog {
  id: string;
  mood: MoodType;
  timestamp: number;
  note?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Identifier for rendering
  unlocked: boolean;
  type: 'mood' | 'breathe' | 'streak' | 'sleep' | 'focus';
  threshold: number;
}

export interface UserProgress {
  totalMoodLogs: number;
  totalBreathingMinutes: number;
  currentStreak: number;
  lastActivityDate: string | null; // YYYY-MM-DD
  totalSleepLogs: number;
  totalFocusMinutes: number;
}

export interface JournalEntry {
  id: string;
  text: string;
  timestamp: number;
  aiInsight?: string;
  sentiment?: string;
}

export interface CommunityPost {
  id: string;
  author: string; // "Anonymous"
  content: string;
  category: 'Gratitude' | 'Support' | 'Vent';
  likes: number;
  timestamp: number;
}

// --- LEARNING HUB TYPES ---

export interface Lesson {
  id: string;
  title: string;
  content: string; // Markdown or text
  duration: string;
  videoUrl?: string; // Optional video
}

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: string;
  imageColor: string;
  lessons?: Lesson[]; // Optional for list view, required for detailed view
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

// --- MUSIC & LANGUAGE ---

export type MusicCategory = 'Focus' | 'Sleep' | 'Relax' | 'Nature';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  category: MusicCategory;
  url: string;
  duration: string;
  coverGradient: string;
}

export type LanguageCode = 'en' | 'hi' | 'es' | 'fr';

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
}

// --- NEW FEATURES ---

export interface SleepLog {
  id: string;
  duration: number; // hours
  quality: 1 | 2 | 3 | 4 | 5; // Star rating
  timestamp: number;
}

export interface FocusSession {
  id: string;
  duration: number; // minutes
  timestamp: number;
  task?: string;
}

export interface BodyZone {
  id: string;
  name: string;
  symptom: string;
  technique: string;
  instruction: string;
}

export interface RitualTask {
  id: string;
  title: string;
  icon: string;
  time: 'morning' | 'evening';
  completed: boolean;
}

export interface ThoughtBubble {
    id: string;
    negativeThought: string;
    positiveReframe?: string;
    x: number; // For animation positioning
    y: number;
    isPopped: boolean;
}
