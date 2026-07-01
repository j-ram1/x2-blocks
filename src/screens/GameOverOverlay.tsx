import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useGame, isNewRecord } from '../store/gameStore';
import { useSettings } from '../store/settingsStore';
import { formatValue } from '../theme/themes';

export function GameOverOverlay() {
  const theme = useSettings((s) => s.theme());
  const g = useGame();
  const record = isNewRecord();

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.6)' }]}
    >
      <Animated.View
        entering={FadeInDown.duration(260)}
        style={[styles.card, { backgroundColor: theme.bg[1] }]}
      >
        <Text style={[styles.title, { color: theme.text }]}>Game Over</Text>
        {record && (
          <Text style={[styles.record, { color: theme.accent }]}>★ New Best Score! ★</Text>
        )}

        <View style={styles.stats}>
          <Stat label="Score" value={g.score.toLocaleString()} theme={theme} />
          <Stat label="Top Block" value={g.bestBlock ? formatValue(g.bestBlock) : '—'} theme={theme} />
          <Stat label="Moves" value={String(g.moves)} theme={theme} />
        </View>

        <Pressable
          style={[styles.primary, { backgroundColor: theme.accent }]}
          onPress={() => useGame.getState().startGame(g.modeId)}
        >
          <Text style={styles.primaryText}>Play Again</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => useGame.getState().goToMenu()}>
          <Text style={[styles.secondaryText, { color: theme.textDim }]}>Back to Menu</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

function Stat({ label, value, theme }: { label: string; value: string; theme: any }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textDim }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, borderRadius: 24, padding: 24, alignItems: 'center' },
  title: { fontSize: 32, fontWeight: '900' },
  record: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  stats: { flexDirection: 'row', gap: 18, marginVertical: 22 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  primary: { width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
  primaryText: { color: '#0b1220', fontSize: 18, fontWeight: '800' },
  secondary: { paddingVertical: 14 },
  secondaryText: { fontSize: 15, fontWeight: '700' },
});
