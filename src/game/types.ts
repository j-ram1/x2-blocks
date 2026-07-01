export type Cell = {
  id: number;
  value: number;
};

// Columns are packed from the bottom: cols[c][0] is the bottom-most block.
// The array index within a column IS that block's row (0 = bottom).
export type Board = {
  numCols: number;
  numRows: number;
  cols: Cell[][];
};

export type ModeId = 'classic' | 'big' | 'tiny';

export type ModeConfig = {
  id: ModeId;
  name: string;
  description: string;
  numCols: number;
  numRows: number;
  // Spawn weighting: higher floor = bigger starting blocks = harder.
  spawnFloor: number;
};

export type PowerUp = 'undo' | 'hammer' | 'swap' | 'trash';

// A single resolution step the engine produces so the UI can animate the
// chain reaction one merge at a time.
export type MergeStep = {
  // The block that gets consumed (animates into `intoId` then disappears).
  fromCol: number;
  fromRow: number;
  // The surviving block that doubles in value.
  intoCol: number;
  intoRow: number;
  newValue: number;
  combo: number;
};
