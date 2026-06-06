import React, { useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  FadeInDown,
  FadeIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useCycleStore, useUserStore, useQuestStore } from '../../src/store';
import { COLORS, PHASES } from '../../src/constants/theme';
import { Character } from '../../src/components/Character';
import { GlassCard } from '../../src/components/GlassCard';
import { XPBar } from '../../src/components/XPBar';
import { PhaseBadge } from '../../src/components/PhaseBadge';
import { formatEthiopianDate } from '../../src/utils/ethiopianCalendar';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { phase, cycleDay, cycleLength, daysUntilNext } = useCycleStore();
  const { name, xp, maxXp, level, coins, energy, waterGlasses, moodScore } = useUserStore();
  const { quests, incrementQuest } = useQuestStore();
  const phaseData = PHASES[phase];
  const today = new Date();

  const statCards = [
    { label: 'Days until\nnext period', value: `${daysUntilNext}`, emoji: '📅', color: phaseData.color },
    { label: 'Cycle\nlength', value: `${cycleLength}`, emoji: '🔄', color: COLORS.purpleLight },
    { label: 'Energy\nlevel', value: `${energy}%`, emoji: '⚡', color: '#F6C90E' },
    { label: 'Mood\nscore', value: `${moodScore}/10`, emoji: '😔', color: COLORS.pink },
    { label: 'Glasses\nof water', value: `${waterGlasses}`, emoji: '💧', color: '#63B3ED' },
  ];

  return (
    <LinearGradient
      colors={phaseData.bgGradient as any}
      style={styles.root}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.avatar, { borderColor: phaseData.color }]}>
              <Text style={styles.avatarText}>👸🏾</Text>
            </View>
            <View>
              <Text style={styles.greeting}>
                Selam, {name}! 👑
              </Text>
              <Text style={styles.subGreeting}>You've got this!</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bell}>
            <Ionicons name="notifications-outline" size={22} color="#fff" />
            <View style={styles.bellDot} />
          </TouchableOpacity>
        </Animated.View>

        {/* ── Date Row ── */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.dateRow}>
          <View>
            <Text style={styles.dateEth}>{formatEthiopianDate(today).split(',')[0] + ', ' + (new Date().getFullYear() - 8) + ' E.C'}</Text>
            <Text style={styles.dateEthSub}>Megabit 21, 2016 E.C</Text>
          </View>
          <Ionicons name="repeat-outline" size={18} color={COLORS.textMuted} />
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.dateGreg}>
              {today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>
            <Text style={styles.dateEthSub}>
              {today.toLocaleDateString('en-US', { weekday: 'long' })}
            </Text>
          </View>
        </Animated.View>

        {/* ── Phase Badge ── */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.phaseBadgeRow}>
          <PhaseBadge phase={phase} size="lg" />
          <Text style={[styles.phaseDays, { color: phaseData.accentColor }]}>{phaseData.days}</Text>
        </Animated.View>

        {/* ── Character ── */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.characterArea}>
          <Character phase={phase} size={220} showSpeech />
          <View style={styles.sideStats}>
            <GlassCard style={styles.miniStat} padding={10}>
              <Text style={styles.miniLabel}>Mood</Text>
              <Text style={styles.miniEmoji}>😔</Text>
            </GlassCard>
            <GlassCard style={styles.miniStat} padding={10}>
              <Text style={styles.miniLabel}>Energy</Text>
              <View style={[styles.energyBar, { backgroundColor: 'rgba(255,50,50,0.2)' }]}>
                <View style={[styles.energyFill, { width: `${energy}%`, backgroundColor: '#E53E3E' }]} />
              </View>
              <Text style={[styles.miniValue, { color: '#E53E3E' }]}>{energy}%</Text>
            </GlassCard>
          </View>
        </Animated.View>

        {/* ── XP Bar ── */}
        <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.xpSection}>
          <XPBar xp={xp} maxXp={maxXp} level={level} color={phaseData.accentColor} />
        </Animated.View>

        {/* ── Today's Stats ── */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Stats</Text>
            <TouchableOpacity>
              <Text style={[styles.viewAll, { color: phaseData.accentColor }]}>View all {'>'}</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
            {statCards.map((card, i) => (
              <GlassCard
                key={i}
                style={[styles.statCard, { borderColor: card.color + '40' }]}
                padding={14}
              >
                <Text style={styles.statEmoji}>{card.emoji}</Text>
                <Text style={[styles.statValue, { color: card.color }]}>{card.value}</Text>
                <Text style={styles.statLabel}>{card.label}</Text>
              </GlassCard>
            ))}
          </ScrollView>
        </Animated.View>

        {/* ── Daily Quests ── */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Quests</Text>
            <Text style={styles.resetTimer}>Resets in 10:45:12</Text>
          </View>
          <GlassCard style={styles.questsCard} padding={0}>
            {quests.map((quest, i) => (
              <TouchableOpacity
                key={quest.id}
                onPress={() => incrementQuest(quest.id)}
                style={[
                  styles.questRow,
                  i < quests.length - 1 && styles.questBorder,
                ]}
              >
                <Text style={styles.questEmoji}>{quest.emoji}</Text>
                <View style={styles.questInfo}>
                  <Text style={[styles.questTitle, quest.completed && styles.questDone]}>
                    {quest.title}
                  </Text>
                  <Text style={styles.questProgress}>
                    {quest.current} / {quest.target}{quest.unit}
                  </Text>
                </View>
                <View style={styles.questRight}>
                  <Text style={[styles.questXP, { color: phaseData.accentColor }]}>+{quest.xp} XP</Text>
                  {quest.completed
                    ? <View style={styles.checkCircle}><Text>✓</Text></View>
                    : <Text style={styles.questEmoji2}>😤</Text>
                  }
                </View>
              </TouchableOpacity>
            ))}
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 18 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    borderWidth: 2, backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 22 },
  greeting: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  subGreeting: { color: COLORS.textMuted, fontSize: 13 },
  bell: { position: 'relative', padding: 8 },
  bellDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.red,
  },

  // Date
  dateRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14, padding: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  dateEth: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  dateEthSub: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  dateGreg: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', textAlign: 'right' },

  // Phase
  phaseBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  phaseDays: { fontSize: 14, fontWeight: '600' },

  // Character
  characterArea: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  sideStats: { gap: 12, alignItems: 'center' },
  miniStat: { width: 80, alignItems: 'center', gap: 4, borderRadius: 16 },
  miniLabel: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  miniEmoji: { fontSize: 24 },
  miniValue: { fontSize: 12, fontWeight: '700' },
  energyBar: {
    width: 50, height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 2,
  },
  energyFill: { height: '100%', borderRadius: 4 },

  // XP
  xpSection: {
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },

  // Section
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  viewAll: { fontSize: 13 },
  resetTimer: { color: COLORS.textMuted, fontSize: 12 },

  // Stats
  statsScroll: { marginHorizontal: -16, paddingHorizontal: 16 },
  statCard: {
    width: 100, alignItems: 'center', marginRight: 10, gap: 6, borderRadius: 18,
  },
  statEmoji: { fontSize: 28 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },

  // Quests
  questsCard: { borderRadius: 20, overflow: 'hidden' },
  questRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  questBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)' },
  questEmoji: { fontSize: 22, width: 30 },
  questEmoji2: { fontSize: 18 },
  questInfo: { flex: 1, gap: 2 },
  questTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  questDone: { color: COLORS.textMuted, textDecorationLine: 'line-through' },
  questProgress: { color: COLORS.textMuted, fontSize: 12 },
  questRight: { alignItems: 'flex-end', gap: 4 },
  questXP: { fontSize: 12, fontWeight: '700' },
  checkCircle: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#38A169', alignItems: 'center', justifyContent: 'center',
  },
});
