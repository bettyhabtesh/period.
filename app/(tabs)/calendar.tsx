import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, PHASES, Phase } from '../../src/constants/theme';
import { GlassCard } from '../../src/components/GlassCard';
import { gregorianToEthiopian, ETH_MONTH_NAMES } from '../../src/utils/ethiopianCalendar';

const { width } = Dimensions.get('window');
const DAY_SIZE = Math.floor((width - 32 - 12) / 7);

// Mock cycle data: day -> phase
const CYCLE_MAP: Record<number, Phase> = {
  1: 'menstrual', 2: 'menstrual', 3: 'menstrual', 4: 'menstrual', 5: 'menstrual',
  6: 'follicular', 7: 'follicular', 8: 'follicular',
  9: 'follicular', 10: 'follicular', 11: 'follicular', 12: 'follicular', 13: 'follicular',
  14: 'ovulation',
  15: 'luteal', 16: 'luteal', 17: 'luteal', 18: 'luteal', 19: 'luteal',
  20: 'luteal', 21: 'luteal', 22: 'luteal', 23: 'luteal', 24: 'luteal',
  25: 'luteal', 26: 'luteal', 27: 'luteal', 28: 'luteal',
};

const PHASE_ICONS: Record<Phase, string> = {
  menstrual: '🩸',
  follicular: '🌸',
  ovulation: '👑',
  luteal: '☁️',
};

const DETAIL_MOCK = {
  mood: 'Tired & Cranky',
  symptoms: 'Cramps, Headache, Bloating',
  notes: 'Heavy flow today. Need rest.',
  food: 'Shiro, Injera, Warm tea',
  phase: 'menstrual' as Phase,
};

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const [calendarType, setCalendarType] = useState<'ethiopian' | 'gregorian'>('ethiopian');
  const [selectedDay, setSelectedDay] = useState<number | null>(21);
  const today = new Date();
  const eth = gregorianToEthiopian(today);

  // Build calendar grid for current month (using May 2024 as reference matching UI)
  const year = 2024;
  const month = 4; // May
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const ethMonthName = ETH_MONTH_NAMES[eth.month - 1];

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const DAY_LABELS = ['ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'አርብ', 'ቅዳ', 'እሑ'];

  return (
    <LinearGradient colors={['#0D0A1A', '#130D2A', '#0D0A1A']} style={styles.root}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity><Ionicons name="chevron-back" size={24} color="#fff" /></TouchableOpacity>
          <Text style={styles.title}>Calendar</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="list-outline" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="calendar-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Toggle */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.toggle}>
          {(['ethiopian', 'gregorian'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setCalendarType(t)}
              style={[styles.toggleBtn, calendarType === t && styles.toggleActive]}
            >
              <Text style={[styles.toggleText, calendarType === t && styles.toggleTextActive]}>
                {t === 'ethiopian' ? 'Ethiopian' : 'Gregorian'}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Month Nav */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.monthNav}>
          <TouchableOpacity><Ionicons name="chevron-back" size={20} color="#fff" /></TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.monthTitle}>
              {calendarType === 'ethiopian' ? `መጋቢት 2016` : 'May 2024'}
            </Text>
            <Text style={styles.monthSub}>
              {calendarType === 'ethiopian' ? 'Megabit 2016 E.C' : 'Gregorian Calendar'}
            </Text>
          </View>
          <TouchableOpacity><Ionicons name="chevron-forward" size={20} color="#fff" /></TouchableOpacity>
        </Animated.View>

        {/* Day Labels */}
        <View style={styles.dayLabels}>
          {DAY_LABELS.map((d) => (
            <View key={d} style={[styles.dayLabelCell, { width: DAY_SIZE }]}>
              <Text style={styles.dayLabelText}>{d}</Text>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.grid}>
          {cells.map((day, i) => {
            if (!day) return <View key={`empty-${i}`} style={[styles.dayCell, { width: DAY_SIZE, height: DAY_SIZE }]} />;
            const phase = CYCLE_MAP[day];
            const isSelected = day === selectedDay;
            const isToday = day === 29;
            return (
              <TouchableOpacity
                key={day}
                onPress={() => setSelectedDay(day)}
                style={[styles.dayCell, { width: DAY_SIZE, height: DAY_SIZE }]}
              >
                {phase ? (
                  <View style={[
                    styles.dayFilled,
                    { backgroundColor: PHASES[phase].color + (isSelected ? 'FF' : '40'), width: DAY_SIZE - 4, height: DAY_SIZE - 4 },
                    isSelected && styles.daySelected,
                  ]}>
                    <Text style={[styles.dayNum, phase && { color: '#fff' }]}>{day}</Text>
                    <Text style={styles.phaseIcon}>{PHASE_ICONS[phase]}</Text>
                  </View>
                ) : (
                  <View style={[
                    styles.dayEmpty,
                    isSelected && { borderColor: COLORS.purpleLight, borderWidth: 2 },
                    isToday && styles.todayCircle,
                  ]}>
                    <Text style={[styles.dayNum, isToday && { color: COLORS.gold }]}>{day}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* Legend */}
        <View style={styles.legend}>
          {(Object.entries(PHASES) as [Phase, any][]).map(([key, p]) => (
            <View key={key} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: p.color }]} />
              <Text style={styles.legendText}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Text>
            </View>
          ))}
        </View>

        {/* Selected Day Detail */}
        {selectedDay && (
          <Animated.View entering={FadeInDown.duration(400)}>
            <GlassCard style={styles.detailCard} borderColor="rgba(255,255,255,0.12)">
              <View style={styles.detailHeader}>
                <View>
                  <Text style={styles.detailDate}>May {selectedDay}, 2024</Text>
                  <Text style={styles.detailEth}>Megabit 21, 2016</Text>
                </View>
                <TouchableOpacity style={styles.editBtn}>
                  <Ionicons name="pencil" size={16} color={COLORS.purpleLight} />
                </TouchableOpacity>
              </View>
              <View style={styles.detailGrid}>
                {[
                  { label: 'Mood', value: DETAIL_MOCK.mood, emoji: '😔' },
                  { label: 'Symptoms', value: DETAIL_MOCK.symptoms, emoji: '🤒' },
                  { label: 'Notes', value: DETAIL_MOCK.notes, emoji: '📝' },
                  { label: 'Food', value: DETAIL_MOCK.food, emoji: '🍲' },
                ].map((item) => (
                  <View key={item.label} style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{item.label}</Text>
                    <Text style={styles.detailValue}>{item.value}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </Animated.View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 6 },
  toggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 30,
    padding: 4,
  },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 26 },
  toggleActive: { backgroundColor: COLORS.pink },
  toggleText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  toggleTextActive: { color: '#fff' },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  monthTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  monthSub: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  dayLabels: { flexDirection: 'row', justifyContent: 'space-around' },
  dayLabelCell: { alignItems: 'center' },
  dayLabelText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  dayCell: { alignItems: 'center', justifyContent: 'center' },
  dayFilled: { borderRadius: DAY_SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  daySelected: { transform: [{ scale: 1.05 }] },
  dayEmpty: { width: DAY_SIZE - 4, height: DAY_SIZE - 4, alignItems: 'center', justifyContent: 'center', borderRadius: (DAY_SIZE - 4) / 2 },
  todayCircle: { borderWidth: 2, borderColor: COLORS.gold },
  dayNum: { color: '#fff', fontSize: 14, fontWeight: '600' },
  phaseIcon: { fontSize: 10, marginTop: -2 },
  legend: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: COLORS.textMuted, fontSize: 12 },
  detailCard: { borderRadius: 20, gap: 14 },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  detailDate: { color: '#fff', fontSize: 16, fontWeight: '700' },
  detailEth: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  editBtn: { padding: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10 },
  detailGrid: { gap: 10 },
  detailRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  detailLabel: { color: COLORS.textMuted, fontSize: 13, width: 80 },
  detailValue: { color: '#fff', fontSize: 13, fontWeight: '500', flex: 1 },
});
