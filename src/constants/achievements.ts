export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  coinReward: number;
  xpReward: number;
  condition: 'first_log' | 'streak_7' | 'streak_14' | 'streak_30' | 'streak_90' | 'cycle_master' | 'ovulation_expert' | 'moon_queen' | 'water_warrior' | 'healthy_queen';
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_log', title: 'First Period Logged', description: 'Logged your first period day', emoji: '🩸', coinReward: 25, xpReward: 50, condition: 'first_log' },
  { id: 'streak_7', title: '7-Day Streak', description: 'Opened the app 7 days in a row', emoji: '🔥', coinReward: 50, xpReward: 100, condition: 'streak_7' },
  { id: 'streak_14', title: 'Fortnight Warrior', description: '14-day streak achieved', emoji: '7️⃣', coinReward: 75, xpReward: 150, condition: 'streak_14' },
  { id: 'streak_30', title: 'Moon Devotee', description: '30-day streak — exclusive outfit unlocked', emoji: '🌙', coinReward: 100, xpReward: 300, condition: 'streak_30' },
  { id: 'streak_90', title: 'Legendary Guardian', description: '90-day streak — legendary outfit unlocked', emoji: '👑', coinReward: 500, xpReward: 1000, condition: 'streak_90' },
  { id: 'cycle_master', title: 'Cycle Master', description: 'Tracked 3 complete cycles', emoji: '🔄', coinReward: 100, xpReward: 200, condition: 'cycle_master' },
  { id: 'ovulation_expert', title: 'Ovulation Expert', description: 'Logged 5 ovulation days', emoji: '✨', coinReward: 75, xpReward: 150, condition: 'ovulation_expert' },
  { id: 'moon_queen', title: 'Moon Queen', description: 'Reached level 10', emoji: '🌕', coinReward: 200, xpReward: 500, condition: 'moon_queen' },
  { id: 'water_warrior', title: 'Water Warrior', description: 'Drank 8 glasses in one day', emoji: '💧', coinReward: 30, xpReward: 50, condition: 'water_warrior' },
  { id: 'healthy_queen', title: 'Healthy Queen', description: 'Completed all daily quests', emoji: '🥗', coinReward: 40, xpReward: 75, condition: 'healthy_queen' },
];

export const STREAK_REWARDS = {
  7: { coins: 50, badge: 'streak_7' },
  14: { coins: 75, badge: 'streak_14' },
  30: { coins: 100, outfit: 'moon_devotee_dress' },
  90: { coins: 500, outfit: 'legendary_guardian_cape' },
} as const;
