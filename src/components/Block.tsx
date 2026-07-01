import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomOut,
  Easing,
} from 'react-native-reanimated';
import { Theme, blockColor, blockTextColor, formatValue } from '../theme/themes';
import { DROP_MS } from '../game/constants';

type Props = {
  value: number;
  col: number;
  row: number; // 0 = top of the column (blocks hang from the top)
  numRows: number;
  cell: number;
  gap: number;
  theme: Theme;
  crowned?: boolean; // highest block on the board gets a crown
};

function pos(col: number, row: number, cell: number, gap: number) {
  // Blocks hang from the TOP of the lane: row 0 sits at the top.
  const left = col * (cell + gap);
  const top = row * (cell + gap);
  return { left, top };
}

function BlockBase({ value, col, row, numRows, cell, gap, theme, crowned }: Props) {
  const target = pos(col, row, cell, gap);
  const contentH = numRows * (cell + gap);

  // Position lives on the OUTER wrapper (left/top, not transform) so it can
  // coexist with the exit layout animation without conflict. The block starts
  // below the board and flies up into place on mount.
  const left = useSharedValue(target.left);
  const top = useSharedValue(contentH + cell);
  const opacity = useSharedValue(0);
  // Scale lives on the INNER view (transform) — kept off the layout-animated wrapper.
  const scale = useSharedValue(0.7);
  const prevValue = useSharedValue(value);

  useEffect(() => {
    left.value = withTiming(target.left, { duration: DROP_MS, easing: Easing.out(Easing.quad) });
    top.value = withSpring(target.top, { damping: 18, stiffness: 200, mass: 0.6 });
    opacity.value = withTiming(1, { duration: DROP_MS });
    scale.value = withSpring(1, { damping: 14, stiffness: 220 });
  }, [target.left, target.top]);

  // Pop when the value changes (a merge landed on this block).
  useEffect(() => {
    if (prevValue.value !== value) {
      prevValue.value = value;
      scale.value = withSequence(
        withTiming(1.2, { duration: 90 }),
        withSpring(1, { damping: 10, stiffness: 240 }),
      );
    }
  }, [value]);

  const posStyle = useAnimatedStyle(() => ({
    left: left.value,
    top: top.value,
    opacity: opacity.value,
  }));
  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bg = blockColor(theme, value);
  const fg = blockTextColor(theme, value);
  const fontSize = value >= 100000 ? cell * 0.27 : value >= 1000 ? cell * 0.32 : cell * 0.4;

  return (
    <Animated.View
      exiting={ZoomOut.duration(130)}
      style={[styles.wrapper, posStyle, { width: cell, height: cell }]}
    >
      <Animated.View
        style={[
          styles.block,
          scaleStyle,
          { width: cell, height: cell, backgroundColor: bg, borderRadius: cell * 0.2 },
        ]}
      >
        {/* glossy top highlight */}
        <View
          pointerEvents="none"
          style={[
            styles.gloss,
            { height: cell * 0.34, borderTopLeftRadius: cell * 0.2, borderTopRightRadius: cell * 0.2 },
          ]}
        />
        <Text style={[styles.text, { color: fg, fontSize }]} numberOfLines={1} adjustsFontSizeToFit>
          {formatValue(value)}
        </Text>
      </Animated.View>
      {crowned && (
        <View style={[styles.crownWrap, { top: -cell * 0.22 }]} pointerEvents="none">
          <Text style={[styles.crown, { fontSize: cell * 0.34 }]}>👑</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
  },
  block: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  text: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  crownWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  crown: {
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export const Block = React.memo(BlockBase);
