import { create } from 'zustand';
import { Phase } from '../constants/theme';

// ─── Cycle Store ────────────────────────────────────────────────
interface CycleState {
  phase: Phase;
  cycleDay: number;
  cycleLength: number;
  daysUntilNext: number;
  nextPeriodDate: string;
  setPhase: (phase: Phase) => void;
  setCycleDay: (day: number) => void;
}

export const useCycleStore = create<CycleState>((set) => ({
  phase: 'menstrual',
  cycleDay: 3,
  cycleLength: 28,
  daysUntilNext: 5,
  nextPeriodDate: 'Jun 27, 2026',
  setPhase: (phase) => set({ phase }),
  setCycleDay: (cycleDay) => set({ cycleDay }),
}));

// ─── User Store ──────────────────────────────────────────────────
interface UserState {
  name: string;
  xp: number;
  maxXp: number;
  level: number;
  coins: number;
  energy: number;
  waterGlasses: number;
  moodScore: number;
  addXp: (amount: number) => void;
  addCoins: (amount: number) => void;
  setEnergy: (e: number) => void;
  drinkWater: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  name: 'Selam',
  xp: 850,
  maxXp: 1200,
  level: 12,
  coins: 1250,
  energy: 20,
  waterGlasses: 4,
  moodScore: 3,
  addXp: (amount) =>
    set((s) => ({ xp: Math.min(s.xp + amount, s.maxXp) })),
  addCoins: (amount) => set((s) => ({ coins: s.coins + amount })),
  setEnergy: (energy) => set({ energy }),
  drinkWater: () =>
    set((s) => ({ waterGlasses: Math.min(s.waterGlasses + 1, 8) })),
}));

// ─── Character Store ─────────────────────────────────────────────
interface CharacterState {
  mood: string;
  happiness: number;
  hunger: number;
  evolutionUnlocked: Phase[];
  feed: () => void;
  pet: () => void;
}

export const useCharacterStore = create<CharacterState>((set) => ({
  mood: 'tired',
  happiness: 45,
  hunger: 60,
  evolutionUnlocked: ['menstrual', 'follicular', 'luteal'],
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
}));

// ─── Quest Store ─────────────────────────────────────────────────
export interface Quest {
  id: string;
  title: string;
  emoji: string;
  current: number;
  target: number;
  unit: string;
  xp: number;
  completed: boolean;
}

interface QuestState {
  quests: Quest[];
  completeQuest: (id: string) => void;
  incrementQuest: (id: string, amount?: number) => void;
}

const INITIAL_QUESTS: Quest[] = [
  { id: 'water', title: 'Drink 8 glasses of water', emoji: '💧', current: 4, target: 8, unit: '', xp: 20, completed: false },
  { id: 'walk', title: 'Walk for 15 minutes', emoji: '🌿', current: 0, target: 15, unit: ' min', xp: 25, completed: false },
  { id: 'meal', title: "Eat a healthy meal'", emoji: '🥗', current: 1, target: 1, unit: '', xp: 20, completed: true },
  { id: 'sleep', title: 'Sleep for 8 hours', emoji: '🌙', current: 6, target: 8, unit: '', xp: 30, completed: false },
];

export const useQuestStore = create<QuestState>((set) => ({
  quests: INITIAL_QUESTS,
  completeQuest: (id) =>
    set((s) => ({
      quests: s.quests.map((q) =>
        q.id === id ? { ...q, completed: true, current: q.target } : q
      ),
    })),
  incrementQuest: (id, amount = 1) =>
    set((s) => ({
      quests: s.quests.map((q) =>
        q.id === id
          ? { ...q, current: Math.min(q.current + amount, q.target), completed: q.current + amount >= q.target }
          : q
      ),
    })),
}));
