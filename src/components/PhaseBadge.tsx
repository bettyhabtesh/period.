import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Phase, PHASES } from '../constants/theme';

interface PhaseBadgeProps {
  phase: Phase;
  size?: 'sm' | 'md' | 'lg';
}

export const PhaseBadge: React.FC<PhaseBadgeProps> = ({ phase, size = 'md' }) => {
  const data = PHASES[phase];
  const sizes = {
    sm: { px: 8, py: 3, font: 10, dot: 6 },
    md: { px: 12, py: 5, font: 11, dot: 8 },
    lg: { px: 16, py: 8, font: 13, dot: 10 },
  };
  const s = sizes[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: data.color + '25',
          borderColor: data.color + '60',
          paddingHorizontal: s.px,
          paddingVertical: s.py,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: data.color, width: s.dot, height: s.dot, borderRadius: s.dot / 2 }]} />
      <Text style={[styles.text, { color: data.accentColor, fontSize: s.font }]}>
        {data.badge}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    gap: 6,
    alignSelf: 'flex-start',
  },
  dot: {},
  text: {
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
