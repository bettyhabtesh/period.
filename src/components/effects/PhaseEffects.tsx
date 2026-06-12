import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Phase } from '../../constants/theme';

const { width, height } = Dimensions.get('window');

interface ParticleProps {
  color: string;
  size: number;
  left: number;
  delay: number;
  duration: number;
  type?: 'fall' | 'float' | 'sparkle' | 'rain';
}

function Particle({ color, size, left, delay, duration, type = 'fall' }: ParticleProps) {
  const translateY = useSharedValue(type === 'rain' ? -20 : 0);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    if (type === 'fall' || type === 'rain') {
      translateY.value = withDelay(
        delay,
        withRepeat(
          withTiming(height * 0.6, { duration, easing: Easing.linear }),
          -1,
          false
        )
      );
    } else if (type === 'float') {
      translateY.value = withDelay(
        delay,
        withRepeat(
          withTiming(-30, { duration, easing: Easing.inOut(Easing.sin) }),
          -1,
          true
        )
      );
      translateX.value = withDelay(
        delay,
        withRepeat(
          withTiming(15, { duration: duration * 1.3, easing: Easing.inOut(Easing.sin) }),
          -1,
          true
        )
      );
    } else {
      opacity.value = withDelay(
        delay,
        withRepeat(withTiming(1, { duration: duration / 2 }), -1, true)
      );
    }
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color, left },
        style,
      ]}
    />
  );
}

const PHASE_PARTICLES: Record<Phase, { color: string; count: number; type: ParticleProps['type'] }> = {
  menstrual: { color: '#E53E3E', count: 12, type: 'fall' },
  follicular: { color: '#68D391', count: 10, type: 'float' },
  ovulation: { color: '#F6E05E', count: 15, type: 'sparkle' },
  luteal: { color: '#805AD5', count: 14, type: 'rain' },
};

interface PhaseEffectsProps {
  phase: Phase;
  intensity?: 'low' | 'medium' | 'high';
}

export function PhaseEffects({ phase, intensity = 'medium' }: PhaseEffectsProps) {
  const config = PHASE_PARTICLES[phase];
  const count = intensity === 'low' ? Math.floor(config.count / 2) : config.count;

  return (
    <View style={styles.container} pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => (
        <Particle
          key={i}
          color={config.color}
          size={4 + (i % 4) * 2}
          left={(width / count) * i + (i % 3) * 10}
          delay={i * 200}
          duration={3000 + (i % 5) * 500}
          type={config.type}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 0,
  },
  particle: {
    position: 'absolute',
    top: 0,
  },
});
