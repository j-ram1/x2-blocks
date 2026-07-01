import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGame, levelFromXp } from '../store/gameStore';
import { useSettings } from '../store/settingsStore';
import { MODES, POWERUP_COST, AD_REWARD } from '../game/constants';
import { PowerUp } from '../game/types';
import { Board } from '../components/Board';
import { TopBar } from '../components/TopBar';
import { Launcher } from '../components/Launcher';
import { PowerUpBar } from '../components/PowerUpBar';
import { ComboPopup } from '../components/ComboPopup';
import { GameOverOverlay } from './GameOverOverlay';

type Action = PowerUp | 'pause';

export function GameScreen() {
  const theme = useSettings((s) => s.theme());
  const g = useGame();
  const mode = MODES[g.modeId];
  const { width } = useWindowDimensions();

  const [armed, setArmed] = useState<PowerUp | null>(null);

  const { cell, gap } = useMemo(() => {
    const horizontalPadding = 16 * 2;
    const boardPad = 8 * 2;
    const gap = 8;
    const avail = Math.min(width, 520) - horizontalPadding - boardPad;
    const cell = Math.floor((avail - gap * (mode.numCols - 1)) / mode.numCols);
    return { cell, gap };
  }, [width, mode.numCols]);

  function handleAction(a: Action) {
    const game = useGame.getState();
    switch (a) {
      case 'pause':
        game.goToMenu();
        break;
      case 'undo':
        game.undo();
        break;
      case 'swap':
        game.useSwap();
        break;
      case 'hammer':
        setArmed((cur) => (cur === 'hammer' ? null : 'hammer'));
        break;
    }
  }

  function handleHammerBlock(col: number, row: number) {
    setArmed(null);
    void useGame.getState().useHammer(col, row);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <TopBar
        theme={theme}
        gems={g.gems}
        level={levelFromXp(g.xp)}
        onAddGems={() => useGame.getState().grantGems(AD_REWARD)}
        onPause={() => useGame.getState().goToMenu()}
      />

      <Text style={[styles.score, { color: theme.text }]}>{g.score.toLocaleString()}</Text>

      <View style={styles.boardArea}>
        {armed === 'hammer' && (
          <Text style={[styles.hint, { color: theme.danger }]}>Tap a block to smash it</Text>
        )}
        <Board
          board={g.board}
          cell={cell}
          gap={gap}
          theme={theme}
          next={g.next}
          hammerArmed={armed === 'hammer'}
          onDropCol={(c) => useGame.getState().drop(c)}
          onHammerBlock={handleHammerBlock}
        />
        <ComboPopup combo={g.combo} tick={g.comboTick} theme={theme} />
      </View>

      <View style={styles.launcher}>
        <Launcher
          theme={theme}
          current={g.next}
          next={g.queued}
          adReward={AD_REWARD}
          trashCost={POWERUP_COST.trash}
          canTrash={!g.resolving && g.gems >= POWERUP_COST.trash}
          onAd={() => useGame.getState().grantGems(AD_REWARD)}
          onTrash={() => useGame.getState().useTrash()}
        />
      </View>

      <View style={styles.footer}>
        <PowerUpBar
          theme={theme}
          gems={g.gems}
          armed={armed}
          disabled={g.resolving}
          onPress={handleAction}
        />
      </View>

      {g.status === 'gameover' && <GameOverOverlay />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 16 },
  score: {
    fontSize: 42,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -1,
    marginTop: 6,
    marginBottom: 6,
  },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 14, fontWeight: '700', marginBottom: 8 },
  launcher: { paddingVertical: 10 },
  footer: { paddingBottom: 8 },
});
