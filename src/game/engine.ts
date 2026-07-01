import { Board, Cell, MergeStep, ModeConfig } from './types';

let _idCounter = 1;
export function nextId(): number {
  return _idCounter++;
}

export function createBoard(mode: ModeConfig): Board {
  return {
    numCols: mode.numCols,
    numRows: mode.numRows,
    cols: Array.from({ length: mode.numCols }, () => []),
  };
}

export function cloneBoard(board: Board): Board {
  return {
    numCols: board.numCols,
    numRows: board.numRows,
    cols: board.cols.map((col) => col.map((cell) => ({ ...cell }))),
  };
}

/**
 * The highest value currently on the board (0 if empty). Drives spawning and
 * the "best block" stat.
 */
export function maxValue(board: Board): number {
  let max = 0;
  for (const col of board.cols) {
    for (const cell of col) max = Math.max(max, cell.value);
  }
  return max;
}

/**
 * Pick the next block's value. The spawn pool slides upward as the board's max
 * grows, so tiny blocks stop appearing once you've built up — same feel as the
 * original X2 Blocks. `floor` (from the mode) raises the minimum exponent.
 */
export function rollNextValue(board: Board, floor: number, rand = Math.random): number {
  const max = maxValue(board);
  // The pool is the 3 lowest powers of two we currently allow.
  let minExp = 1 + floor; // exponent 1 => value 2
  if (max >= 256) minExp = Math.max(minExp, 3); // drop 2s once you're rolling
  if (max >= 1024) minExp = Math.max(minExp, 4);

  const exps = [minExp, minExp + 1, minExp + 2];
  // Weighted toward the smallest of the three.
  const weights = [0.55, 0.3, 0.15];
  const r = rand();
  let acc = 0;
  for (let i = 0; i < exps.length; i++) {
    acc += weights[i];
    if (r <= acc) return 2 ** exps[i];
  }
  return 2 ** exps[exps.length - 1];
}

export function columnIsFull(board: Board, col: number): boolean {
  return board.cols[col].length >= board.numRows;
}

export function isGameOver(board: Board): boolean {
  // You can always drop into any column with space, so the game ends only when
  // every column is stacked to the top.
  return board.cols.every((col) => col.length >= board.numRows);
}

/**
 * Place a block on top of a column. Returns the new cell, or null if the
 * column is full. Mutates the board.
 */
export function placeBlock(board: Board, col: number, value: number): Cell | null {
  if (columnIsFull(board, col)) return null;
  const cell: Cell = { id: nextId(), value };
  board.cols[col].push(cell);
  return cell;
}

export type Coord = { col: number; row: number };

function cellAt(board: Board, col: number, row: number): Cell | undefined {
  if (col < 0 || col >= board.numCols || row < 0) return undefined;
  return board.cols[col][row];
}

/**
 * Find the next merge to perform, preferring the active chain (the block that
 * just moved). Returns the source coord (consumed) and target coord (survives,
 * doubles). Below-merges take priority over horizontal ones so stacks collapse
 * downward first.
 */
function findMergeFor(board: Board, active: Coord): { from: Coord; into: Coord } | null {
  const a = cellAt(board, active.col, active.row);
  if (!a) return null;

  // 1) Merge downward: active sinks into an equal block beneath it.
  const below = cellAt(board, active.col, active.row - 1);
  if (below && below.value === a.value) {
    return { from: active, into: { col: active.col, row: active.row - 1 } };
  }

  // 2) Merge a horizontal neighbour into the active block.
  for (const dc of [-1, 1]) {
    const n = cellAt(board, active.col + dc, active.row);
    if (n && n.value === a.value) {
      return { from: { col: active.col + dc, row: active.row }, into: active };
    }
  }
  return null;
}

// Scan the whole board for any merge (used after gravity opens up new
// adjacencies). Below-merges preferred.
function findAnyMerge(board: Board): { from: Coord; into: Coord } | null {
  for (let c = 0; c < board.numCols; c++) {
    for (let r = 0; r < board.cols[c].length; r++) {
      const found = findMergeFor(board, { col: c, row: r });
      if (found) return found;
    }
  }
  return null;
}

/**
 * Apply a single merge: double the surviving block, remove the consumed one,
 * and let gravity repack the affected column. Mutates the board. Returns the
 * coord of the surviving block AFTER gravity (its row may shift down).
 */
export function applyMerge(board: Board, from: Coord, into: Coord): Coord {
  const survivor = board.cols[into.col][into.row];
  survivor.value *= 2;

  // Remove the consumed block; splicing the column array repacks everything
  // above it downward automatically (gravity).
  board.cols[from.col].splice(from.row, 1);

  // If the survivor was above the removed block in the same column, its row
  // dropped by one.
  let survivorRow = into.row;
  if (from.col === into.col && from.row < into.row) survivorRow -= 1;
  return { col: into.col, row: survivorRow };
}

/**
 * Find the single next merge to perform: prefer continuing the active chain,
 * otherwise look anywhere on the board (gravity may have opened new
 * adjacencies). Returns null when the board is fully settled.
 */
export function findNextMerge(
  board: Board,
  active: Coord | null,
): { from: Coord; into: Coord } | null {
  const chained = active ? findMergeFor(board, active) : null;
  return chained ?? findAnyMerge(board);
}

/**
 * Resolve all merges triggered by a freshly placed block, producing an ordered
 * timeline of steps. The board ends fully settled. The UI replays the steps to
 * animate the chain reaction.
 */
export function resolve(board: Board, start: Coord): MergeStep[] {
  const steps: MergeStep[] = [];
  let active: Coord | null = start;
  let combo = 0;

  while (true) {
    let move = active ? findMergeFor(board, active) : null;
    if (!move) {
      // Active chain exhausted — gravity may have created new adjacencies.
      move = findAnyMerge(board);
      if (!move) break;
    }

    combo += 1;
    const survivorValue = board.cols[move.into.col][move.into.row].value * 2;
    steps.push({
      fromCol: move.from.col,
      fromRow: move.from.row,
      intoCol: move.into.col,
      intoRow: move.into.row,
      newValue: survivorValue,
      combo,
    });

    active = applyMerge(board, move.from, move.into);
  }

  return steps;
}

// Score for a single merge: the resulting value, boosted by the combo length.
export function scoreForStep(step: MergeStep): number {
  return step.newValue * step.combo;
}
