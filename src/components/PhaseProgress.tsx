import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Phase, PHASES } from '../constants/theme';

interface PhaseProgressProps {
  phase: Phase;
  progress: number;
  cycleDay: number;
  daysUntilNextPhase: number;
  nextPhase: Phase;
}

export function PhaseProgress({
  phase,
  progress,
  cycleDay,
  daysUntilNextPhase,
  nextPhase,
}: PhaseProgressProps) {
  const phaseData = PHASES[phase];
  const nextData = PHASES[nextPhase];
  const pct = Math.round(progress * 100);

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.cycleDay}>Cycle Day {cycleDay}</Text>
        <Text style={[styles.pct, { color: phaseData.accentColor }]}>{pct}%</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${pct}%`, backgroundColor: phaseData.color },
          ]}
        />
      </View>
      <View style={styles.footer}>
        <Text style={styles.current}>
          {phaseData.emoji} {phaseData.name}
        </Text>
        <Text style={styles.next}>
          Next: {nextData.emoji} {nextData.name} in {daysUntilNextPhase}d
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 8,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  cycleDay: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '600' },
  pct: { fontSize: 12, fontWeight: '800' },
  track: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 4 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  current: { color: '#fff', fontSize: 11, fontWeight: '600' },
  next: { color: 'rgba(255,255,255,0.45)', fontSize: 11 },
});
