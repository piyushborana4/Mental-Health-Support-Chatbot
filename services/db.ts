
import { db, isMockMode } from '../lib/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { MoodLog, JournalEntry, UserProgress, CommunityPost, MoodType, MusicTrack, MusicCategory, LanguageCode, Course, SleepLog, RitualTask, BodyZone } from '../types';

// Helper to get mock data from LS - UPDATED for safety
const getLS = (key: string) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : [];
    } catch (e) {
        console.error("Error parsing LS key:", key, e);
        return [];
    }
};

const setLS = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

// --- User Progress & Stats ---

export const initializeUserStats = async (userId: string) => {
  if (isMockMode) {
    const key = `mindwell_stats_${userId}`;
    const stats = localStorage.getItem(key);
    if (!stats) {
        setLS(key, {
            totalMoodLogs: 0,
            totalBreathingMinutes: 0,
            currentStreak: 0,
            lastActivityDate: null,
            totalSleepLogs: 0,
            totalFocusMinutes: 0
        });
    }
    return;
  }

  const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
  const snap = await statsRef.get();
  
  if (!snap.exists) {
    await statsRef.set({
      totalMoodLogs: 0,
      totalBreathingMinutes: 0,
      currentStreak: 0,
      lastActivityDate: null,
      totalSleepLogs: 0,
      totalFocusMinutes: 0
    });
  }
};

export const getUserProgress = async (userId: string): Promise<UserProgress> => {
  const defaults: UserProgress = {
    totalMoodLogs: 0,
    totalBreathingMinutes: 0,
    currentStreak: 0,
    lastActivityDate: null,
    totalSleepLogs: 0,
    totalFocusMinutes: 0
  };

  if (isMockMode) {
      try {
        const stored = localStorage.getItem(`mindwell_stats_${userId}`);
        return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
      } catch (e) {
          return defaults;
      }
  }

  try {
    const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
    const snap = await statsRef.get();
    if (snap.exists) {
        return { ...defaults, ...snap.data() } as UserProgress;
    }
    return defaults;
  } catch(e) {
      console.error("Error fetching progress", e);
      return defaults;
  }
};

export const updateUserStreak = async (userId: string) => {
  const today = new Date().toISOString().split('T')[0];
  
  if (isMockMode) {
      const key = `mindwell_stats_${userId}`;
      const stored = localStorage.getItem(key);
      const data = stored ? JSON.parse(stored) : {};
      
      if (data.lastActivityDate === today) return;

      let newStreak = data.currentStreak || 0;
      if (data.lastActivityDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (data.lastActivityDate === yesterdayStr) {
            newStreak += 1;
        } else {
            newStreak = 1;
        }
      } else {
          newStreak = 1;
      }
      
      data.currentStreak = newStreak;
      data.lastActivityDate = today;
      setLS(key, data);
      return;
  }

  const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
  const snap = await statsRef.get();
  
  if (snap.exists) {
    const data = snap.data() as UserProgress;
    if (data.lastActivityDate === today) return; 

    let newStreak = data.currentStreak || 0;
    if (data.lastActivityDate) {
       const yesterday = new Date();
       yesterday.setDate(yesterday.getDate() - 1);
       const yesterdayStr = yesterday.toISOString().split('T')[0];
       
       if (data.lastActivityDate === yesterdayStr) {
         newStreak += 1;
       } else {
         newStreak = 1;
       }
    } else {
      newStreak = 1;
    }

    await statsRef.update({
      currentStreak: newStreak,
      lastActivityDate: today
    });
  }
};

// --- Moods ---

export const addMoodLog = async (userId: string, mood: MoodType) => {
  try {
    if (isMockMode) {
        const key = `mindwell_moods_${userId}`;
        const logs = getLS(key);
        logs.unshift({ id: Date.now().toString(), mood, timestamp: Date.now() });
        setLS(key, logs);

        // Update stats
        const statsKey = `mindwell_stats_${userId}`;
        const statsStr = localStorage.getItem(statsKey);
        const stats = statsStr ? JSON.parse(statsStr) : {};
        stats.totalMoodLogs = (stats.totalMoodLogs || 0) + 1;
        setLS(statsKey, stats);
        
        await updateUserStreak(userId);
        return;
    }

    // 1. Add Log
    await db.collection('users').doc(userId).collection('mood_logs').add({
      mood,
      timestamp: firebase.firestore.Timestamp.now()
    });

    // 2. Update Stats
    const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
    await statsRef.update({
      totalMoodLogs: firebase.firestore.FieldValue.increment(1)
    });
    
    // 3. Update Streak
    await updateUserStreak(userId);

  } catch (e) {
    console.error("Error adding mood", e);
  }
};

export const getMoodHistory = async (userId: string): Promise<MoodLog[]> => {
  if (isMockMode) {
      return getLS(`mindwell_moods_${userId}`);
  }

  const snapshot = await db.collection('users').doc(userId).collection('mood_logs')
    .orderBy('timestamp', 'desc')
    .limit(50)
    .get();
  
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      mood: data.mood as MoodType,
      timestamp: (data.timestamp as firebase.firestore.Timestamp).toMillis()
    };
  });
};

// --- Journal ---

export const addJournalEntry = async (userId: string, entry: Omit<JournalEntry, 'id' | 'timestamp'>) => {
  if (isMockMode) {
      const key = `mindwell_journal_${userId}`;
      const entries = getLS(key);
      entries.unshift({ id: Date.now().toString(), ...entry, timestamp: Date.now() });
      setLS(key, entries);
      await updateUserStreak(userId);
      return;
  }

  await db.collection('users').doc(userId).collection('journal_entries').add({
    ...entry,
    timestamp: firebase.firestore.Timestamp.now()
  });
  await updateUserStreak(userId);
};

export const getJournalEntries = async (userId: string): Promise<JournalEntry[]> => {
  if (isMockMode) {
      return getLS(`mindwell_journal_${userId}`);
  }

  const snapshot = await db.collection('users').doc(userId).collection('journal_entries')
    .orderBy('timestamp', 'desc')
    .limit(20)
    .get();
  
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      text: data.text as string,
      aiInsight: data.aiInsight as string,
      timestamp: (data.timestamp as firebase.firestore.Timestamp).toMillis()
    };
  });
};

// --- Breathing ---

export const recordBreathingSession = async (userId: string, minutes: number) => {
  if (isMockMode) {
    const statsKey = `mindwell_stats_${userId}`;
    const statsStr = localStorage.getItem(statsKey);
    const stats = statsStr ? JSON.parse(statsStr) : {};
    stats.totalBreathingMinutes = (stats.totalBreathingMinutes || 0) + minutes;
    setLS(statsKey, stats);
    await updateUserStreak(userId);
    return;
  }

  const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
  await statsRef.update({
    totalBreathingMinutes: firebase.firestore.FieldValue.increment(minutes)
  });
  await updateUserStreak(userId);
};

// --- Sleep Tracking ---

export const addSleepLog = async (userId: string, duration: number, quality: number) => {
    if (isMockMode) {
        const key = `mindwell_sleep_${userId}`;
        const logs = getLS(key);
        logs.unshift({ id: Date.now().toString(), duration, quality, timestamp: Date.now() });
        setLS(key, logs);

        const statsKey = `mindwell_stats_${userId}`;
        const statsStr = localStorage.getItem(statsKey);
        const stats = statsStr ? JSON.parse(statsStr) : {};
        stats.totalSleepLogs = (stats.totalSleepLogs || 0) + 1;
        setLS(statsKey, stats);
        await updateUserStreak(userId);
        return;
    }

    await db.collection('users').doc(userId).collection('sleep_logs').add({
        duration,
        quality,
        timestamp: firebase.firestore.Timestamp.now()
    });

    const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
    await statsRef.update({
      totalSleepLogs: firebase.firestore.FieldValue.increment(1)
    });
    await updateUserStreak(userId);
}

export const getSleepLogs = async (userId: string): Promise<SleepLog[]> => {
    if (isMockMode) {
        return getLS(`mindwell_sleep_${userId}`);
    }
    const snapshot = await db.collection('users').doc(userId).collection('sleep_logs')
        .orderBy('timestamp', 'desc').limit(14).get();
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: (doc.data().timestamp as firebase.firestore.Timestamp).toMillis()
    })) as unknown as SleepLog[];
}

// --- Focus Sessions ---

export const recordFocusSession = async (userId: string, minutes: number) => {
    if (isMockMode) {
        const statsKey = `mindwell_stats_${userId}`;
        const statsStr = localStorage.getItem(statsKey);
        const stats = statsStr ? JSON.parse(statsStr) : {};
        stats.totalFocusMinutes = (stats.totalFocusMinutes || 0) + minutes;
        setLS(statsKey, stats);
        return;
    }
    const statsRef = db.collection('users').doc(userId).collection('stats').doc('general');
    await statsRef.update({
      totalFocusMinutes: firebase.firestore.FieldValue.increment(minutes)
    });
}

// --- Daily Rituals ---

export const getRituals = async (userId: string): Promise<RitualTask[]> => {
    const today = new Date().toISOString().split('T')[0];
    const key = `mindwell_rituals_${userId}_${today}`;
    const completedIds = getLS(key) as string[];

    const defaults: RitualTask[] = [
        { id: 'm1', title: 'Drink a glass of water', icon: 'droplet', time: 'morning', completed: false },
        { id: 'm2', title: 'State one intention', icon: 'sun', time: 'morning', completed: false },
        { id: 'm3', title: '5 min Stretch', icon: 'activity', time: 'morning', completed: false },
        { id: 'e1', title: 'Digital Detox (30m)', icon: 'smartphone-off', time: 'evening', completed: false },
        { id: 'e2', title: 'List 3 good things', icon: 'list', time: 'evening', completed: false },
        { id: 'e3', title: 'Plan tomorrow', icon: 'calendar', time: 'evening', completed: false },
    ];

    return defaults.map(task => ({
        ...task,
        completed: completedIds.includes(task.id)
    }));
};

export const toggleRitualComplete = async (userId: string, taskId: string, isCompleted: boolean) => {
     const today = new Date().toISOString().split('T')[0];
     const key = `mindwell_rituals_${userId}_${today}`;
     let completedIds = getLS(key) as string[];

     if (isCompleted) {
         if (!completedIds.includes(taskId)) completedIds.push(taskId);
     } else {
         completedIds = completedIds.filter(id => id !== taskId);
     }
     setLS(key, completedIds);
};

// --- Body Scan Data ---

export const getBodyZones = (): BodyZone[] => {
    return [
        { 
            id: 'head', name: 'Head & Forehead', symptom: 'Headaches, Racing Thoughts', 
            technique: 'Temple Massage', 
            instruction: 'Use your index and middle fingers to gently massage your temples in a circular motion for 30 seconds. Close your eyes and visualize the tension dissolving.' 
        },
        { 
            id: 'jaw', name: 'Jaw & Neck', symptom: 'Teeth Grinding, Tightness', 
            technique: 'The Slack Jaw', 
            instruction: 'Open your mouth slightly and let your jaw hang loose. Place the tip of your tongue behind your top front teeth. Gently tilt your head side to side.' 
        },
        { 
            id: 'shoulders', name: 'Shoulders', symptom: 'Carrying the Weight', 
            technique: 'Shoulder Drop', 
            instruction: 'Inhale and scrunch your shoulders up to your ears tight. Hold for 5 seconds. Exhale forcefully and drop them down suddenly. Repeat 3 times.' 
        },
        { 
            id: 'chest', name: 'Chest & Heart', symptom: 'Anxiety, Shallow Breath', 
            technique: 'Hand on Heart', 
            instruction: 'Place one hand on your chest and one on your belly. Breathe so that only the belly hand moves. The chest hand should remain still. This activates the relaxation response.' 
        },
        { 
            id: 'stomach', name: 'Stomach', symptom: 'Nots, Nausea', 
            technique: 'Belly Balloon', 
            instruction: 'Imagine a balloon in your stomach. Inhale to inflate the balloon fully. Exhale to deflate it completely. Relax your abdominal muscles.' 
        },
        { 
            id: 'hands', name: 'Hands', symptom: 'Clenching, Fidgeting', 
            technique: 'Fist Release', 
            instruction: 'Clench your fists as tight as possible for 5 seconds. Then, extend your fingers wide like a star. Feel the warmth rush back into your palms.' 
        }
    ];
}


// --- Community (Real-time) ---

export const subscribeToCommunityPosts = (callback: (posts: CommunityPost[]) => void) => {
  if (isMockMode) {
      const posts = getLS('mindwell_community_posts');
      if (posts.length === 0) {
          const seed: CommunityPost[] = [
              { id: '1', author: 'Anonymous', content: 'Grateful for the sunshine today. It really helped my mood.', category: 'Gratitude', likes: 5, timestamp: Date.now() - 100000 },
              { id: '2', author: 'Anonymous', content: 'Just finished a 10 min breathing session. Feeling much lighter.', category: 'Support', likes: 2, timestamp: Date.now() - 500000 }
          ];
          setLS('mindwell_community_posts', seed);
          callback(seed);
      } else {
          callback(posts);
      }
      
      const interval = setInterval(() => {
          callback(getLS('mindwell_community_posts'));
      }, 2000);

      return () => clearInterval(interval);
  }

  return db.collection('community_posts')
    .orderBy('timestamp', 'desc')
    .limit(50)
    .onSnapshot((snapshot) => {
        const posts = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                timestamp: (data.timestamp as firebase.firestore.Timestamp).toMillis()
            };
        }) as unknown as CommunityPost[];
        callback(posts);
    });
};

export const addCommunityPost = async (post: Omit<CommunityPost, 'id' | 'timestamp' | 'likes'>) => {
  if (isMockMode) {
      const posts = getLS('mindwell_community_posts');
      const newPost = {
          id: Date.now().toString(),
          ...post,
          likes: 0,
          timestamp: Date.now()
      };
      posts.unshift(newPost);
      setLS('mindwell_community_posts', posts);
      return;
  }

  await db.collection('community_posts').add({
    ...post,
    likes: 0,
    timestamp: firebase.firestore.Timestamp.now()
  });
};

// --- Music Library Backend ---

export const getMusicTracks = async (category: MusicCategory = 'Focus'): Promise<MusicTrack[]> => {
    // USING ARCHIVE.ORG MP3s (High Reliability)
    
    const allTracks: MusicTrack[] = [
        // --- RELAX (Classical / Piano) ---
        {
            id: 'r1', title: 'Gymnopédie No. 1', artist: 'Erik Satie', category: 'Relax', duration: '3:05',
            url: 'https://archive.org/download/GymnopedieNo1/GymnopedieNo1.mp3', 
            coverGradient: 'from-pink-800 to-rose-900'
        },
        {
            id: 'r2', title: 'Clair de Lune', artist: 'Claude Debussy', category: 'Relax', duration: '5:05',
            url: 'https://archive.org/download/DebussyClairDeLune/Debussy-ClairDeLune.mp3', 
            coverGradient: 'from-blue-800 to-slate-900'
        },
        {
            id: 'r3', title: 'Moonlight Sonata', artist: 'Beethoven', category: 'Relax', duration: '5:15',
            url: 'https://archive.org/download/LudwigVanBeethovenMoonlightSonata/Ludwig%20van%20Beethoven%20-%20Moonlight%20Sonata.mp3', 
            coverGradient: 'from-purple-800 to-indigo-900'
        },

        // --- FOCUS (Ambient / Drone) ---
        {
            id: 'f1', title: 'Ambient Drone', artist: 'Public Domain', category: 'Focus', duration: '3:30',
            url: 'https://archive.org/download/AmbientDrone/AmbientDrone.mp3', 
            coverGradient: 'from-amber-700 to-orange-900'
        },
        {
            id: 'f2', title: 'Deep Focus', artist: 'Unknown', category: 'Focus', duration: '10:00',
            url: 'https://archive.org/download/ocean-waves-crashing-sound-effect/Ocean%20Waves%20Crashing%20Sound%20Effect.mp3', // Placeholder focused sound
            coverGradient: 'from-cyan-600 to-slate-800'
        },

        // --- SLEEP / NATURE (White Noise) ---
        {
            id: 's1', title: 'Rain Sounds', artist: 'Nature', category: 'Sleep', duration: 'Loop',
            url: 'https://archive.org/download/RainSoundEffect/RainSoundEffect.mp3',
            coverGradient: 'from-slate-900 to-black'
        },
        {
            id: 's2', title: 'Ocean Waves', artist: 'Nature', category: 'Sleep', duration: 'Loop',
            url: 'https://archive.org/download/ocean-waves-crashing-sound-effect/Ocean%20Waves%20Crashing%20Sound%20Effect.mp3',
            coverGradient: 'from-blue-950 to-indigo-950'
        },
        {
            id: 'n1', title: 'Forest Ambience', artist: 'Nature', category: 'Nature', duration: 'Loop',
            url: 'https://archive.org/download/ForestAmbience/ForestAmbience.mp3',
            coverGradient: 'from-green-900 to-emerald-950'
        }
    ];

    return allTracks.filter(t => t.category === category);
};

// --- Language Preferences ---

export const getUserLanguage = async (userId: string): Promise<LanguageCode> => {
    if (isMockMode) {
        return (localStorage.getItem(`mindwell_lang_${userId}`) as LanguageCode) || 'en';
    }
    const docRef = db.collection('users').doc(userId).collection('settings').doc('preferences');
    const snap = await docRef.get();
    if (snap.exists) {
        const data = snap.data();
        return data?.language as LanguageCode;
    }
    return 'en';
};

export const saveUserLanguage = async (userId: string, lang: LanguageCode) => {
    if (isMockMode) {
        localStorage.setItem(`mindwell_lang_${userId}`, lang);
        return;
    }
    const docRef = db.collection('users').doc(userId).collection('settings').doc('preferences');
    await docRef.set({ language: lang }, { merge: true });
};

// --- Course / Learning Hub Backend ---

export const getCourses = async (): Promise<Course[]> => {
  return [
      { 
        id: '1', title: 'Anxiety Basics & Regulation', 
        description: 'A comprehensive guide to understanding anxiety mechanics, triggers, and physiological grounding techniques.', 
        duration: '25 min', category: 'Anxiety', imageColor: 'from-blue-500/20 to-cyan-500/20',
        lessons: [
          { 
              id: 'l1', 
              title: 'The Mechanics of Fear', 
              duration: '5 min', 
              content: `Anxiety is not a defect; it is a survival mechanism gone into overdrive. \n\nAt its core, anxiety is the activation of your Sympathetic Nervous System (the "Fight or Flight" response). When your brain perceives a threat—whether it's a tiger or an email—it floods your body with cortisol and adrenaline. \n\n**Key physiological changes include:**\n• Increased heart rate\n• Shallow, rapid breathing\n• Tensed muscles\n• Tunnel vision\n\nUnderstanding that these are biological reflexes, not character flaws, is the first step to regulation.` 
          },
          { 
              id: 'l2', 
              title: 'Grounding: The 5-4-3-2-1 Method', 
              duration: '7 min', 
              content: `When your mind is racing, you need to bring your awareness back to the physical present. The 5-4-3-2-1 technique engages all five senses to interrupt the anxiety loop.\n\n**Try this now:**\n\n1. **Acknowledge 5 things you see** around you. (e.g., a pen, a spot on the ceiling).\n2. **Acknowledge 4 things you can touch**. (e.g., your hair, the pillow, the ground under your feet).\n3. **Acknowledge 3 things you hear**. (e.g., traffic, birds, your computer fan).\n4. **Acknowledge 2 things you can smell**. (e.g., coffee, soap).\n5. **Acknowledge 1 thing you can taste**. (e.g., toothpaste, water).\n\nThis forces your prefrontal cortex to come online and dampens the amygdala's alarm bells.` 
          },
          { 
              id: 'l3', 
              title: 'Box Breathing Technique', 
              duration: '5 min', 
              content: `Your breath is the remote control for your nervous system. "Box Breathing" is a technique used by Navy SEALs to remain calm under extreme pressure.\n\n**The Pattern:**\n1. Inhale through your nose for **4 seconds**.\n2. Hold that breath for **4 seconds**.\n3. Exhale through your mouth for **4 seconds**.\n4. Hold the empty lungs for **4 seconds**.\n\nRepeat this cycle 4 times. This rhythm physically forces your heart rate to slow down.` 
          }
        ]
      },
      { 
        id: '2', title: 'Sleep Hygiene Masterclass', 
        description: 'Optimize your circadian rhythm and bedroom environment for restorative, deep sleep.', 
        duration: '30 min', category: 'Health', imageColor: 'from-indigo-500/20 to-purple-500/20',
        lessons: [
          { 
              id: 's1', 
              title: 'The Melatonin Window', 
              duration: '6 min', 
              content: `Melatonin is the "vampire hormone"—it only comes out in the dark. \n\nModern screens emit blue light, which mimics the wavelength of the sun. When you look at your phone at 10 PM, your brain thinks it's noon, and it suppresses melatonin production.\n\n**Actionable Step:**\nInstall a blue-light filter on your devices (like Night Shift or f.lux) and aim to stop looking at screens 60 minutes before bed. Use warm, dim lighting in your living room after sunset.` 
          },
          { 
              id: 's2', 
              title: 'Thermoregulation', 
              duration: '5 min', 
              content: `To fall asleep, your core body temperature must drop by about 2-3 degrees Fahrenheit. This is why it is so hard to sleep in a hot room.\n\n**Optimization:**\n• Keep your bedroom between 60-67°F (15-19°C).\n• Take a hot shower or bath before bed. This sounds counterintuitive, but the rapid cooling effect when you step out signals your body that it's time to rest.` 
          },
          { 
              id: 's3', 
              title: 'The 4-Hour Caffeine Rule', 
              duration: '4 min', 
              content: `Caffeine has a "half-life" of about 5 to 6 hours. This means if you drink a cup of coffee at 4 PM, half of that caffeine is still active in your brain at 10 PM.\n\nWhile you might still fall asleep, the caffeine blocks "Deep Sleep" (Stage 3 NREM), which is physically restorative. You wake up feeling tired despite sleeping 8 hours.\n\n**Rule:** No caffeine after 12:00 PM or 2:00 PM.` 
          }
        ]
      },
      { 
        id: '3', title: 'Cognitive Behavioral Tools', 
        description: 'Learn to identify and reframe negative thought patterns using CBT principles.', 
        duration: '40 min', category: 'Therapy', imageColor: 'from-emerald-500/20 to-teal-500/20',
        lessons: [
            { 
                id: 'cbt1', 
                title: 'Identifying Cognitive Distortions', 
                duration: '10 min', 
                content: `Our brains often lie to us. Cognitive distortions are irrational thought patterns that reinforce negative emotions.\n\n**Common Distortions:**\n\n1. **Catastrophizing:** Expecting the worst possible outcome (e.g., "If I fail this test, my life is over").\n2. **Black-and-White Thinking:** Seeing things only as perfect or terrible, with no middle ground.\n3. **Mind Reading:** Assuming you know what others are thinking about you (usually negative) without evidence.\n\nStart catching yourself when you spiral into these traps.` 
            },
            { 
                id: 'cbt2', 
                title: 'The Re-framing Exercise', 
                duration: '10 min', 
                content: `Once you identify a distortion, you must challenge it.\n\n**The 3-Column Method:**\n\n1. **The Trigger:** What happened?\n2. **Automatic Thought:** What did your brain immediately say? (e.g., "They didn't text back, they must hate me.")\n3. **Rational Response:** What is a more balanced view? (e.g., "They are probably busy or asleep. It likely has nothing to do with me.")\n\nPracticing this rewires neural pathways over time.` 
            }
        ]
      },
      { 
        id: '5', title: 'Panic SOS Toolkit', 
        description: 'Immediate, actionable steps to stop a panic attack in its tracks.', 
        duration: '10 min', category: 'Emergency', imageColor: 'from-pink-500/20 to-rose-500/20',
        lessons: [
            { id: 'p1', title: 'Ride the Wave', duration: '4 min', content: 'Panic attacks usually peak within 10 minutes. It feels like an eternity, but it is biologically self-limiting. Acknowledge the feeling: "I am having a panic attack. It is uncomfortable, but it cannot kill me." Fighting it makes it stronger; floating through it lets it pass.' },
            { id: 'p2', title: 'Cold Water Shock', duration: '4 min', content: 'Splashing ice-cold water on your face (specifically the area around your eyes and nose) triggers the **Mammalian Dive Reflex**. This physiological response instantly slows your heart rate and redirects blood to your brain and heart to preserve oxygen. It is a biological "reset button" for panic.' }
        ]
      },
  ];
};
