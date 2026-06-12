import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { COLORS, PHASES, Phase } from '../../constants/theme';
import { useCycleStore, useUserStore } from '../../store';
import { generateMonthPredictions } from '../../services/phaseEngine';
import { gregorianToEthiopian, ETH_MONTH_NAMES } from '../../utils/ethiopianCalendar';
import { PhaseEffects } from '../../components/effects/PhaseEffects';

const { width } = Dimensions.get('window');
const DAY_SIZE = Math.floor((width - 32 - 12) / 7);

const PHASE_ICONS: Record<Phase, string> = {
  menstrual: '🩸',
  follicular: '🌸',
  ovulation: '👑',
  luteal: '☁️',
};

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { lastPeriodDate, averagePeriodLength, averageCycleLength, phase } = useCycleStore();
  const { calendarPreference, setProfile } = useUserStore();
  const calendarType = calendarPreference;

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const predictions = useMemo(
    () => generateMonthPredictions(
      { lastPeriodDate, averagePeriodLength, averageCycleLength },
      viewYear,
      viewMonth
    ),
    [lastPeriodDate, averagePeriodLength, averageCycleLength, viewYear, viewMonth]
  );

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const eth = gregorianToEthiopian(new Date(viewYear, viewMonth, 15));

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthName = new Date(viewYear, viewMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const DAY_LABELS = calendarType === 'ethiopian'
    ? ['ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'አርብ', 'ቅዳ', 'እሑ']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11); }
    else setViewMonth(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0); }
    else setViewMonth(viewMonth + 1);
  };

  const toIso = (day: number) => {
    const y = viewYear;
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const isToday = (day: number) =>
    day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  const phaseData = PHASES[phase];

  return (
    <LinearGradient colors={phaseData.bgGradient as any} style={styles.root}>
      <PhaseEffects phase={phase} intensity="low" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <Text style={styles.title}>Calendar 📅</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.toggle}>
          {(['ethiopian', 'gregorian'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setProfile({ calendarPreference: t })}
              style={[styles.toggleBtn, calendarType === t && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, calendarType === t && styles.toggleTextActive]}>
                {t === 'ethiopian' ? '🇪🇹 Ethiopian' : '📅 Gregorian'}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth}>
            <Ionicons name="chevron-back" size={20} color="#fff" />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.monthTitle}>
              {calendarType === 'ethiopian'
                ? `${ETH_MONTH_NAMES[eth.month - 1]} ${eth.year}`
                : monthName}
            </Text>
            <Text style={styles.monthSub}>
              {calendarType === 'ethiopian' ? 'Ethiopian Calendar' : 'Gregorian Calendar'}
            </Text>
          </View>
          <TouchableOpacity onPress={nextMonth}>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.dayLabels}>
          {DAY_LABELS.map((d) => (
            <View key={d} style={[styles.dayLabelCell, { width: DAY_SIZE }]}>
              <Text style={styles.dayLabelText}>{d}</Text>
            </View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.grid}>
          {cells.map((day, i) => {
            if (!day) return <View key={`empty-${i}`} style={[styles.dayCell, { width: DAY_SIZE, height: DAY_SIZE }]} />;
            const prediction = predictions.get(day);
            const phaseKey = prediction?.phase;
            const todayMark = isToday(day);
            return (
              <TouchableOpacity
                key={day}
                onPress={() => router.push(`/day/${toIso(day)}`)}
                style={[styles.dayCell, { width: DAY_SIZE, height: DAY_SIZE }]}
              >
                {phaseKey ? (
                  <View style={[
                    styles.dayFilled,
                    { backgroundColor: PHASES[phaseKey].color + '50', width: DAY_SIZE - 4, height: DAY_SIZE - 4 },
                    todayMark && styles.todayCircle,
                  ]}>
                    <Text style={styles.dayNum}>{day}</Text>
                    <Text style={styles.phaseIcon}>{PHASE_ICONS[phaseKey]}</Text>
                    {prediction?.isOvulationDay && <Text style={styles.ovulationStar}>✨</Text>}
                  </View>
                ) : (
                  <View style={[styles.dayEmpty, todayMark && styles.todayCircle]}>
                    <Text style={[styles.dayNum, todayMark && { color: COLORS.gold }]}>{day}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        <View style={styles.legend}>
          {(Object.entries(PHASES) as [Phase, typeof PHASES.menstrual][]).map(([key, p]) => (
            <View key={key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: p.color }]} />
              <Text style={styles.legendText}>{p.emoji} {key}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.tapHint}>Tap any day to log mood, symptoms & more</Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  header: { alignItems: 'center' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  toggle: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 30, padding: 4,
  },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 26 },
  toggleActive: { backgroundColor: COLORS.pink },
  toggleText: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  toggleTextActive: { color: '#fff' },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  monthTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  monthSub: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  dayLabels: { flexDirection: 'row', justifyContent: 'space-around' },
  dayLabelCell: { alignItems: 'center' },
  dayLabelText: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  dayCell: { alignItems: 'center', justifyContent: 'center' },
  dayFilled: { borderRadius: DAY_SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  dayEmpty: { width: DAY_SIZE - 4, height: DAY_SIZE - 4, alignItems: 'center', justifyContent: 'center', borderRadius: (DAY_SIZE - 4) / 2 },
  todayCircle: { borderWidth: 2, borderColor: COLORS.gold },
  dayNum: { color: '#fff', fontSize: 13, fontWeight: '600' },
  phaseIcon: { fontSize: 9, marginTop: -1 },
  ovulationStar: { fontSize: 8, position: 'absolute', top: 2, right: 4 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingVertical: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: COLORS.textMuted, fontSize: 11 },
  tapHint: { color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
});
