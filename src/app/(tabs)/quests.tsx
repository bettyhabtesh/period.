import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions, Image, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown, FadeIn,
  useSharedValue, useAnimatedStyle,
  withSequence, withTiming, withSpring, withRepeat,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useCycleStore, useUserStore } from '../../store';
import { COLORS, PHASES, Phase } from '../../constants/theme';
import { Character } from '../../components/Character';
import { GlassCard } from '../../components/GlassCard';

const { width } = Dimensions.get('window');

const PHASE_FOODS: Record<Phase, { good: FoodItem[]; bad: FoodItem[] }> = {
  menstrual: {
    good: [
      { id: '1', name: 'Injera', emoji: '🫓', effect: '+20 Energy', xp: 25, good: true },
      { id: '2', name: 'Shiro', emoji: '🍲', effect: '+15 Health', xp: 20, good: true },
      { id: '3', name: 'Misir Wot', emoji: '🥘', effect: '+10 Mood', xp: 15, good: true },
      { id: '4', name: 'Spinach', emoji: '🥬', effect: '+25 Energy', xp: 30, good: true },
      { id: '5', name: 'Eggs', emoji: '🥚', effect: '+18 Health', xp: 22, good: true },
    ],
    bad: [
      { id: '6', name: 'Coffee', emoji: '☕', effect: 'Drama +20%', xp: -10, good: false },
      { id: '7', name: 'Chips', emoji: '🍟', effect: '-10 Energy', xp: -15, good: false },
    ],
  },
  follicular: {
    good: [
      { id: '8', name: 'Avocado', emoji: '🥑', effect: '+30 Energy', xp: 35, good: true },
      { id: '9', name: 'Berries', emoji: '🫐', effect: '+20 Mood', xp: 25, good: true },
      { id: '10', name: 'Salmon', emoji: '🐟', effect: '+25 Health', xp: 30, good: true },
      { id: '11', name: 'Lentils', emoji: '🫘', effect: '+15 Energy', xp: 20, good: true },
      { id: '12', name: 'Greens', emoji: '🥗', effect: '+20 Health', xp: 22, good: true },
    ],
    bad: [
      { id: '13', name: 'Soda', emoji: '🥤', effect: '-15 Health', xp: -12, good: false },
      { id: '14', name: 'Candy', emoji: '🍬', effect: 'Drama +10%', xp: -8, good: false },
    ],
  },
  ovulation: {
    good: [
      { id: '15', name: 'Tibs', emoji: '🥩', effect: '+35 Energy', xp: 40, good: true },
      { id: '16', name: 'Kitfo', emoji: '🍖', effect: '+30 Health', xp: 35, good: true },
      { id: '17', name: 'Banana', emoji: '🍌', effect: '+20 Mood', xp: 20, good: true },
      { id: '18', name: 'Nuts', emoji: '🥜', effect: '+25 Energy', xp: 28, good: true },
      { id: '19', name: 'Honey', emoji: '🍯', effect: '+15 Health', xp: 18, good: true },
    ],
    bad: [
      { id: '20', name: 'Alcohol', emoji: '🍺', effect: '-20 Health', xp: -20, good: false },
      { id: '21', name: 'Junk', emoji: '🍕', effect: '-15 Mood', xp: -15, good: false },
    ],
  },
  luteal: {
    good: [
      { id: '22', name: 'Dark Choc', emoji: '🍫', effect: '+20 Mood', xp: 22, good: true },
      { id: '23', name: 'Warm Tea', emoji: '🍵', effect: '+15 Calm', xp: 18, good: true },
      { id: '24', name: 'Oats', emoji: '🥣', effect: '+20 Energy', xp: 20, good: true },
      { id: '25', name: 'Pumpkin', emoji: '🎃', effect: '+18 Health', xp: 20, good: true },
      { id: '26', name: 'Ginger', emoji: '🫚', effect: '+12 Health', xp: 15, good: true },
    ],
    bad: [
      { id: '27', name: 'Salt', emoji: '🧂', effect: 'Bloat +30%', xp: -10, good: false },
      { id: '28', name: 'Sugar', emoji: '🍰', effect: 'Drama +25%', xp: -12, good: false },
    ],
  },
};

interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  effect: string;
  xp: number;
  good: boolean;
}

export default function FoodQuestScreen() {
  const insets = useSafeAreaInsets();
  const { phase: currentPhase } = useCycleStore();
  const [previewPhase, setPreviewPhase] = useState<Phase>(currentPhase);
  const phase = previewPhase;
  const { addXp, addCoins, unlockedFoods, unlockFood } = useUserStore();
  const phaseData = PHASES[phase];

  const [lastFed, setLastFed] = useState<FoodItem | null>(null);
  const [feedResult, setFeedResult] = useState<'good' | 'bad' | null>(null);
  const [selectedFood, setSelectedFood] = useState<string | null>(null);

  const charScale = useSharedValue(1);
  const charWobble = useSharedValue(0);
  const resultOpacity = useSharedValue(0);

  const charStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: charScale.value },
      { rotate: `${charWobble.value}deg` },
    ],
  }));

  const resultStyle = useAnimatedStyle(() => ({
    opacity: resultOpacity.value,
    transform: [{ translateY: resultOpacity.value * -20 + 20 }],
  }));

  const handleFeed = (food: FoodItem) => {
    setLastFed(food);
    setSelectedFood(food.id);
    setFeedResult(food.good ? 'good' : 'bad');

    if (food.good) {
      charScale.value = withSequence(
        withSpring(1.2),
        withSpring(0.9),
        withSpring(1)
      );
      addXp(food.xp);
      addCoins(Math.max(food.xp, 5));
      unlockFood(food.id);
    } else {
      charWobble.value = withSequence(
        withTiming(-10, { duration: 80 }),
        withTiming(10, { duration: 80 }),
        withTiming(-8, { duration: 80 }),
        withTiming(8, { duration: 80 }),
        withTiming(0, { duration: 80 })
      );
    }

    resultOpacity.value = withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(1, { duration: 1400 }),
      withTiming(0, { duration: 400 })
    );

    setTimeout(() => {
      setFeedResult(null);
      setSelectedFood(null);
    }, 2000);
  };

  const foods = PHASE_FOODS[phase];

  return (
    <LinearGradient colors={phaseData.bgGradient as any} style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity><Ionicons name="chevron-back" size={24} color="#fff" /></TouchableOpacity>
          <Text style={styles.title}>Food Quest</Text>
          <View style={styles.coinPill}>
            <Text style={styles.coinEmoji}>🪙</Text>
            <Text style={styles.coinValue}>1,250</Text>
          </View>
        </Animated.View>

        {/* Phase Tabs */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.phaseTabs}>
            {(['menstrual', 'follicular', 'ovulation', 'luteal'] as Phase[]).map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setPreviewPhase(p)}
                style={[
                  styles.phaseTab,
                  { backgroundColor: PHASES[p].color + (phase === p ? 'FF' : '30') },
                  phase === p && styles.phaseTabActive,
                ]}
              >
                <Text style={[styles.phaseTabText, phase !== p && { color: PHASES[p].accentColor }]}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Title */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.heroText}>
          <Text style={styles.heroTitle}>Feed your Queen</Text>
          <Text style={styles.heroSub}>Healthy food = Happy you!</Text>
        </Animated.View>

        {/* Character + Result area */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.charSection}>
          <View style={styles.charRow}>
            {/* Good result */}
            <Animated.View style={[styles.resultCard, styles.resultGood, resultStyle,
              feedResult !== 'good' && { opacity: 0 }
            ]}>
              <Text style={styles.resultTitle}>Great choice!</Text>
              {lastFed && <Text style={styles.resultEffect}>+{lastFed.xp} Energy</Text>}
              {lastFed && <Text style={styles.resultXP}>+{lastFed.xp} XP</Text>}
              <Text style={styles.resultHearts}>💕💕💕</Text>
            </Animated.View>

            <Animated.View style={charStyle}>
              <Character phase={phase} size={160} showSpeech={false} />
            </Animated.View>

            {/* Bad result */}
            <Animated.View style={[styles.resultCard, styles.resultBad, resultStyle,
              feedResult !== 'bad' && { opacity: 0 }
            ]}>
              <Text style={styles.resultTitleBad}>Not the best choice</Text>
              {lastFed && <Text style={styles.resultEffectBad}>{lastFed.effect}</Text>}
              <Text style={styles.resultDrama}>😤</Text>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Food Carousel */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <FlatList
            data={foods.good}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            style={styles.foodList}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => handleFeed(item)}>
                <GlassCard
                  style={[
                    styles.foodCard,
                    selectedFood === item.id && { borderColor: phaseData.color, borderWidth: 2 },
                  ]}
                  borderColor={phaseData.color + '30'}
                  padding={12}
                >
                  <Text style={styles.foodEmoji}>{item.emoji}</Text>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={[styles.foodEffect, { color: phaseData.accentColor }]}>
                    {item.effect}
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            )}
          />
        </Animated.View>

        {/* Phase Food Guide */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <Text style={styles.sectionTitle}>Phase Guide</Text>
          <View style={styles.guideGrid}>
            <GlassCard style={[styles.guideCard, { borderColor: '#38A169' + '50' }]} padding={14}>
              <Text style={styles.guideTitle}>✅ Eat More</Text>
              {foods.good.slice(0, 3).map((f) => (
                <View key={f.id} style={styles.guideRow}>
                  <Text style={styles.guideEmoji}>{f.emoji}</Text>
                  <View>
                    <Text style={styles.guideName}>{f.name}</Text>
                    <Text style={[styles.guideEffect, { color: '#68D391' }]}>{f.effect}</Text>
                  </View>
                </View>
              ))}
            </GlassCard>
            <GlassCard style={[styles.guideCard, { borderColor: '#E53E3E' + '50' }]} padding={14}>
              <Text style={styles.guideTitle}>❌ Avoid</Text>
              {foods.bad.map((f) => (
                <View key={f.id} style={styles.guideRow}>
                  <Text style={styles.guideEmoji}>{f.emoji}</Text>
                  <View>
                    <Text style={styles.guideName}>{f.name}</Text>
                    <Text style={[styles.guideEffect, { color: '#FC8181' }]}>{f.effect}</Text>
                  </View>
                </View>
              ))}
            </GlassCard>
          </View>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: 18 },

  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 16,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  coinPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  coinEmoji: { fontSize: 16 },
  coinValue: { color: COLORS.gold, fontSize: 15, fontWeight: '700' },

  phaseTabs: { paddingLeft: 16 },
  phaseTab: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, marginRight: 8,
  },
  phaseTabActive: {},
  phaseTabText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  heroText: { alignItems: 'center', gap: 4, paddingHorizontal: 16 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  heroSub: { color: COLORS.textMuted, fontSize: 14 },

  charSection: { paddingHorizontal: 16 },
  charRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', minHeight: 180,
  },

  resultCard: {
    flex: 1, borderRadius: 16, padding: 12,
    alignItems: 'center', gap: 4, maxWidth: 130,
  },
  resultGood: { backgroundColor: 'rgba(30,120,50,0.5)', borderWidth: 1, borderColor: '#38A16950' },
  resultBad: { backgroundColor: 'rgba(140,20,20,0.5)', borderWidth: 1, borderColor: '#E53E3E50' },
  resultTitle: { color: '#68D391', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  resultTitleBad: { color: '#FC8181', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  resultEffect: { color: '#fff', fontSize: 13, fontWeight: '600' },
  resultEffectBad: { color: '#FBD38D', fontSize: 12, textAlign: 'center' },
  resultXP: { color: COLORS.gold, fontSize: 13, fontWeight: '700' },
  resultHearts: { fontSize: 16, marginTop: 4 },
  resultDrama: { fontSize: 24, marginTop: 4 },

  foodList: { marginHorizontal: -16 },
  foodCard: { width: 90, alignItems: 'center', gap: 6, borderRadius: 18 },
  foodEmoji: { fontSize: 36 },
  foodName: { color: '#fff', fontSize: 12, fontWeight: '600', textAlign: 'center' },
  foodEffect: { fontSize: 10, textAlign: 'center', fontWeight: '600' },

  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', paddingHorizontal: 16 },
  guideGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  guideCard: { flex: 1, borderRadius: 18, gap: 10 },
  guideTitle: { color: '#fff', fontSize: 14, fontWeight: '700' },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  guideEmoji: { fontSize: 22, width: 30 },
  guideName: { color: '#fff', fontSize: 13, fontWeight: '500' },
  guideEffect: { fontSize: 11 },
});
