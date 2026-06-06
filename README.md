# 🌙 Zemzem — Gamified Period Tracker

A gamified period tracker for Ethiopian women. Built like Duolingo + Tamagotchi.

## 📁 Project Structure

```
zemzem/
├── app/
│   ├── _layout.tsx          # Root layout (SafeArea, StatusBar)
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar navigation
│       ├── index.tsx        # 🏠 Home Screen
│       ├── calendar.tsx     # 📅 Calendar Screen
│       ├── character.tsx    # 👑 Character Screen
│       ├── quests.tsx       # 🍲 Food Quest Screen
│       └── insights.tsx     # 📊 Insights Screen
├── assets/
│   ├── menstrual.png        # Zombie Queen character
│   ├── follicular.png       # Healing Hero character
│   ├── ovulation.png        # Queen Mode character
│   └── luteal.png           # Chaos Queen character
├── src/
│   ├── components/
│   │   ├── Character.tsx    # Animated phase-based character
│   │   ├── GlassCard.tsx    # Glassmorphism card
│   │   ├── XPBar.tsx        # Animated XP progress bar
│   │   └── PhaseBadge.tsx   # Phase indicator badge
│   ├── constants/
│   │   └── theme.ts         # Colors, phases, typography
│   ├── store/
│   │   └── index.ts         # Zustand stores (cycle, user, character, quests)
│   └── utils/
│       └── ethiopianCalendar.ts  # Ethiopian ↔ Gregorian conversion
```

## 🚀 Setup

```bash
# Install dependencies
npm install

# Start Expo
npx expo start

# Run on iOS
npx expo start --ios

# Run on Android
npx expo start --android
```

## 📦 Dependencies

| Package | Purpose |
|---|---|
| `expo-router` | File-based navigation |
| `expo-linear-gradient` | Phase background gradients |
| `react-native-reanimated` | Floating character, feed animations |
| `react-native-svg` | Cycle donut chart, mood wave |
| `zustand` | State management |
| `@expo/vector-icons` | Ionicons throughout |

## 🎭 Phases & Characters

| Phase | Character | Colors | Days |
|---|---|---|---|
| Menstrual | Zombie Queen 🩸 | Deep red | 1–5 |
| Follicular | Healing Hero 🌸 | Forest green | 6–13 |
| Ovulation | Queen Mode 👑 | Gold | Day 14 |
| Luteal | Chaos Queen ⚡ | Deep purple | 15–28 |

## 🔧 Customization

- **Switch cycle phase**: In `src/store/index.ts`, change the initial `phase` value
- **Add food items**: Edit `PHASE_FOODS` in `app/(tabs)/quests.tsx`
- **Change character**: Replace PNG files in `assets/` folder
- **Theme colors**: Edit `PHASES` and `COLORS` in `src/constants/theme.ts`

## 🌟 Features

- ✅ Phase-adaptive backgrounds (4 unique gradient themes)
- ✅ Animated floating character (float + bounce)
- ✅ Ethiopian ↔ Gregorian calendar conversion
- ✅ Daily quest system with XP rewards
- ✅ Food quest with good/bad food reactions
- ✅ Cycle donut visualization
- ✅ Mood wave chart (SVG)
- ✅ Tamagotchi feed/pet interactions
- ✅ Character evolution gallery
- ✅ Achievement badges system
- ✅ Glassmorphism UI throughout
- ✅ Zustand state (cycle, user, character, quests)
