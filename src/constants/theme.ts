export type Phase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal';

export const PHASES: Record<Phase, {
  name: string;
  emoji: string;
  color: string;
  accentColor: string;
  bgGradient: string[];
  cardBg: string;
  badge: string;
  days: string;
  mood: string;
  speech: string;
  characterName: string;
}> = {
  menstrual: {
    name: 'Menstrual Phase',
    emoji: '🩸',
    color: '#E53E3E',
    accentColor: '#FF6B6B',
    bgGradient: ['#1A0505', '#2D0808', '#1A0505'],
    cardBg: 'rgba(180, 20, 20, 0.15)',
    badge: 'MENSTRUAL PHASE',
    days: 'Days 1 – 5',
    mood: 'Tired & Cranky',
    speech: 'Please do not perceive me today.',
    characterName: 'Zombie Queen',
  },
  follicular: {
    name: 'Follicular Phase',
    emoji: '🌸',
    color: '#38A169',
    accentColor: '#68D391',
    bgGradient: ['#051A0A', '#0A2D12', '#051A0A'],
    cardBg: 'rgba(20, 120, 60, 0.15)',
    badge: 'FOLLICULAR PHASE',
    days: 'Days 6 – 13',
    mood: 'Rising & Ready',
    speech: "Energy is building. Let's go!",
    characterName: 'Healing Hero',
  },
  ovulation: {
    name: 'Ovulation Phase',
    emoji: '👑',
    color: '#D69E2E',
    accentColor: '#F6E05E',
    bgGradient: ['#1A1205', '#2D1F05', '#1A1205'],
    cardBg: 'rgba(180, 130, 20, 0.15)',
    badge: 'OVULATION PHASE',
    days: 'Day 14',
    mood: 'Queen Mode ON',
    speech: 'I am unstoppable today. 👑',
    characterName: 'Queen Mode',
  },
  luteal: {
    name: 'Luteal Phase',
    emoji: '⚡',
    color: '#805AD5',
    accentColor: '#B794F4',
    bgGradient: ['#0D051A', '#1A0D2D', '#0D051A'],
    cardBg: 'rgba(100, 60, 180, 0.15)',
    badge: 'LUTEAL PHASE',
    days: 'Days 15 – 28',
    mood: 'Moody',
    speech: "Don't test me. I'm warning you.",
    characterName: 'Chaos Queen',
  },
};

export const COLORS = {
  bg: '#0D0A1A',
  bgCard: 'rgba(255,255,255,0.06)',
  bgCardBorder: 'rgba(255,255,255,0.10)',
  text: '#FFFFFF',
  textMuted: 'rgba(255,255,255,0.55)',
  textDim: 'rgba(255,255,255,0.35)',
  gold: '#F6C90E',
  goldDark: '#B8920A',
  pink: '#FF6B9D',
  purple: '#805AD5',
  purpleLight: '#B794F4',
  red: '#E53E3E',
  crimson: '#8B0000',
  rose: '#FF6B6B',
  burgundy: '#4A0E0E',
  softPink: '#FFB3C6',
  green: '#38A169',
};

export const CHARACTER_EVOLUTION = [
  { level: 1, name: 'Tiny Seed', emoji: '🌱' },
  { level: 2, name: 'Blooming Flower', emoji: '🌺' },
  { level: 3, name: 'Moon Spirit', emoji: '🌙' },
  { level: 4, name: 'Queen of Cycles', emoji: '👸' },
  { level: 5, name: 'Legendary Guardian', emoji: '🦋' },
] as const;

export function getCharacterEvolution(characterLevel: number) {
  const idx = Math.min(Math.max(characterLevel - 1, 0), CHARACTER_EVOLUTION.length - 1);
  return CHARACTER_EVOLUTION[idx];
}

export const FONTS = {
  heading: 'System',
  body: 'System',
};

export const ETHIOPIAN_MONTHS = [
  'መስከረም', 'ጥቅምት', 'ህዳር', 'ታህሳስ', 'ጥር', 'የካቲት',
  'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ',
];

export const ETHIOPIAN_DAYS = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'አርብ', 'ቅዳሜ'];
export const ETH_DAYS_SHORT = ['እሑ', 'ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'አርብ', 'ቅዳ'];
