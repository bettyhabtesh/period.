import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import {
  useAuthStore, useUserStore, useCycleStore, syncProfileToCache,
} from '../src/store';
import { UserGoal } from '../src/services/firestore';
import { isFirebaseConfigured } from '../src/config/firebase';
import { saveUserProfile, profileFromOnboarding } from '../src/services/firestore';
import { setOnboardingComplete } from '../src/services/offline';
import { COLORS } from '../src/constants/theme';

const GOALS: { id: UserGoal; label: string; emoji: string; desc: string }[] = [
  { id: 'log_period', label: 'Log Period', emoji: '🩸', desc: 'Track your cycle with style' },
  { id: 'trying_to_conceive', label: 'Trying To Conceive', emoji: '🥚', desc: 'Optimize your fertility window' },
  { id: 'pregnancy_tracking', label: 'Pregnancy Tracking', emoji: '🤰', desc: 'Follow your pregnancy journey' },
];

const STEPS = ['Welcome', 'Cycle Info', 'Body Stats', 'Your Goal'];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { uid, email, setOnboardingComplete: setOnboarding } = useAuthStore();
  const { setProfile } = useUserStore();
  const { updateCycleData } = useCycleStore();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [lastPeriodDate, setLastPeriodDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 3);
    return d.toISOString().split('T')[0];
  });
  const [periodLength, setPeriodLength] = useState('5');
  const [cycleLength, setCycleLength] = useState('28');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState<UserGoal>('log_period');

  const handleFinish = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name');
      return;
    }
    setProfile({ name: name.trim(), email: email ?? '', weight: weight ? Number(weight) : undefined, height: height ? Number(height) : undefined });
    updateCycleData({
      lastPeriodDate,
      averagePeriodLength: Number(periodLength) || 5,
      averageCycleLength: Number(cycleLength) || 28,
      goal,
    });
    setOnboarding(true);
    await setOnboardingComplete(true);

    if (isFirebaseConfigured() && uid && uid !== 'guest' && uid !== 'local-user') {
      const profile = profileFromOnboarding(uid, {
        name: name.trim(),
        email: email ?? '',
        lastPeriodDate,
        averagePeriodLength: Number(periodLength) || 5,
        averageCycleLength: Number(cycleLength) || 28,
        weight: weight ? Number(weight) : undefined,
        height: height ? Number(height) : undefined,
        goal,
      });
      await saveUserProfile(profile);
    }
    syncProfileToCache();
    router.replace('/(tabs)');
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContent}>
            <Text style={styles.stepEmoji}>👸🏾</Text>
            <Text style={styles.stepTitle}>What's your name, queen?</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="rgba(255,255,255,0.3)"
              autoFocus
            />
          </Animated.View>
        );
      case 1:
        return (
          <Animated.View entering={FadeInRight} style={styles.stepContent}>
            <Text style={styles.stepEmoji}>📅</Text>
            <Text style={styles.stepTitle}>Tell us about your cycle</Text>
            <Text style={styles.fieldLabel}>Last period start date (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={lastPeriodDate} onChangeText={setLastPeriodDate} placeholder="2026-06-01" placeholderTextColor="rgba(255,255,255,0.3)" />
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Period length (days)</Text>
                <TextInput style={styles.input} value={periodLength} onChangeText={setPeriodLength} keyboardType="number-pad" />
              </View>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Cycle length (days)</Text>
                <TextInput style={styles.input} value={cycleLength} onChangeText={setCycleLength} keyboardType="number-pad" />
              </View>
            </View>
          </Animated.View>
        );
      case 2:
        return (
          <Animated.View entering={FadeInRight} style={styles.stepContent}>
            <Text style={styles.stepEmoji}>📏</Text>
            <Text style={styles.stepTitle}>Body stats (optional)</Text>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Weight (kg)</Text>
                <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="60" placeholderTextColor="rgba(255,255,255,0.3)" />
              </View>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Height (cm)</Text>
                <TextInput style={styles.input} value={height} onChangeText={setHeight} keyboardType="number-pad" placeholder="165" placeholderTextColor="rgba(255,255,255,0.3)" />
              </View>
            </View>
          </Animated.View>
        );
      case 3:
        return (
          <Animated.View entering={FadeInRight} style={styles.stepContent}>
            <Text style={styles.stepEmoji}>🎯</Text>
            <Text style={styles.stepTitle}>What's your goal?</Text>
            {GOALS.map((g) => (
              <TouchableOpacity
                key={g.id}
                onPress={() => setGoal(g.id)}
                style={[styles.goalCard, goal === g.id && styles.goalCardActive]}
              >
                <Text style={styles.goalEmoji}>{g.emoji}</Text>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalLabel}>{g.label}</Text>
                  <Text style={styles.goalDesc}>{g.desc}</Text>
                </View>
                {goal === g.id && <Text style={styles.goalCheck}>✓</Text>}
              </TouchableOpacity>
            ))}
          </Animated.View>
        );
    }
  };

  return (
    <LinearGradient colors={['#0D051A', '#1A0D2D', '#0D0A1A']} style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.progress}>
          {STEPS.map((s, i) => (
            <View key={s} style={[styles.progressDot, i <= step && styles.progressDotActive]} />
          ))}
        </View>
        <Text style={styles.stepIndicator}>Step {step + 1} of {STEPS.length}</Text>
        {renderStep()}
        <View style={styles.nav}>
          {step > 0 && (
            <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.nextBtn}
            onPress={() => step < STEPS.length - 1 ? setStep(step + 1) : handleFinish()}
          >
            <Text style={styles.nextText}>
              {step < STEPS.length - 1 ? 'Continue →' : 'Begin Journey 🩸'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, gap: 20 },
  progress: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', maxWidth: 60 },
  progressDotActive: { backgroundColor: COLORS.pink },
  stepIndicator: { color: 'rgba(255,255,255,0.4)', fontSize: 12, textAlign: 'center' },
  stepContent: { gap: 16, minHeight: 300 },
  stepEmoji: { fontSize: 56, textAlign: 'center' },
  stepTitle: { color: '#fff', fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  fieldLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '600', marginBottom: 4 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14,
    padding: 16, color: '#fff', fontSize: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  goalCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  goalCardActive: { borderColor: COLORS.pink, backgroundColor: 'rgba(255,107,157,0.1)' },
  goalEmoji: { fontSize: 28 },
  goalInfo: { flex: 1 },
  goalLabel: { color: '#fff', fontSize: 16, fontWeight: '700' },
  goalDesc: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 },
  goalCheck: { color: COLORS.pink, fontSize: 20, fontWeight: '700' },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  backBtn: { padding: 12 },
  backText: { color: 'rgba(255,255,255,0.5)', fontSize: 15 },
  nextBtn: {
    flex: 1, backgroundColor: COLORS.red, borderRadius: 30,
    paddingVertical: 18, alignItems: 'center', marginLeft: 8,
  },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
