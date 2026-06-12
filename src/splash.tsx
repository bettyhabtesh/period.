import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn, FadeOut, useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming, Easing,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/store';
import { setSplashSeen as persistSplashSeen } from '../src/services/offline';
import { COLORS } from '../src/constants/theme';

const { width } = Dimensions.get('window');

const SPLASH_SCREENS = [
  {
    title: 'Welcome to\nZemZem',
    subtitle: 'Your cycle has a story worth telling',
    emoji: '🌙',
    gradient: ['#1A0505', '#4A0E0E', '#1A0505'] as const,
  },
  {
    title: 'Your Cycle\nHas A Story',
    subtitle: 'Every phase is a chapter in your epic journey',
    emoji: '📖',
    gradient: ['#0D051A', '#2D0D4A', '#0D051A'] as const,
  },
  {
    title: 'Track • Learn\n• Evolve',
    subtitle: 'Gamify your wellness with rewards and magic',
    emoji: '✨',
    gradient: ['#051A0A', '#0A2D12', '#051A0A'] as const,
  },
  {
    title: 'Start Your\nJourney',
    subtitle: 'The Red Moon awaits, queen',
    emoji: '🩸',
    gradient: ['#1A0505', '#3D0A0A', '#1A0505'] as const,
  },
];

function FloatingRose({ left, delay }: { left: number; delay: number }) {
  const y = useSharedValue(0);
  React.useEffect(() => {
    y.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: 2000 + delay, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2000 + delay, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.Text style={[{ position: 'absolute', left, top: 100 + delay, fontSize: 24, opacity: 0.4 }, style]}>
      🌹
    </Animated.Text>
  );
}

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSplashSeen, onboardingComplete, isAuthenticated } = useAuthStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < SPLASH_SCREENS.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      finishSplash();
    }
  };

  const finishSplash = () => {
    setSplashSeen(true);
    persistSplashSeen(true).catch(() => {});
    if (isAuthenticated && onboardingComplete) {
      router.replace('/(tabs)');
    } else if (isAuthenticated) {
      router.replace('/onboarding');
    } else {
      router.replace('/login');
    }
  };

  const handleSkip = () => finishSplash();

  return (
    <View style={styles.root}>
      <FlatList
        ref={flatListRef}
        data={SPLASH_SCREENS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        renderItem={({ item, index }) => (
          <LinearGradient colors={item.gradient as any} style={[styles.slide, { width }]}>
            <FloatingRose left={30} delay={index * 100} />
            <FloatingRose left={width - 60} delay={index * 150 + 200} />
            <View style={[styles.content, { paddingTop: insets.top + 40 }]}>
              <Animated.Text entering={FadeIn.duration(600)} style={styles.emoji}>
                {item.emoji}
              </Animated.Text>
              <Animated.Text entering={FadeIn.delay(200).duration(600)} style={styles.title}>
                {item.title}
              </Animated.Text>
              <Animated.Text entering={FadeIn.delay(400).duration(600)} style={styles.subtitle}>
                {item.subtitle}
              </Animated.Text>
            </View>
            <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
              <View style={styles.dots}>
                {SPLASH_SCREENS.map((_, i) => (
                  <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
                ))}
              </View>
              {index === SPLASH_SCREENS.length - 1 ? (
                <TouchableOpacity style={styles.startBtn} onPress={finishSplash}>
                  <Text style={styles.startText}>Start Your Journey 🩸</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.navRow}>
                  <TouchableOpacity onPress={handleSkip}>
                    <Text style={styles.skipText}>Skip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
                    <Text style={styles.nextText}>Next →</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </LinearGradient>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1A0505' },
  slide: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emoji: { fontSize: 80, marginBottom: 24 },
  title: {
    color: '#fff', fontSize: 36, fontWeight: '800',
    textAlign: 'center', lineHeight: 44, marginBottom: 16,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.6)', fontSize: 16,
    textAlign: 'center', lineHeight: 24,
  },
  footer: { paddingHorizontal: 32, gap: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive: { backgroundColor: COLORS.red, width: 24 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skipText: { color: 'rgba(255,255,255,0.4)', fontSize: 15 },
  nextBtn: {
    backgroundColor: COLORS.red, paddingHorizontal: 28,
    paddingVertical: 14, borderRadius: 30,
  },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  startBtn: {
    backgroundColor: COLORS.red, paddingVertical: 18,
    borderRadius: 30, alignItems: 'center',
    shadowColor: COLORS.red, shadowOpacity: 0.5, shadowRadius: 20,
  },
  startText: { color: '#fff', fontSize: 18, fontWeight: '800' },
});
