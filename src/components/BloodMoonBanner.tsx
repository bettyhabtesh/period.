import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  FadeIn,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../constants/theme';

interface BloodMoonBannerProps {
  daysUntil: number;
}

export function BloodMoonBanner({ daysUntil }: BloodMoonBannerProps) {
  const glow = useSharedValue(0.6);
  const scale = useSharedValue(1);

  useEffect(() => {
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.6, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000 }),
        withTiming(1, { duration: 2000 })
      ),
      -1,
      false
    );
  }, []);

  const moonStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ scale: scale.value }],
  }));

  const dayText = daysUntil === 0
    ? 'THE RED MOON IS HERE'
  : daysUntil === 1
    ? 'THE RED MOON RETURNS TOMORROW'
    : `THE RED MOON RETURNS IN ${daysUntil} DAYS`;

  return (
    <Animated.View entering={FadeIn.duration(600)} style={styles.container}>
      <Animated.View style={[styles.moon, moonStyle]}>
        <Text style={styles.moonEmoji}>🌕</Text>
        <View style={styles.crimsonOverlay} />
      </Animated.View>
      <View style={styles.textContainer}>
        <Text style={styles.label}>NEXT PERIOD</Text>
        <Text style={styles.title}>{dayText}</Text>
        <Text style={styles.subtitle}>Prepare your kingdom, queen</Text>
      </View>
      <View style={styles.particles}>
        {['🌹', '✨', '🩸'].map((e, i) => (
          <Text key={i} style={[styles.particle, { opacity: 0.4 + i * 0.2 }]}>{e}</Text>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(180, 20, 20, 0.2)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(229, 62, 62, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
  },
  moon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(229, 62, 62, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.red,
  },
  moonEmoji: { fontSize: 36 },
  crimsonOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    backgroundColor: 'rgba(180, 0, 0, 0.15)',
  },
  textContainer: { flex: 1 },
  label: {
    color: COLORS.red,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
  particles: { gap: 4 },
  particle: { fontSize: 14 },
});
