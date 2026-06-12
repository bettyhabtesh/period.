import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Circle, G, Text as SvgText } from 'react-native-svg';

import { useCycleStore, useUserStore } from '../../store';
import { COLORS, PHASES, Phase } from '../../constants/theme';
import { GlassCard } from '../../components/GlassCard';
import { Character } from '../../components/Character';

const { width } = Dimensions.get('window');

const INSIGHT_TABS = ['Overview', 'Mood', 'Symptoms', 'Trends'];

// Mock mood data for wave chart
const MOOD_DATA = [3, 5, 4, 6, 7, 8, 9, 8, 7, 6, 5, 4, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 2, 3, 4, 3];
const MOOD_EMOJIS = ['😡', '😔', '😐', '🙂', '😊', '😄', '🥳'];

const TOP_SYMPTOMS = [
  { name: 'Cramps', severity: 'Severe', color: '#E53E3E' },
  { name: 'Bloating', severity: 'Moderate', color: '#D69E2E' },
  { name: 'Headache', severity: 'Moderate', color: '#805AD5' },
  { name: 'Fatigue', severity: 'Mild', color: '#38A169' },
];

// Cycle donut chart data
const CYCLE_SEGMENTS = [
  { phase: 'menstrual' as Phase, days: 5, startAngle: 0 },
  { phase: 'follicular' as Phase, days: 8, startAngle: (5 / 28) * 360 },
  { phase: 'ovulation' as Phase, days: 1, startAngle: (13 / 28) * 360 },
  { phase: 'luteal' as Phase, days: 14, startAngle: (14 / 28) * 360 },
];

function polarToCartesian(cx: number, cy: number, r: number, angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y}`;
}

function CycleDonut() {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 80;
  const innerR = 50;

  return (
    <Svg width={size} height={size}>
      {CYCLE_SEGMENTS.map((seg) => {
        const endAngle = seg.startAngle + (seg.days / 28) * 360;
        const outerArcStart = polarToCartesian(cx, cy, outerR, seg.startAngle + 2);
        const outerArcEnd = polarToCartesian(cx, cy, outerR, endAngle - 2);
        const innerArcStart = polarToCartesian(cx, cy, innerR, endAngle - 2);
        const innerArcEnd = polarToCartesian(cx, cy, innerR, seg.startAngle + 2);
        const large = (seg.days / 28) * 360 > 180 ? 1 : 0;
        const path = `M ${outerArcStart.x} ${outerArcStart.y} A ${outerR} ${outerR} 0 ${large} 1 ${outerArcEnd.x} ${outerArcEnd.y} L ${innerArcStart.x} ${innerArcStart.y} A ${innerR} ${innerR} 0 ${large} 0 ${innerArcEnd.x} ${innerArcEnd.y} Z`;
        return (
          <Path
            key={seg.phase}
            d={path}
            fill={PHASES[seg.phase].color}
            opacity={0.9}
          />
        );
      })}
      {/* Center star */}
      <SvgText x={cx} y={cy - 8} textAnchor="middle" fontSize="28">⭐</SvgText>
    </Svg>
  );
}

function MoodWave() {
  const chartWidth = width - 64;
  const chartHeight = 80;
  const points = MOOD_DATA.map((v, i) => ({
    x: (i / (MOOD_DATA.length - 1)) * chartWidth,
    y: chartHeight - (v / 10) * chartHeight,
  }));

  const pathD = points.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const cpx = (prev.x + pt.x) / 2;
    return acc + ` C ${cpx} ${prev.y} ${cpx} ${pt.y} ${pt.x} ${pt.y}`;
  }, '');

  const fillD = pathD + ` L ${points[points.length - 1].x} ${chartHeight} L 0 ${chartHeight} Z`;

  return (
    <Svg width={chartWidth} height={chartHeight + 10}>
      <Path d={fillD} fill="url(#moodGrad)" opacity={0.3} />
      <Path d={pathD} stroke="#68D391" strokeWidth={2.5} fill="none" />
      {/* Mood emojis at key points */}
      {[0, 6, 13, 20, 27].map((i) => (
        <SvgText
          key={i}
          x={points[i]?.x ?? 0}
          y={(points[i]?.y ?? 0) - 8}
          textAnchor="middle"
          fontSize="14"
        >
          {MOOD_EMOJIS[Math.min(Math.floor(MOOD_DATA[i] * 0.7), 6)]}
        </SvgText>
      ))}
    </Svg>
  );
}

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const { phase, cycleLength } = useCycleStore();
  const { streak } = useUserStore();
  const phaseData = PHASES[phase];
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <LinearGradient colors={['#0D0A1A', '#130D2A', '#0D0A1A']} style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity><Ionicons name="chevron-back" size={24} color="#fff" /></TouchableOpacity>
          <Text style={styles.title}>Insights</Text>
          <View style={{ width: 24 }} />
        </Animated.View>

        {/* Tabs */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
            {INSIGHT_TABS.map((tab) => (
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
          </ScrollView>
        </Animated.View>

        {/* Cycle Pattern */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)}>
          <GlassCard style={styles.cycleCard} padding={20}>
            <Text style={styles.cardTitle}>Your Cycle Pattern</Text>
            <Text style={styles.cardSub}>28 Days (Average)</Text>
            <View style={styles.cycleContent}>
              <CycleDonut />
              <View style={styles.cycleLegend}>
                {CYCLE_SEGMENTS.map((seg) => (
                  <View key={seg.phase} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: PHASES[seg.phase].color }]} />
                    <View>
                      <Text style={[styles.legendDays, { color: PHASES[seg.phase].accentColor }]}>
                        {seg.days} {seg.days === 1 ? 'Day' : 'Days'}
                      </Text>
                      <Text style={styles.legendPhase}>
                        {seg.phase.charAt(0).toUpperCase() + seg.phase.slice(1)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Mood Trend */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.moodCard} padding={20}>
            <Text style={styles.cardTitle}>Mood Trend</Text>
            <Text style={styles.cardSub}>This Cycle</Text>
            <View style={styles.moodChart}>
              <MoodWave />
            </View>
            <View style={styles.moodEmojiRow}>
              {['😡', '😔', '😐', '🙂', '😄', '🥳'].map((e) => (
                <Text key={e} style={styles.moodEmojiItem}>{e}</Text>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Top Symptoms */}
        <Animated.View entering={FadeInDown.delay(250).duration(400)}>
          <GlassCard style={styles.symptomsCard} padding={20}>
            <View style={styles.symptomsHeader}>
              <View>
                <Text style={styles.cardTitle}>Top Symptoms</Text>
                <Text style={styles.cardSub}>This Cycle</Text>
              </View>
              <Character phase={phase} size={90} showSpeech={false} />
            </View>
            <View style={styles.symptomsList}>
              {TOP_SYMPTOMS.map((sym) => (
                <View key={sym.name} style={[styles.symptomPill, { backgroundColor: sym.color + '25', borderColor: sym.color + '60' }]}>
                  <View style={[styles.symptomDot, { backgroundColor: sym.color }]} />
                  <Text style={styles.symptomName}>{sym.name}</Text>
                  <Text style={[styles.symptomSev, { color: sym.color }]}>{sym.severity}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Next Period Prediction */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <GlassCard style={[styles.predCard, { borderColor: phaseData.color + '40' }]} padding={20}>
            <Text style={styles.cardTitle}>Next Period Prediction</Text>
            <View style={styles.predContent}>
              <View style={[styles.predDateBox, { backgroundColor: phaseData.color + '20' }]}>
                <Text style={styles.predDateNum}>27</Text>
                <Text style={styles.predDateMonth}>June</Text>
              </View>
              <View style={styles.predInfo}>
                <Text style={styles.predDays}>
                  <Text style={[styles.predDaysNum, { color: phaseData.accentColor }]}>23 days</Text> away
                </Text>
                <Text style={styles.predSub}>Based on your 28-day average</Text>
                <View style={styles.predAccuracy}>
                  <Ionicons name="checkmark-circle" size={14} color="#38A169" />
                  <Text style={styles.predAccText}>87% accuracy rate</Text>
                </View>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Streak Stats */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <View style={styles.streakRow}>
            {[
              { label: 'Tracking Streak', value: `${streak} days`, emoji: '🔥' },
              { label: 'Total Cycles', value: '6 logged', emoji: '📊' },
              { label: 'Avg Length', value: `${cycleLength} days`, emoji: '📅' },
            ].map((s) => (
              <GlassCard key={s.label} style={styles.streakCard} padding={14}>
                <Text style={styles.streakEmoji}>{s.emoji}</Text>
                <Text style={styles.streakValue}>{s.value}</Text>
                <Text style={styles.streakLabel}>{s.label}</Text>
              </GlassCard>
            ))}
          </View>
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

  tabs: { marginHorizontal: -4 },
  tab: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 20, marginHorizontal: 4,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  tabActive: { backgroundColor: COLORS.purple },
  tabText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: '#fff' },

  cardTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cardSub: { color: COLORS.textMuted, fontSize: 12, marginTop: 2, marginBottom: 12 },

  cycleCard: { borderRadius: 22 },
  cycleContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cycleLegend: { gap: 10, flex: 1, paddingLeft: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendDays: { fontSize: 13, fontWeight: '700' },
  legendPhase: { color: COLORS.textMuted, fontSize: 11 },

  moodCard: { borderRadius: 22 },
  moodChart: { marginVertical: 8, marginHorizontal: -4 },
  moodEmojiRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  moodEmojiItem: { fontSize: 18 },

  symptomsCard: { borderRadius: 22 },
  symptomsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  symptomsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  symptomPill: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
  },
  symptomDot: { width: 8, height: 8, borderRadius: 4 },
  symptomName: { color: '#fff', fontSize: 13, fontWeight: '600' },
  symptomSev: { fontSize: 12 },

  predCard: { borderRadius: 22, borderWidth: 1 },
  predContent: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  predDateBox: {
    width: 72, height: 72, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 2,
  },
  predDateNum: { color: '#fff', fontSize: 28, fontWeight: '800' },
  predDateMonth: { color: COLORS.textMuted, fontSize: 12, marginTop: -4 },
  predInfo: { flex: 1, gap: 4 },
  predDays: { color: COLORS.textMuted, fontSize: 15 },
  predDaysNum: { fontWeight: '800', fontSize: 18 },
  predSub: { color: COLORS.textMuted, fontSize: 12 },
  predAccuracy: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  predAccText: { color: '#68D391', fontSize: 12, fontWeight: '600' },

  streakRow: { flexDirection: 'row', gap: 10 },
  streakCard: { flex: 1, borderRadius: 18, alignItems: 'center', gap: 4 },
  streakEmoji: { fontSize: 26 },
  streakValue: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  streakLabel: { color: COLORS.textMuted, fontSize: 11, textAlign: 'center' },
});
