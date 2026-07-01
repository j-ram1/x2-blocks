import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Theme } from '../theme/themes';

type Props = {
  theme: Theme;
  gems: number;
  level: number;
  onAddGems: () => void;
  onPause: () => void;
};

export function TopBar({ theme, gems, level, onAddGems, onPause }: Props) {
  return (
    <View style={styles.row}>
      {/* Gems */}
      <View style={[styles.pill, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
        <Text style={[styles.gem, { color: theme.gem }]}>💎</Text>
        <Text style={[styles.gemCount, { color: theme.text }]}>{gems.toLocaleString()}</Text>
        <Pressable onPress={onAddGems} hitSlop={8} style={[styles.add, { backgroundColor: theme.accent }]}>
          <Text style={styles.addText}>+</Text>
        </Pressable>
      </View>

      {/* Level */}
      <Pressable onPress={onPause} style={[styles.pill, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
        <Text style={styles.crown}>👑</Text>
        <Text style={[styles.level, { color: theme.text }]}>Level {level}</Text>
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
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 22,
    gap: 6,
  },
  gem: { fontSize: 20 },
  gemCount: { fontSize: 18, fontWeight: '800' },
  add: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  addText: { color: '#08361f', fontSize: 18, fontWeight: '900', marginTop: -2 },
  crown: { fontSize: 20 },
  level: { fontSize: 16, fontWeight: '800' },
});
