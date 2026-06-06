import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

interface XPBarProps {
  xp: number;
  maxXp: number;
  level: number;
  color?: string;
}

export const XPBar: React.FC<XPBarProps> = ({ xp, maxXp, level, color = COLORS.pink }) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(xp / maxXp, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
  }, [xp, maxXp]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelEmoji}>👑</Text>
          <Text style={styles.levelText}>Level {level}</Text>
        </View>
        <Text style={styles.xpText}>{xp} / {maxXp} XP</Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle, { backgroundColor: color }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  levelEmoji: { fontSize: 14 },
  levelText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  xpText: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  track: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 10,
  },
});
