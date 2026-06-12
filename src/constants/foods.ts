import { Phase } from './theme';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  phase: Phase;
  description: string;
  xpReward: number;
  coinReward: number;
}

export const FOOD_ITEMS: FoodItem[] = [
  // Menstrual — iron rich
  { id: 'injera', name: 'Injera', emoji: '🫓', phase: 'menstrual', description: 'Iron-rich staple', xpReward: 10, coinReward: 5 },
  { id: 'shiro', name: 'Shiro', emoji: '🍲', phase: 'menstrual', description: 'Warm comfort stew', xpReward: 15, coinReward: 8 },
  { id: 'doro_wot', name: 'Doro Wot', emoji: '🍗', phase: 'menstrual', description: 'Protein power bowl', xpReward: 20, coinReward: 10 },
  { id: 'dark_chocolate', name: 'Dark Chocolate', emoji: '🍫', phase: 'menstrual', description: 'Mood booster', xpReward: 10, coinReward: 5 },
  { id: 'spinach', name: 'Gomen', emoji: '🥬', phase: 'menstrual', description: 'Iron-packed greens', xpReward: 15, coinReward: 8 },
  // Follicular — fruits & smoothies
  { id: 'mango_smoothie', name: 'Mango Smoothie', emoji: '🥭', phase: 'follicular', description: 'Vitamin boost', xpReward: 15, coinReward: 8 },
  { id: 'papaya', name: 'Papaya', emoji: '🍈', phase: 'follicular', description: 'Digestive helper', xpReward: 10, coinReward: 5 },
  { id: 'avocado_toast', name: 'Avocado Toast', emoji: '🥑', phase: 'follicular', description: 'Healthy fats', xpReward: 15, coinReward: 8 },
  { id: 'fruit_salad', name: 'Fruit Salad', emoji: '🍓', phase: 'follicular', description: 'Rainbow energy', xpReward: 12, coinReward: 6 },
  // Ovulation — high nutrient
  { id: 'salmon', name: 'Salmon', emoji: '🐟', phase: 'ovulation', description: 'Omega-3 queen', xpReward: 25, coinReward: 12 },
  { id: 'quinoa_bowl', name: 'Quinoa Bowl', emoji: '🥗', phase: 'ovulation', description: 'Complete protein', xpReward: 20, coinReward: 10 },
  { id: 'egg_bowl', name: 'Egg Bowl', emoji: '🥚', phase: 'ovulation', description: 'Fertility fuel', xpReward: 20, coinReward: 10 },
  // Luteal — comfort foods
  { id: 'mac_cheese', name: 'Mac & Cheese', emoji: '🧀', phase: 'luteal', description: 'Comfort classic', xpReward: 10, coinReward: 5 },
  { id: 'chai_latte', name: 'Chai Latte', emoji: '☕', phase: 'luteal', description: 'Warm hug in a cup', xpReward: 8, coinReward: 4 },
  { id: 'banana_bread', name: 'Banana Bread', emoji: '🍌', phase: 'luteal', description: 'Magnesium treat', xpReward: 12, coinReward: 6 },
  { id: 'cookies', name: 'Cookies', emoji: '🍪', phase: 'luteal', description: 'No guilt zone', xpReward: 8, coinReward: 4 },
];

export function getFoodsForPhase(phase: Phase): FoodItem[] {
  return FOOD_ITEMS.filter((f) => f.phase === phase);
}

export function getUnlockedFoodsForPhase(phase: Phase, unlockedIds: string[]): FoodItem[] {
  return getFoodsForPhase(phase).filter((f) => unlockedIds.includes(f.id));
}
