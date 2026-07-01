import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Theme } from '../theme/themes';

// Shows "COMBO x3!" briefly whenever a multi-merge chain happens.
export function ComboPopup({ combo, tick, theme }: { combo: number; tick: number; theme: Theme }) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (combo >= 2) {
      opacity.value = withSequence(
        withTiming(1, { duration: 80 }),
        withTiming(1, { duration: 360 }),
        withTiming(0, { duration: 220 }),
      );
      scale.value = withSequence(
        withSpring(1.1, { damping: 8, stiffness: 200 }),
        withTiming(1, { duration: 360 }),
        withTiming(0.7, { duration: 220 }),
      );
    }
  }, [tick]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const color = combo >= 5 ? theme.danger : combo >= 3 ? theme.accent : theme.text;

  return (
    <Animated.View pointerEvents="none" style={[styles.wrap, style]}>
      <Text style={[styles.text, { color }]}>COMBO ×{combo}!</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: '38%',
    alignSelf: 'center',
    zIndex: 50,
  },
  text: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
});
