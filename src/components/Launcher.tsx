import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { Theme, blockColor, blockTextColor, formatValue } from '../theme/themes';

function Chip({ value, size, theme }: { value: number; size: number; theme: Theme }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        backgroundColor: blockColor(theme, value),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: blockTextColor(theme, value), fontWeight: '800', fontSize: size * 0.34 }}>
        {formatValue(value)}
      </Text>
    </View>
  );
}

type Props = {
  theme: Theme;
  current: number;
  next: number;
  adReward: number;
  trashCost: number;
  canTrash: boolean;
  onAd: () => void;
  onTrash: () => void;
};

export function Launcher({ theme, current, next, adReward, trashCost, canTrash, onAd, onTrash }: Props) {
  // Gentle pulse on the current block to invite a tap.
  const pulse = useSharedValue(1);
  React.useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1.05, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
      true,
    );
  }, []);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={styles.row}>
      {/* Watch-ad / free gems */}
      <Pressable style={styles.side} onPress={onAd}>
        <View style={[styles.adBtn, { backgroundColor: theme.gem }]}>
          <Text style={styles.adIcon}>▶</Text>
          <Text style={styles.freeTag}>FREE</Text>
        </View>
        <View style={[styles.costPill, { backgroundColor: 'rgba(0,0,0,0.22)' }]}>
          <Text style={[styles.costText, { color: theme.gem }]}>💎 +{adReward}</Text>
        </View>
      </Pressable>

      {/* Current + next block */}
      <View style={styles.center}>
        <Animated.View style={[styles.currentWrap, pulseStyle, { borderColor: theme.boardBorder }]}>
          <Chip value={current} size={78} theme={theme} />
        </Animated.View>
        <Chip value={next} size={40} theme={theme} />
      </View>

      {/* Trash current block */}
      <Pressable style={styles.side} onPress={onTrash} disabled={!canTrash}>
        <Text style={[styles.trash, { opacity: canTrash ? 1 : 0.4 }]}>🗑️</Text>
        <View style={[styles.costPill, { backgroundColor: 'rgba(0,0,0,0.22)' }]}>
          <Text style={[styles.costText, { color: theme.gem }]}>💎 {trashCost}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 4,
  },
  side: { alignItems: 'center', width: 70, gap: 6 },
  center: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  currentWrap: {
    padding: 6,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  adBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adIcon: { fontSize: 18, color: '#08323f' },
  freeTag: {
    position: 'absolute',
    top: -8,
    right: -10,
    backgroundColor: '#ef4444',
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  trash: { fontSize: 34 },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  costText: { fontSize: 12, fontWeight: '800' },
});
