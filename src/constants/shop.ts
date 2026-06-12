import { Phase } from './theme';

export type ShopCategory = 'dresses' | 'hairstyles' | 'accessories' | 'backgrounds' | 'skins';

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  category: ShopCategory;
  price: number;
  phase?: Phase;
  levelRequired: number;
  description: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'crimson_gown', name: 'Crimson Gown', emoji: '👗', category: 'dresses', price: 200, phase: 'menstrual', levelRequired: 1, description: 'Flow like the Red Moon' },
  { id: 'spring_bloom_dress', name: 'Spring Bloom Dress', emoji: '🌸', category: 'dresses', price: 250, phase: 'follicular', levelRequired: 3, description: 'Petals follow you everywhere' },
  { id: 'golden_crown_gown', name: 'Golden Crown Gown', emoji: '👑', category: 'dresses', price: 400, phase: 'ovulation', levelRequired: 5, description: 'For queens only' },
  { id: 'storm_cloak', name: 'Storm Cloak', emoji: '⛈️', category: 'dresses', price: 300, phase: 'luteal', levelRequired: 4, description: 'Weather the storm in style' },
  { id: 'moon_devotee_dress', name: 'Moon Devotee Dress', emoji: '🌙', category: 'dresses', price: 0, levelRequired: 1, description: '30-day streak reward' },
  { id: 'legendary_guardian_cape', name: 'Legendary Guardian Cape', emoji: '🦋', category: 'dresses', price: 0, levelRequired: 1, description: '90-day streak reward' },
  { id: 'braided_crown', name: 'Braided Crown', emoji: '💇🏾‍♀️', category: 'hairstyles', price: 150, levelRequired: 2, description: 'Ethiopian-inspired braids' },
  { id: 'moon_waves', name: 'Moon Waves', emoji: '🌊', category: 'hairstyles', price: 180, levelRequired: 4, description: 'Flowing lunar locks' },
  { id: 'rose_crown', name: 'Rose Crown', emoji: '🌹', category: 'accessories', price: 120, levelRequired: 2, description: 'Crimson Kingdom accessory' },
  { id: 'golden_egg_pendant', name: 'Golden Egg Pendant', emoji: '🥚', category: 'accessories', price: 200, levelRequired: 5, description: 'Ovulation trophy' },
  { id: 'crimson_kingdom_bg', name: 'Crimson Kingdom', emoji: '🏰', category: 'backgrounds', price: 300, levelRequired: 3, description: 'Menstrual phase backdrop' },
  { id: 'spring_garden_bg', name: 'Spring Garden', emoji: '🌻', category: 'backgrounds', price: 300, levelRequired: 3, description: 'Follicular paradise' },
  { id: 'egg_throne_bg', name: 'Egg Throne Room', emoji: '🪑', category: 'backgrounds', price: 400, levelRequired: 5, description: 'Ovulation palace' },
  { id: 'storm_castle_bg', name: 'Storm Castle', emoji: '🏯', category: 'backgrounds', price: 300, levelRequired: 4, description: 'Luteal fortress' },
  { id: 'seed_skin', name: 'Tiny Seed', emoji: '🌱', category: 'skins', price: 0, levelRequired: 1, description: 'Level 1 evolution form' },
  { id: 'flower_skin', name: 'Blooming Flower', emoji: '🌺', category: 'skins', price: 100, levelRequired: 3, description: 'Level 2 evolution form' },
  { id: 'moon_spirit_skin', name: 'Moon Spirit', emoji: '🌙', category: 'skins', price: 250, levelRequired: 7, description: 'Level 3 evolution form' },
  { id: 'cycle_queen_skin', name: 'Queen of Cycles', emoji: '👸', category: 'skins', price: 400, levelRequired: 10, description: 'Level 4 evolution form' },
  { id: 'guardian_skin', name: 'Legendary Guardian', emoji: '🦋', category: 'skins', price: 0, levelRequired: 15, description: 'Level 5 evolution form' },
];
