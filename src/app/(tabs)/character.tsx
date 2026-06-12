import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown, FadeIn,
  useSharedValue, useAnimatedStyle,
  withSequence, withTiming, withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useRouter } from 'expo-router';
import { useCycleStore, useUserStore, useCharacterStore } from '../../store';
import { COLORS, PHASES, Phase, CHARACTER_EVOLUTION, getCharacterEvolution } from '../../constants/theme';
import { ACHIEVEMENTS } from '../../constants/achievements';
import { Character } from '../../components/Character';
import { GlassCard } from '../../components/GlassCard';
import { XPBar } from '../../components/XPBar';

const { width } = Dimensions.get('window');

const EVOLUTION_PHASES: Phase[] = ['menstrual', 'follicular', 'ovulation', 'luteal'];
const EVOLUTION_LABELS: Record<Phase, string> = {
  menstrual: 'Zombie Queen',
  follicular: 'Healing Hero',
  ovulation: 'Queen Mode',
  luteal: 'Chaos Queen',
};

const OUTFIT_TABS = ['Badges', 'Outfits', 'Skins', 'Items'];

export default function CharacterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { phase } = useCycleStore();
  const { xp, maxXp, level, coins, achievements, characterLevel, streak } = useUserStore();
  const evolution = getCharacterEvolution(characterLevel);
  const { mood, happiness, hunger, feed, pet } = useCharacterStore();
  const phaseData = PHASES[phase];

  const [activeTab, setActiveTab] = useState('Badges');
  const [feedAnim, setFeedAnim] = useState(false);

  const scale = useSharedValue(1);

  const handleFeed = () => {
    feed();
    scale.value = withSequence(
      withSpring(1.15),
      withTiming(1, { duration: 300 })
    );
    setFeedAnim(true);
    setTimeout(() => setFeedAnim(false), 1000);
  };

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <LinearGradient colors={['#0D0A1A', '#1A0D2D', '#0D0A1A']} style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity><Ionicons name="chevron-back" size={24} color="#fff" /></TouchableOpacity>
          <Text style={styles.title}>My Character</Text>
          <View style={{ width: 24 }} />
        </Animated.View>

        {/* Character Info */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <GlassCard style={styles.characterCard} borderColor={phaseData.color + '40'}>
            <View style={styles.charTop}>
              <View style={styles.charInfo}>
                <Text style={styles.charName}>Zemzem 👑</Text>
                <Text style={[styles.charTitle, { color: phaseData.accentColor }]}>
                  {evolution.emoji} {evolution.name}
                </Text>
                <Text style={styles.streakText}>🔥 {streak} day streak</Text>
                <View style={[styles.levelPill, { backgroundColor: phaseData.color + '30', borderColor: phaseData.color + '60' }]}>
                  <Text style={[styles.levelPillText, { color: phaseData.accentColor }]}>Level {level}</Text>
                </View>
                <View style={styles.xpRow}>
                  <Text style={styles.xpText}>{xp} / {maxXp} XP</Text>
                </View>
                <View style={styles.xpTrack}>
                  <View style={[styles.xpFill, {
                    width: `${(xp / maxXp) * 100}%` as any,
                    backgroundColor: phaseData.color,
                  }]} />
                </View>
              </View>
              <Animated.View style={bounceStyle}>
                <Character phase={phase} size={160} showSpeech={false} showEvolution />
                {feedAnim && (
                  <Animated.View entering={FadeIn} style={styles.feedPop}>
                    <Text style={styles.feedPopText}>+10 💕</Text>
                  </Animated.View>
                )}
              </Animated.View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              {[
                { label: 'Mood', value: 'Moody', emoji: '😤' },
                { label: 'Energy', value: '40%', emoji: '⚡' },
                { label: 'Health', value: '75%', emoji: '❤️' },
              ].map((s) => (
                <View key={s.label} style={styles.statBox}>
                  <Text style={styles.statBoxLabel}>{s.label}</Text>
                  <Text style={styles.statBoxEmoji}>{s.emoji}</Text>
                  <Text style={styles.statBoxValue}>{s.value}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Character Evolution */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionTitle}>Character Evolution</Text>
          <GlassCard style={styles.evolutionCard} padding={16}>
            <View style={styles.evolutionRow}>
              {EVOLUTION_PHASES.map((p, i) => (
                <View key={p} style={styles.evoItem}>
                  <View style={[
                    styles.evoCircle,
                    { borderColor: PHASES[p].color + '80' },
                    phase === p && { borderColor: PHASES[p].color, borderWidth: 3 },
                  ]}>
                    <Character phase={p} size={56} showSpeech={false} />
                  </View>
                  <Text style={[styles.evoLabel, phase === p && { color: PHASES[p].accentColor }]}>
                    {EVOLUTION_LABELS[p].split(' ')[0]}
                  </Text>
                </View>
              ))}
            </View>
            {/* Evolution progress bar */}
            <View style={styles.evoProgress}>
              <View style={[styles.evoProgressFill, { width: '60%', backgroundColor: phaseData.color }]} />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Actions */}
        <Animated.View entering={FadeInDown.delay(250).duration(400)}>
          <View style={styles.actionsRow}>
            {[
              { label: 'Shop', emoji: '👗', onPress: () => router.push('/shop') },
              { label: 'Feed', emoji: '🍲', onPress: handleFeed },
              { label: 'Quests', emoji: '⭐', onPress: () => router.push('/(tabs)/quests') },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                onPress={action.onPress}
                style={styles.actionBtn}
              >
                <GlassCard style={styles.actionCard} padding={14} borderColor={phaseData.color + '40'}>
                  <Text style={styles.actionEmoji}>{action.emoji}</Text>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Achievements */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            <TouchableOpacity>
              <Text style={[styles.viewAll, { color: phaseData.accentColor }]}>View all {'>'}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.achievementsGrid}>
            {ACHIEVEMENTS.map((a) => {
              const unlocked = achievements.includes(a.id);
              return (
                <View key={a.id} style={[styles.achieveBadge, !unlocked && styles.achieveLocked]}>
                  <Text style={styles.achieveEmoji}>{unlocked ? a.emoji : '🔒'}</Text>
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Rewards & Badges */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rewards & Badges</Text>
            <View style={styles.coinPill}>
              <Text style={styles.coinEmoji}>🪙</Text>
              <Text style={styles.coinValue}>{coins}</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {OUTFIT_TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.badgeGrid}>
            {ACHIEVEMENTS.map((a) => {
              const unlocked = achievements.includes(a.id);
              return (
                <GlassCard
                  key={a.id}
                  style={styles.badgeCard}
                  padding={12}
                  borderColor={unlocked ? phaseData.color + '40' : 'rgba(255,255,255,0.06)'}
                >
                  <Text style={styles.badgeEmoji}>{unlocked ? a.emoji : '🔒'}</Text>
                  <Text style={styles.badgeLabel}>{a.title}</Text>
                </GlassCard>
              );
            })}
          </View>
        </Animated.View>

        {/* Language & Calendar Settings */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Text style={styles.sectionTitle}>Language & Calendar</Text>
          <GlassCard style={styles.settingsCard} padding={16}>
            <Text style={styles.settingLabel}>Language</Text>
            <View style={styles.settingRow}>
              <View style={[styles.settingOption, styles.settingSelected]}>
                <Text style={styles.settingOptionText}>🇪🇹 አማርኛ</Text>
              </View>
              <View style={[styles.settingOption, styles.settingSelectedAlt]}>
                <Text style={styles.settingOptionText}>English</Text>
                <Ionicons name="checkmark" size={16} color={COLORS.purpleLight} />
              </View>
            </View>
            <Text style={[styles.settingLabel, { marginTop: 12 }]}>Calendar</Text>
            <View style={styles.calendarOptions}>
              {[
                { label: 'Ethiopian Calendar', sub: '(Primary)', checked: true },
                { label: 'Gregorian Calendar', sub: '(Secondary)', checked: false },
              ].map((opt) => (
                <View key={opt.label} style={styles.calendarOption}>
                  <View style={styles.calendarOptionLeft}>
                    {opt.checked && <Ionicons name="checkmark-circle" size={20} color={COLORS.purpleLight} />}
                    {!opt.checked && <View style={styles.calendarCircle} />}
                    <View>
                      <Text style={styles.calendarOptionLabel}>{opt.label}</Text>
                      <Text style={styles.calendarOptionSub}>{opt.sub}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },

  characterCard: { borderRadius: 24, gap: 16 },
  charTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  charInfo: { flex: 1, gap: 8, paddingTop: 8 },
  charName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  charTitle: { fontSize: 14, fontWeight: '600' },
  streakText: { color: COLORS.gold, fontSize: 12, fontWeight: '700', marginTop: 4 },
  levelPill: {
    alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 20, borderWidth: 1,
  },
  levelPillText: { fontSize: 13, fontWeight: '700' },
  xpRow: { marginTop: 4 },
  xpText: { color: COLORS.textMuted, fontSize: 12 },
  xpTrack: {
    height: 8, backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8, overflow: 'hidden', marginTop: 4,
  },
  xpFill: { height: '100%', borderRadius: 8 },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)',
  },
  statBox: { alignItems: 'center', gap: 4 },
  statBoxLabel: { color: COLORS.textMuted, fontSize: 12 },
  statBoxEmoji: { fontSize: 22 },
  statBoxValue: { color: '#fff', fontSize: 13, fontWeight: '600' },

  feedPop: {
    position: 'absolute', top: -20, right: 0,
    backgroundColor: 'rgba(255,100,150,0.9)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12,
  },
  feedPopText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  viewAll: { fontSize: 13 },

  evolutionCard: { borderRadius: 20 },
  evolutionRow: { flexDirection: 'row', justifyContent: 'space-around' },
  evoItem: { alignItems: 'center', gap: 6 },
  evoCircle: {
    width: 70, height: 70, borderRadius: 35,
    borderWidth: 2, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center', justifyContent: 'center',
  },
  evoLabel: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
  evoProgress: {
    height: 4, backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4, overflow: 'hidden', marginTop: 12,
  },
  evoProgressFill: { height: '100%', borderRadius: 4 },

  actionsRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1 },
  actionCard: { borderRadius: 18, alignItems: 'center', gap: 6 },
  actionEmoji: { fontSize: 28 },
  actionLabel: { color: '#fff', fontSize: 13, fontWeight: '600' },

  achievementsGrid: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  achieveBadge: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  achieveLocked: { opacity: 0.4 },
  achieveEmoji: { fontSize: 24 },

  coinPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  coinEmoji: { fontSize: 16 },
  coinValue: { color: COLORS.gold, fontSize: 15, fontWeight: '700' },

  tabs: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24, padding: 4, marginBottom: 14,
  },
  tab: { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 20 },
  tabActive: { backgroundColor: COLORS.purple },
  tabText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: '#fff' },

  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: (width - 32 - 30) / 4,
    borderRadius: 16, alignItems: 'center', gap: 4,
  },
  badgeEmoji: { fontSize: 24 },
  badgeLabel: { color: COLORS.textMuted, fontSize: 10, textAlign: 'center', lineHeight: 14 },

  settingsCard: { borderRadius: 20, gap: 10 },
  settingLabel: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  settingRow: { flexDirection: 'row', gap: 8 },
  settingOption: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  settingSelected: {},
  settingSelectedAlt: { borderColor: COLORS.purpleLight + '60' },
  settingOptionText: { color: '#fff', fontSize: 14 },
  calendarOptions: { gap: 10 },
  calendarOption: {},
  calendarOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  calendarCircle: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
  },
  calendarOptionLabel: { color: '#fff', fontSize: 14, fontWeight: '500' },
  calendarOptionSub: { color: COLORS.textMuted, fontSize: 12 },
});
