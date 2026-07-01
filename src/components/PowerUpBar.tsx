import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PowerUp } from '../game/types';
import { Theme } from '../theme/themes';
import { POWERUP_COST } from '../game/constants';

type Action = PowerUp | 'pause';
type Item = { key: Action; icon: string; label: string; cost?: number };

const ITEMS: Item[] = [
  { key: 'undo', icon: '↩︎', label: 'Undo', cost: POWERUP_COST.undo },
  { key: 'swap', icon: '⇄', label: 'Swap', cost: POWERUP_COST.swap },
  { key: 'hammer', icon: '🔨', label: 'Smash', cost: POWERUP_COST.hammer },
  { key: 'pause', icon: '⏸', label: 'Menu' },
];

type Props = {
  theme: Theme;
  gems: number;
  armed: PowerUp | null;
  disabled: boolean;
  onPress: (a: Action) => void;
};

export function PowerUpBar({ theme, gems, armed, disabled, onPress }: Props) {
  return (
    <View style={styles.row}>
      {ITEMS.map((item) => {
        const isArmed = armed === item.key;
        const tooPoor = item.cost != null && gems < item.cost;
        const isDisabled = (disabled && item.key !== 'pause') || (item.cost != null && tooPoor);
        return (
          <Pressable
            key={item.key}
            disabled={isDisabled}
            onPress={() => onPress(item.key)}
            style={[
              styles.btn,
              {
                backgroundColor: isArmed ? theme.accent : theme.cellBg,
                opacity: isDisabled ? 0.4 : 1,
                borderColor: isArmed ? theme.accent : 'transparent',
              },
            ]}
          >
            <Text style={[styles.icon, { color: isArmed ? '#08361f' : theme.text }]}>{item.icon}</Text>
            {item.cost != null ? (
              <View style={styles.costRow}>
                <Text style={[styles.gem, { color: theme.gem }]}>💎</Text>
                <Text style={[styles.cost, { color: isArmed ? '#08361f' : theme.textDim }]}>
                  {item.cost}
                </Text>
              </View>
            ) : (
              <Text style={[styles.cost, { color: theme.textDim }]}>{item.label}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, width: '100%' },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    gap: 3,
  },
  icon: { fontSize: 22, fontWeight: '800' },
  costRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  gem: { fontSize: 11 },
  cost: { fontSize: 12, fontWeight: '800' },
});
