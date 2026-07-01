import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame } from './src/store/gameStore';
import { useSettings } from './src/store/settingsStore';
import { MenuScreen } from './src/screens/MenuScreen';
import { GameScreen } from './src/screens/GameScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

export default function App() {
  const status = useGame((s) => s.status);
  const theme = useSettings((s) => s.theme());
  const settingsHydrated = useSettings((s) => s.hydrated);
  const [showSettings, setShowSettings] = useState(false);

  // Load persisted data once on launch.
  useEffect(() => {
    void useSettings.getState().hydrate();
    void useGame.getState().hydrate();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <LinearGradient colors={theme.bg} style={styles.root}>
          <StatusBar style="light" />
          {!settingsHydrated ? (
            <View style={styles.root} />
          ) : showSettings ? (
            <SettingsScreen onBack={() => setShowSettings(false)} />
          ) : status === 'menu' ? (
            <MenuScreen onOpenSettings={() => setShowSettings(true)} />
          ) : (
            <GameScreen />
          )}
        </LinearGradient>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
