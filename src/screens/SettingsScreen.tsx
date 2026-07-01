import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useSettings } from '../store/settingsStore';
import { THEME_LIST } from '../theme/themes';

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { themeId, haptics, setTheme, toggleHaptics } = useSettings();
  const theme = useSettings((s) => s.theme());

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={[styles.back, { color: theme.accent }]}>‹ Done</Text>
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.label, { color: theme.textDim }]}>THEME</Text>
        <View style={styles.themeGrid}>
          {THEME_LIST.map((t) => {
            const selected = t.id === themeId;
            return (
              <Pressable
                key={t.id}
                style={[
                  styles.themeCard,
                  { borderColor: selected ? theme.accent : 'transparent' },
                ]}
                onPress={() => setTheme(t.id)}
              >
                <LinearGradient colors={t.bg} style={styles.themePreview}>
                  <View style={styles.swatchRow}>
                    {[2, 8, 32, 128].map((v) => (
                      <View
                        key={v}
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: 4,
                          backgroundColor:
                            t.blockPalette[Math.min(Math.log2(v) - 1, t.blockPalette.length - 1)],
                        }}
                      />
                    ))}
                  </View>
                </LinearGradient>
                <Text style={[styles.themeName, { color: theme.text }]}>
                  {t.name} {selected ? '✓' : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.textDim, marginTop: 24 }]}>FEEL</Text>
        <View style={[styles.row, { backgroundColor: theme.cellBg }]}>
          <View>
            <Text style={[styles.rowTitle, { color: theme.text }]}>Haptics</Text>
            <Text style={[styles.rowSub, { color: theme.textDim }]}>Vibrate on merges & combos</Text>
          </View>
          <Switch value={haptics} onValueChange={toggleHaptics} trackColor={{ true: theme.accent }} />
        </View>

        <Text style={[styles.about, { color: theme.textDim }]}>
          X² Blocks · drop & merge puzzle{'\n'}Reach for the highest block you can.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  back: { fontSize: 16, fontWeight: '700' },
  title: { fontSize: 18, fontWeight: '900' },
  content: { padding: 20 },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 12 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  themeCard: { width: '47%', borderRadius: 16, borderWidth: 2, padding: 6 },
  themePreview: { height: 80, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  swatchRow: { flexDirection: 'row', gap: 6 },
  themeName: { fontSize: 14, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
  },
  rowTitle: { fontSize: 16, fontWeight: '700' },
  rowSub: { fontSize: 12, marginTop: 2 },
  about: { fontSize: 13, textAlign: 'center', marginTop: 36, lineHeight: 20 },
});
