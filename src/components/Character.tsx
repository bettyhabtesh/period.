import React, { useEffect } from 'react';
import { View, Image, Text, StyleSheet, ImageSourcePropType } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { Phase, PHASES, getCharacterEvolution } from '../constants/theme';
import { useUserStore } from '../store';

// Asset map — swap paths here when new assets are added
const CHARACTER_ASSETS: Record<Phase, ImageSourcePropType> = {
  menstrual: require('../../assets/menstrual.png'),
  follicular: require('../../assets/follicular.png'),
  ovulation: require('../../assets/ovulation.png'),
  luteal: require('../../assets/luteal.png'),
};

interface CharacterProps {
  phase: Phase;
  size?: number;
  showSpeech?: boolean;
  showEvolution?: boolean;
  style?: object;
}

export const Character: React.FC<CharacterProps> = ({
  phase,
  size = 200,
  showSpeech = true,
  showEvolution = false,
  style,
}) => {
  const { characterLevel } = useUserStore();
  const evolution = getCharacterEvolution(characterLevel);
  const phaseData = PHASES[phase];
  const float = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    opacity.value = withTiming(1, { duration: 600 });
  }, [phase]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: float.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={[styles.container, style]}>
      {showSpeech && (
        <View style={[styles.speechBubble, { borderColor: phaseData.color + '60' }]}>
          <Text style={styles.speechText}>{phaseData.speech}</Text>
        </View>
      )}
      {showEvolution && (
        <View style={[styles.evolutionBadge, { borderColor: phaseData.color + '60' }]}>
          <Text style={styles.evolutionText}>{evolution.emoji} {evolution.name}</Text>
        </View>
      )}
      <Animated.View style={[floatStyle, { width: size, height: size }]}>
        <Image
          source={CHARACTER_ASSETS[phase]}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  speechBubble: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 12,
    maxWidth: 200,
  },
  speechText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 22,
  },
  evolutionBadge: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 8,
  },
  evolutionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
