import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Phase } from '../constants/theme';
import { predictPhase, CycleConfig } from '../services/phaseEngine';
import { ACHIEVEMENTS, STREAK_REWARDS } from '../constants/achievements';
import { UserGoal } from '../services/firestore';
import { cacheProfile, cacheDayLog } from '../services/offline';
import { notifyAchievement } from '../services/notifications';

// ─── Auth Store ──────────────────────────────────────────────────
interface AuthState {
  uid: string | null;
  email: string | null;
  isAuthenticated: boolean;
  onboardingComplete: boolean;
  splashSeen: boolean;
  rememberMe: boolean;
  setAuth: (uid: string, email: string) => void;
  clearAuth: () => void;
  setOnboardingComplete: (v: boolean) => void;
  setSplashSeen: (v: boolean) => void;
  setRememberMe: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      uid: null,
      email: null,
      isAuthenticated: false,
      onboardingComplete: false,
      splashSeen: false,
      rememberMe: false,
      setAuth: (uid, email) => set({ uid, email, isAuthenticated: true }),
      clearAuth: () => set({ uid: null, email: null, isAuthenticated: false }),
      setOnboardingComplete: (v) => set({ onboardingComplete: v }),
      setSplashSeen: (v) => set({ splashSeen: v }),
      setRememberMe: (v) => set({ rememberMe: v }),
    }),
    { name: 'zemzem-auth', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// ─── Cycle Store ─────────────────────────────────────────────────
interface CycleState {
  lastPeriodDate: string;
  averagePeriodLength: number;
  averageCycleLength: number;
  goal: UserGoal;
  phase: Phase;
  cycleDay: number;
  cycleLength: number;
  daysUntilNext: number;
  nextPeriodDate: string;
  nextPhase: Phase;
  phaseProgress: number;
  daysUntilNextPhase: number;
  ovulationDate: string;
  recalculate: () => void;
  updateCycleData: (data: Partial<CycleConfig & { goal: UserGoal }>) => void;
}

function defaultLastPeriod(): string {
  const d = new Date();
  d.setDate(d.getDate() - 3);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const useCycleStore = create<CycleState>()(
  persist(
    (set, get) => ({
      lastPeriodDate: defaultLastPeriod(),
      averagePeriodLength: 5,
      averageCycleLength: 28,
      goal: 'log_period',
      phase: 'menstrual',
      cycleDay: 3,
      cycleLength: 28,
      daysUntilNext: 25,
      nextPeriodDate: '',
      nextPhase: 'follicular',
      phaseProgress: 0.6,
      daysUntilNextPhase: 2,
      ovulationDate: '',
      recalculate: () => {
        const s = get();
        const prediction = predictPhase({
          lastPeriodDate: s.lastPeriodDate,
          averagePeriodLength: s.averagePeriodLength,
          averageCycleLength: s.averageCycleLength,
        });
        set({
          phase: prediction.phase,
          cycleDay: prediction.cycleDay,
          cycleLength: s.averageCycleLength,
          daysUntilNext: prediction.daysUntilNextPeriod,
          nextPeriodDate: prediction.nextPeriodDate,
          nextPhase: prediction.nextPhase,
          phaseProgress: prediction.phaseProgress,
          daysUntilNextPhase: prediction.daysUntilNextPhase,
          ovulationDate: prediction.ovulationDate,
        });
      },
      updateCycleData: (data) => {
        set(data);
        get().recalculate();
      },
    }),
    {
      name: 'zemzem-cycle',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.recalculate(),
    }
  )
);

// ─── User Store ──────────────────────────────────────────────────
const XP_PER_LEVEL = 500;

function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function maxXpForLevel(level: number): number {
  return level * XP_PER_LEVEL;
}

interface UserState {
  name: string;
  email: string;
  weight?: number;
  height?: number;
  xp: number;
  maxXp: number;
  level: number;
  coins: number;
  energy: number;
  waterGlasses: number;
  moodScore: number;
  streak: number;
  lastOpenDate: string;
  calendarPreference: 'ethiopian' | 'gregorian';
  achievements: string[];
  inventory: string[];
  unlockedFoods: string[];
  characterLevel: number;
  equippedSkin: string;
  equippedDress: string;
  equippedBackground: string;
  addXp: (amount: number, reason?: string) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  setEnergy: (e: number) => void;
  drinkWater: () => void;
  recordDailyOpen: () => void;
  unlockAchievement: (id: string) => void;
  purchaseItem: (itemId: string, price: number) => boolean;
  unlockFood: (foodId: string) => void;
  setProfile: (data: Partial<UserState>) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      name: 'Selam',
      email: '',
      xp: 0,
      maxXp: XP_PER_LEVEL,
      level: 1,
      coins: 50,
      energy: 75,
      waterGlasses: 0,
      moodScore: 5,
      streak: 0,
      lastOpenDate: '',
      calendarPreference: 'ethiopian',
      achievements: [],
      inventory: ['seed_skin'],
      unlockedFoods: ['injera', 'shiro'],
      characterLevel: 1,
      equippedSkin: 'seed_skin',
      equippedDress: '',
      equippedBackground: '',
      addXp: (amount) => {
        const s = get();
        const newXp = s.xp + amount;
        const newLevel = levelFromXp(newXp);
        const leveledUp = newLevel > s.level;
        set({
          xp: newXp,
          level: newLevel,
          maxXp: maxXpForLevel(newLevel),
          characterLevel: Math.min(Math.floor(newLevel / 3) + 1, 5),
        });
        if (leveledUp && newLevel >= 10) {
          get().unlockAchievement('moon_queen');
        }
      },
      addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),
      spendCoins: (amount) => {
        const s = get();
        if (s.coins < amount) return false;
        set({ coins: s.coins - amount });
        return true;
      },
      setEnergy: (energy) => set({ energy }),
      drinkWater: () => {
        const s = get();
        const newGlasses = Math.min(s.waterGlasses + 1, 8);
        set({ waterGlasses: newGlasses });
        if (newGlasses >= 8) get().unlockAchievement('water_warrior');
      },
      recordDailyOpen: () => {
        const today = new Date().toISOString().split('T')[0];
        const s = get();
        if (s.lastOpenDate === today) return;

        let newStreak = 1;
        if (s.lastOpenDate) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];
          if (s.lastOpenDate === yesterdayStr) {
            newStreak = s.streak + 1;
          }
        }

        set({ streak: newStreak, lastOpenDate: today });
        get().addXp(10);

        const reward = STREAK_REWARDS[newStreak as keyof typeof STREAK_REWARDS];
        if (reward) {
          get().addCoins(reward.coins);
          if ('badge' in reward) get().unlockAchievement(reward.badge);
          if ('outfit' in reward) {
            set((st) => ({
              inventory: [...new Set([...st.inventory, reward.outfit])],
            }));
          }
        }

        if (newStreak >= 7) get().unlockAchievement('streak_7');
        if (newStreak >= 14) get().unlockAchievement('streak_14');
        if (newStreak >= 30) get().unlockAchievement('streak_30');
        if (newStreak >= 90) get().unlockAchievement('streak_90');
      },
      unlockAchievement: (id) => {
        const s = get();
        if (s.achievements.includes(id)) return;
        const achievement = ACHIEVEMENTS.find((a) => a.id === id);
        if (!achievement) return;
        set({ achievements: [...s.achievements, id] });
        get().addXp(achievement.xpReward);
        get().addCoins(achievement.coinReward);
        notifyAchievement(achievement.title, achievement.description);
      },
      purchaseItem: (itemId, price) => {
        if (!get().spendCoins(price)) return false;
        set((s) => ({ inventory: [...new Set([...s.inventory, itemId])] }));
        return true;
      },
      unlockFood: (foodId) => {
        set((s) => ({
          unlockedFoods: [...new Set([...s.unlockedFoods, foodId])],
        }));
      },
      setProfile: (data) => set(data),
    }),
    { name: 'zemzem-user', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// ─── Character Store ─────────────────────────────────────────────
interface CharacterState {
  mood: string;
  happiness: number;
  hunger: number;
  evolutionUnlocked: Phase[];
  feed: () => void;
  pet: () => void;
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set) => ({
      mood: 'calm',
      happiness: 70,
      hunger: 40,
      evolutionUnlocked: ['menstrual', 'follicular', 'ovulation', 'luteal'],
      feed: () =>
        set((s) => ({
          hunger: Math.max(s.hunger - 20, 0),
          happiness: Math.min(s.happiness + 10, 100),
          mood: 'happy',
        })),
      pet: () =>
        set((s) => ({
          happiness: Math.min(s.happiness + 5, 100),
        })),
    }),
    { name: 'zemzem-character', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// ─── Quest Store ─────────────────────────────────────────────────
export interface Quest {
  id: string;
  title: string;
  emoji: string;
  current: number;
  target: number;
  unit: string;
  xp: number;
  coinReward: number;
  completed: boolean;
}

interface QuestState {
  quests: Quest[];
  completeQuest: (id: string) => void;
  incrementQuest: (id: string, amount?: number) => void;
  resetDailyQuests: () => void;
}

const INITIAL_QUESTS: Quest[] = [
  { id: 'water', title: 'Drink 8 glasses of water', emoji: '💧', current: 0, target: 8, unit: '', xp: 20, coinReward: 10, completed: false },
  { id: 'walk', title: 'Walk for 15 minutes', emoji: '🌿', current: 0, target: 15, unit: ' min', xp: 25, coinReward: 12, completed: false },
  { id: 'meal', title: 'Eat a healthy meal', emoji: '🥗', current: 0, target: 1, unit: '', xp: 20, coinReward: 10, completed: false },
  { id: 'sleep', title: 'Sleep for 8 hours', emoji: '🌙', current: 0, target: 8, unit: ' hrs', xp: 30, coinReward: 15, completed: false },
  { id: 'advice', title: 'Read phase advice', emoji: '📖', current: 0, target: 1, unit: '', xp: 15, coinReward: 8, completed: false },
];

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: INITIAL_QUESTS,
      completeQuest: (id) => {
        const quest = get().quests.find((q) => q.id === id);
        if (!quest || quest.completed) return;
        set((s) => ({
          quests: s.quests.map((q) =>
            q.id === id ? { ...q, completed: true, current: q.target } : q
          ),
        }));
        useUserStore.getState().addXp(quest.xp);
        useUserStore.getState().addCoins(quest.coinReward);
        const allDone = get().quests.every((q) => q.id === id || q.completed);
        if (allDone) useUserStore.getState().unlockAchievement('healthy_queen');
      },
      incrementQuest: (id, amount = 1) => {
        set((s) => ({
          quests: s.quests.map((q) => {
            if (q.id !== id) return q;
            const current = Math.min(q.current + amount, q.target);
            const completed = current >= q.target;
            if (completed && !q.completed) {
              setTimeout(() => get().completeQuest(id), 0);
            }
            return { ...q, current, completed };
          }),
        }));
      },
      resetDailyQuests: () => set({ quests: INITIAL_QUESTS.map((q) => ({ ...q, current: 0, completed: false })) }),
    }),
    { name: 'zemzem-quests', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// ─── Day Log Store ───────────────────────────────────────────────
export interface DayLogEntry {
  date: string;
  mood?: string;
  symptoms?: string[];
  notes?: string;
  flowLevel?: 'none' | 'light' | 'medium' | 'heavy';
  medication?: string;
  activity?: string;
  waterGlasses?: number;
}

interface DayLogState {
  logs: Record<string, DayLogEntry>;
  saveLog: (log: DayLogEntry) => void;
  getLog: (date: string) => DayLogEntry | undefined;
}

export const useDayLogStore = create<DayLogState>()(
  persist(
    (set, get) => ({
      logs: {},
      saveLog: (log) => {
        set((s) => ({ logs: { ...s.logs, [log.date]: log } }));
        cacheDayLog(log);
        if (log.flowLevel && log.flowLevel !== 'none') {
          useUserStore.getState().unlockAchievement('first_log');
          useUserStore.getState().addXp(25);
          useUserStore.getState().addCoins(15);
        }
      },
      getLog: (date) => get().logs[date],
    }),
    { name: 'zemzem-daylogs', storage: createJSONStorage(() => AsyncStorage) }
  )
);

// Sync profile to offline cache
export function syncProfileToCache(): void {
  const auth = useAuthStore.getState();
  const user = useUserStore.getState();
  const cycle = useCycleStore.getState();
  if (!auth.uid) return;
  cacheProfile({
    uid: auth.uid,
    name: user.name,
    email: user.email || auth.email || '',
    lastPeriodDate: cycle.lastPeriodDate,
    averagePeriodLength: cycle.averagePeriodLength,
    averageCycleLength: cycle.averageCycleLength,
    weight: user.weight,
    height: user.height,
    goal: cycle.goal,
    calendarPreference: user.calendarPreference,
    xp: user.xp,
    level: user.level,
    coins: user.coins,
    streak: user.streak,
    lastOpenDate: user.lastOpenDate,
    characterLevel: user.characterLevel,
    inventory: user.inventory,
    unlockedFoods: user.unlockedFoods,
    achievements: user.achievements,
    onboardingComplete: auth.onboardingComplete,
  });
}
