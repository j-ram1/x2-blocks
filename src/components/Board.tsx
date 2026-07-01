import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Board as BoardModel } from '../game/types';
import { Theme, blockColor } from '../theme/themes';
import { maxValue } from '../game/engine';
import { Block } from './Block';

type Props = {
  board: BoardModel;
  cell: number;
  gap: number;
  theme: Theme;
  next: number;
  hammerArmed: boolean;
  onDropCol: (col: number) => void;
  onHammerBlock: (col: number, row: number) => void;
};

function BoardBase({ board, cell, gap, theme, next, hammerArmed, onDropCol, onHammerBlock }: Props) {
  const [activeCol, setActiveCol] = useState<number | null>(null);

  const contentW = board.numCols * cell + (board.numCols - 1) * gap;
  const contentH = board.numRows * cell + (board.numRows - 1) * gap;
  const top = maxValue(board);

  return (
    <View
      style={[
        styles.board,
        {
          backgroundColor: theme.boardBg,
          borderColor: theme.boardBorder,
          padding: gap,
          borderRadius: cell * 0.26,
        },
      ]}
    >
      <View style={{ width: contentW, height: contentH }}>
        {/* Full-height column lanes */}
        {Array.from({ length: board.numCols }).map((_, c) => (
          <View
            key={`lane-${c}`}
            style={{
              position: 'absolute',
              left: c * (cell + gap),
              top: 0,
              width: cell,
              height: contentH,
              borderRadius: cell * 0.18,
              backgroundColor: theme.laneBg,
            }}
          />
        ))}

        {/* Column highlight + ghost landing slot while pressing */}
        {activeCol != null && !hammerArmed && !isFull(board, activeCol) && (
          <Animated.View
            entering={FadeIn.duration(80)}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: activeCol * (cell + gap),
              top: 0,
              width: cell,
              height: contentH,
              borderRadius: cell * 0.18,
              backgroundColor: theme.accent + '22',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: board.cols[activeCol].length * (cell + gap),
                width: cell,
                height: cell,
                borderRadius: cell * 0.2,
                backgroundColor: blockColor(theme, next),
                opacity: 0.45,
              }}
            />
          </Animated.View>
        )}

        {/* Blocks (hang from the top, row 0 = topmost) */}
        {board.cols.map((col, c) =>
          col.map((b, r) => {
            const block = (
              <Block
                key={b.id}
                value={b.value}
                col={c}
                row={r}
                numRows={board.numRows}
                cell={cell}
                gap={gap}
                theme={theme}
                crowned={top >= 4 && b.value === top}
              />
            );
            if (!hammerArmed) return block;
            return (
              <Pressable
                key={`hit-${b.id}`}
                onPress={() => onHammerBlock(c, r)}
                style={{
                  position: 'absolute',
                  left: c * (cell + gap),
                  top: r * (cell + gap),
                  width: cell,
                  height: cell,
                  zIndex: 10,
                }}
              >
                {block}
              </Pressable>
            );
          }),
        )}

        {/* Column tap zones (drop mode) */}
        {!hammerArmed &&
          Array.from({ length: board.numCols }).map((_, c) => (
            <Pressable
              key={`tap-${c}`}
              onPressIn={() => setActiveCol(c)}
              onPressOut={() => setActiveCol(null)}
              onPress={() => onDropCol(c)}
              style={{
                position: 'absolute',
                left: c * (cell + gap),
                top: 0,
                width: cell,
                height: contentH,
              }}
            />
          ))}
      </View>
    </View>
  );
}

function isFull(board: BoardModel, col: number) {
  return board.cols[col].length >= board.numRows;
}

const styles = StyleSheet.create({
  board: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
});

export const Board = React.memo(BoardBase);
