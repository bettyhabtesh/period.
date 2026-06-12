import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useDayLogStore, useCycleStore } from '../../store';
import { predictPhase } from '../../services/phaseEngine';
import { PHASES } from '../../constants/theme';
import { formatEthiopianDate } from '../../utils/ethiopianCalendar';
import { GlassCard } from '../../components/GlassCard';
import { isFirebaseConfigured } from '../../config/firebase';
import { saveDayLog } from '../../services/firestore';
import { useAuthStore } from '../../store';

const MOODS = ['😊 Happy', '😔 Sad', '😤 Angry', '😴 Tired', '😰 Anxious', '🥰 Loving', '😑 Meh'];
const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Nausea', 'Back pain', 'Breast tenderness', 'Acne', 'Cravings'];
const FLOW_LEVELS = ['none', 'light', 'medium', 'heavy'] as const;

export default function DayDetailScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { uid } = useAuthStore();
  const { lastPeriodDate, averagePeriodLength, averageCycleLength } = useCycleStore();
  const { getLog, saveLog } = useDayLogStore();

  const existing = getLog(date ?? '');
  const [mood, setMood] = useState(existing?.mood ?? '');
  const [symptoms, setSymptoms] = useState<string[]>(existing?.symptoms ?? []);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [flowLevel, setFlowLevel] = useState<typeof FLOW_LEVELS[number]>(existing?.flowLevel ?? 'none');
  const [medication, setMedication] = useState(existing?.medication ?? '');
  const [activity, setActivity] = useState(existing?.activity ?? '');
  const [activeTab, setActiveTab] = useState<'log' | 'timeline' | 'analytics'>('log');

  const dateObj = date ? new Date(date + 'T12:00:00') : new Date();
  const prediction = predictPhase(
    { lastPeriodDate, averagePeriodLength, averageCycleLength },
    dateObj
  );
  const phaseData = PHASES[prediction.phase];

  const toggleSymptom = (s: string) => {
    setSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSave = async () => {
    const log = { date: date ?? '', mood, symptoms, notes, flowLevel, medication, activity };
    saveLog(log);
    if (isFirebaseConfigured() && uid && uid !== 'guest') {
      await saveDayLog(uid, log);
    }
    router.back();
  };

  return (
    <LinearGradient colors={phaseData.bgGradient as any} style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Day Detail</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: phaseData.accentColor }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <Animated.View entering={FadeInDown.duration(400)}>
          <GlassCard style={styles.dateCard}>
            <Text style={styles.dateGreg}>
              {dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </Text>
            <Text style={styles.dateEth}>{formatEthiopianDate(dateObj)}</Text>
            <View style={[styles.phasePill, { backgroundColor: phaseData.color + '30' }]}>
              <Text style={[styles.phaseText, { color: phaseData.accentColor }]}>
                {phaseData.emoji} {phaseData.name} · Day {prediction.cycleDay}
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        <View style={styles.tabs}>
          {(['log', 'timeline', 'analytics'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && { backgroundColor: phaseData.color + '40' }]}
            >
              <Text style={[styles.tabText, activeTab === tab && { color: '#fff' }]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'log' && (
          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
            <Text style={styles.sectionTitle}>Mood</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {MOODS.map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMood(m)}
                  style={[styles.chip, mood === m && { backgroundColor: phaseData.color + '50', borderColor: phaseData.color }]}
                >
                  <Text style={styles.chipText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.sectionTitle}>Flow Level</Text>
            <View style={styles.flowRow}>
              {FLOW_LEVELS.map((f) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFlowLevel(f)}
                  style={[styles.flowBtn, flowLevel === f && { backgroundColor: phaseData.color }]}
                >
                  <Text style={[styles.flowText, flowLevel === f && { color: '#fff' }]}>
                    {f === 'none' ? '—' : f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Symptoms</Text>
            <View style={styles.symptomGrid}>
              {SYMPTOMS.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => toggleSymptom(s)}
                  style={[styles.symptomChip, symptoms.includes(s) && { backgroundColor: phaseData.color + '40', borderColor: phaseData.color }]}
                >
                  <Text style={styles.symptomText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Medication</Text>
            <TextInput style={styles.input} value={medication} onChangeText={setMedication} placeholder="e.g. Ibuprofen 400mg" placeholderTextColor="rgba(255,255,255,0.3)" />

            <Text style={styles.sectionTitle}>Activity</Text>
            <TextInput style={styles.input} value={activity} onChangeText={setActivity} placeholder="e.g. Yoga, 30 min walk" placeholderTextColor="rgba(255,255,255,0.3)" />

            <Text style={styles.sectionTitle}>Notes</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={notes}
              onChangeText={setNotes}
              placeholder="How are you feeling today?"
              placeholderTextColor="rgba(255,255,255,0.3)"
              multiline
            />
          </Animated.View>
        )}

        {activeTab === 'timeline' && (
          <GlassCard style={styles.infoCard}>
            <Text style={styles.infoTitle}>Cycle Timeline</Text>
            <Text style={styles.infoText}>Cycle Day {prediction.cycleDay} of {averageCycleLength}</Text>
            <Text style={styles.infoText}>Phase progress: {Math.round(prediction.phaseProgress * 100)}%</Text>
            <Text style={styles.infoText}>Next phase: {PHASES[prediction.nextPhase].name} in {prediction.daysUntilNextPhase} days</Text>
          </GlassCard>
        )}

        {activeTab === 'analytics' && (
          <GlassCard style={styles.infoCard}>
            <Text style={styles.infoTitle}>Day Analytics</Text>
            <Text style={styles.infoText}>Mood logged: {mood || 'Not set'}</Text>
            <Text style={styles.infoText}>Symptoms: {symptoms.length > 0 ? symptoms.join(', ') : 'None'}</Text>
            <Text style={styles.infoText}>Flow: {flowLevel}</Text>
          </GlassCard>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  saveBtn: { fontSize: 16, fontWeight: '700' },
  dateCard: { borderRadius: 20, gap: 6 },
  dateGreg: { color: '#fff', fontSize: 18, fontWeight: '700' },
  dateEth: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  phasePill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 8 },
  phaseText: { fontSize: 13, fontWeight: '600' },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)' },
  tabText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600' },
  section: { gap: 12 },
  sectionTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  chipScroll: { marginBottom: 4 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  chipText: { color: '#fff', fontSize: 13 },
  flowRow: { flexDirection: 'row', gap: 8 },
  flowBtn: {
    flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  flowText: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  symptomGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  symptomChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  symptomText: { color: '#fff', fontSize: 12 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14,
    padding: 14, color: '#fff', fontSize: 15,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  notesInput: { minHeight: 100, textAlignVertical: 'top' },
  infoCard: { borderRadius: 20, gap: 10 },
  infoTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  infoText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 22 },
});
