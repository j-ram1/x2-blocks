import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useGame } from '../store/gameStore';
import { useSettings } from '../store/settingsStore';
import { MODE_LIST } from '../game/constants';
import { blockColor, blockTextColor } from '../theme/themes';

export function MenuScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  const theme = useSettings((s) => s.theme());
  const g = useGame();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo */}
        <View style={styles.logoRow}>
          {[2, 4, 8].map((v, i) => (
            <Animated.View
              key={v}
              entering={FadeInDown.delay(i * 80).duration(400)}
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                backgroundColor: blockColor(theme, v),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: blockTextColor(theme, v), fontWeight: '900', fontSize: 22 }}>{v}</Text>
            </Animated.View>
          ))}
        </View>
        <Text style={[styles.title, { color: theme.text }]}>X² Blocks</Text>
        <Text style={[styles.subtitle, { color: theme.textDim }]}>
          Drop blocks · merge matching numbers · chain huge combos
        </Text>

        {g.hasSave && (
          <Pressable
            style={[styles.resume, { backgroundColor: theme.accent }]}
            onPress={() => useGame.getState().resumeSaved()}
          >
            <Text style={styles.resumeText}>▶  Resume Game</Text>
          </Pressable>
        )}

        <Text style={[styles.sectionLabel, { color: theme.textDim }]}>CHOOSE A MODE</Text>
        {MODE_LIST.map((mode, i) => {
          const best = g.bestScores[mode.id] ?? 0;
          return (
            <Animated.View key={mode.id} entering={FadeInDown.delay(120 + i * 70).duration(400)}>
              <Pressable
                style={[styles.modeCard, { backgroundColor: theme.cellBg }]}
                onPress={() => useGame.getState().startGame(mode.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modeName, { color: theme.text }]}>{mode.name}</Text>
                  <Text style={[styles.modeDesc, { color: theme.textDim }]}>{mode.description}</Text>
                </View>
                <View style={styles.modeBest}>
                  <Text style={[styles.modeBestVal, { color: theme.accent }]}>
                    {best ? best.toLocaleString() : '—'}
                  </Text>
                  <Text style={[styles.modeBestLabel, { color: theme.textDim }]}>best</Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}

        <Pressable style={styles.settingsBtn} onPress={onOpenSettings}>
          <Text style={[styles.settingsText, { color: theme.textDim }]}>⚙  Themes & Settings</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 24, alignItems: 'center', paddingBottom: 48 },
  logoRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  title: { fontSize: 40, fontWeight: '900', marginTop: 18, letterSpacing: -1 },
  subtitle: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 6, marginBottom: 24, paddingHorizontal: 12 },
  resume: { width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 20 },
  resumeText: { color: '#0b1220', fontSize: 17, fontWeight: '800' },
  sectionLabel: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 10 },
  modeCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 18,
    marginBottom: 12,
  },
  modeName: { fontSize: 19, fontWeight: '800' },
  modeDesc: { fontSize: 13, fontWeight: '500', marginTop: 3 },
  modeBest: { alignItems: 'flex-end', marginLeft: 12 },
  modeBestVal: { fontSize: 18, fontWeight: '800' },
  modeBestLabel: { fontSize: 11, fontWeight: '600' },
  settingsBtn: { marginTop: 16, paddingVertical: 12 },
  settingsText: { fontSize: 15, fontWeight: '700' },
});
