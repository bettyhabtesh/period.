import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Phase, PHASES, COLORS } from '../constants/theme';
import { PHASE_EDUCATION } from '../constants/phaseEducation';
import { GlassCard } from './GlassCard';
import { useQuestStore } from '../store';

interface PhaseEducationCardProps {
  phase: Phase;
}

const TABS = ['Tip', 'Body', 'Mood', 'Food', 'Exercise', 'Self-Care'] as const;

export function PhaseEducationCard({ phase }: PhaseEducationCardProps) {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]>('Tip');
  const education = PHASE_EDUCATION[phase];
  const phaseData = PHASES[phase];
  const { incrementQuest } = useQuestStore();

  const getContent = (): string[] => {
    switch (activeTab) {
      case 'Tip': return [education.dailyTip, education.motivation];
      case 'Body': return education.bodyChanges;
      case 'Mood': return education.moodChanges;
      case 'Food': return education.nutrition;
      case 'Exercise': return education.exercise;
      case 'Self-Care': return education.selfCare;
    }
  };

  const handleTabPress = (tab: typeof TABS[number]) => {
    setActiveTab(tab);
    if (tab !== 'Tip') incrementQuest('advice');
  };

  return (
    <Animated.View entering={FadeInDown.delay(400).duration(400)}>
      <GlassCard style={styles.card} padding={0}>
        <View style={styles.header}>
          <Text style={styles.title}>Phase Wisdom 📖</Text>
          <Text style={[styles.phaseLabel, { color: phaseData.accentColor }]}>
            {phaseData.emoji} {phaseData.name}
          </Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => handleTabPress(tab)}
              style={[styles.tab, activeTab === tab && { backgroundColor: phaseData.color + '40' }]}
            >
              <Text style={[styles.tabText, activeTab === tab && { color: '#fff' }]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.content}>
          {getContent().map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <Text style={[styles.bullet, { color: phaseData.accentColor }]}>•</Text>
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      </GlassCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, overflow: 'hidden' },
  header: { padding: 16, paddingBottom: 8 },
  title: { color: '#fff', fontSize: 16, fontWeight: '700' },
  phaseLabel: { fontSize: 12, marginTop: 4, fontWeight: '600' },
  tabs: { paddingHorizontal: 12, marginBottom: 8 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tabText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600' },
  content: { padding: 16, paddingTop: 4, gap: 8 },
  bulletRow: { flexDirection: 'row', gap: 8 },
  bullet: { fontSize: 16, lineHeight: 22 },
  bulletText: { color: 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 22, flex: 1 },
});
