import { create } from 'zustand';
import * as Haptics from 'expo-haptics';
import { Board, ModeId } from '../game/types';
import {
  applyMerge,
  cloneBoard,
  columnIsFull,
  createBoard,
  findNextMerge,
  isGameOver,
  maxValue,
  placeBlock,
  rollNextValue,
} from '../game/engine';
import {
  MODES,
  DROP_MS,
  MERGE_MS,
  POWERUP_COST,
  AD_REWARD,
  STARTING_GEMS,
  XP_PER_LEVEL,
} from '../game/constants';
import { loadJSON, saveJSON } from '../util/storage';
import { useSettings } from './settingsStore';

const BEST_KEY = 'x2blocks.best.v1';
const SAVE_KEY = 'x2blocks.save.v1';
const WALLET_KEY = 'x2blocks.wallet.v1';

type Status = 'menu' | 'playing' | 'gameover';

type Snapshot = {
  board: Board;
  next: number;
  queued: number;
  score: number;
  bestBlock: number;
  moves: number;
};

type SavedGame = Snapshot & { modeId: ModeId };

type GameState = {
  status: Status;
  modeId: ModeId;
  board: Board;
  next: number;
  queued: number;
  score: number;
  bestBlock: number;
  moves: number;

  // persistent wallet / progression
  gems: number;
  xp: number;

  combo: number; // length of the most recent chain (for the combo popup)
  comboTick: number; // bumps every chain so the UI can re-trigger the popup
  resolving: boolean; // input lock during chain animation
  bestScores: Partial<Record<ModeId, number>>;
  hasSave: boolean;

  // lifecycle
  hydrate: () => Promise<void>;
  startGame: (modeId: ModeId) => void;
  resumeSaved: () => void;
  goToMenu: () => void;

  // gameplay
  drop: (col: number) => Promise<void>;
  useHammer: (col: number, row: number) => Promise<void>;
  useSwap: () => void;
  useTrash: () => void;
  grantGems: (n: number) => void;

  // undo
  undo: () => void;
  _snapshot: Snapshot | null;
};

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function hapticForCombo(combo: number) {
  if (!useSettings.getState().haptics) return;
  if (combo >= 4) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else if (combo >= 2) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

function lightTap() {
  if (useSettings.getState().haptics) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export const useGame = create<GameState>((set, get) => ({
  status: 'menu',
  modeId: 'classic',
  board: createBoard(MODES.classic),
  next: 2,
  queued: 2,
  score: 0,
  bestBlock: 0,
  moves: 0,
  gems: STARTING_GEMS,
  xp: 0,
  combo: 0,
  comboTick: 0,
  resolving: false,
  bestScores: {},
  hasSave: false,
  _snapshot: null,

  hydrate: async () => {
    const bestScores = await loadJSON<Partial<Record<ModeId, number>>>(BEST_KEY, {});
    const save = await loadJSON<SavedGame | null>(SAVE_KEY, null);
    const wallet = await loadJSON<{ gems: number; xp: number }>(WALLET_KEY, {
      gems: STARTING_GEMS,
      xp: 0,
    });
    set({ bestScores, hasSave: !!save, gems: wallet.gems, xp: wallet.xp });
  },

  startGame: (modeId) => {
    const mode = MODES[modeId];
    const board = createBoard(mode);
    set({
      status: 'playing',
      modeId,
      board,
      next: rollNextValue(board, mode.spawnFloor),
      queued: rollNextValue(board, mode.spawnFloor),
      score: 0,
      bestBlock: 0,
      moves: 0,
      combo: 0,
      resolving: false,
      _snapshot: null,
    });
    void saveCurrent(get);
  },

  resumeSaved: () => {
    void (async () => {
      const save = await loadJSON<SavedGame | null>(SAVE_KEY, null);
      if (!save) {
        get().startGame('classic');
        return;
      }
      set({
        status: 'playing',
        modeId: save.modeId,
        board: save.board,
        next: save.next,
        queued: save.queued,
        score: save.score,
        bestBlock: save.bestBlock,
        moves: save.moves,
        combo: 0,
        resolving: false,
        _snapshot: null,
      });
    })();
  },

  goToMenu: () => set({ status: 'menu' }),

  drop: async (col) => {
    const s = get();
    if (s.status !== 'playing' || s.resolving) return;
    if (columnIsFull(s.board, col)) {
      lightTap();
      return;
    }

    const snapshot = makeSnapshot(s);
    const board = cloneBoard(s.board);
    const placed = placeBlock(board, col, s.next);
    if (!placed) return;
    const landingRow = board.cols[col].length - 1;

    lightTap();
    set({ resolving: true, board, _snapshot: snapshot, combo: 0 });
    await delay(DROP_MS);

    await runResolution(get, set, { col, row: landingRow });

    const mode = MODES[get().modeId];
    const after = get();
    const newNext = after.queued;
    const newQueued = rollNextValue(after.board, mode.spawnFloor);
    const over = isGameOver(after.board);

    set({
      next: newNext,
      queued: newQueued,
      moves: after.moves + 1,
      resolving: false,
      status: over ? 'gameover' : 'playing',
    });

    if (over) finalizeGameOver(get, set);
    else void saveCurrent(get);
  },

  useHammer: async (col, row) => {
    const s = get();
    if (s.status !== 'playing' || s.resolving) return;
    if (s.gems < POWERUP_COST.hammer) return;
    const target = s.board.cols[col]?.[row];
    if (!target) return;

    const snapshot = makeSnapshot(s);
    const board = cloneBoard(s.board);
    board.cols[col].splice(row, 1); // remove + gravity

    if (useSettings.getState().haptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
    spendGems(get, set, POWERUP_COST.hammer);
    set({ board, resolving: true, combo: 0, _snapshot: snapshot });
    await delay(MERGE_MS);

    // Gravity may have created new adjacencies — let them chain.
    await runResolution(get, set, null);

    const over = isGameOver(get().board);
    set({ resolving: false, status: over ? 'gameover' : 'playing' });
    if (over) finalizeGameOver(get, set);
    else void saveCurrent(get);
  },

  useSwap: () => {
    const s = get();
    if (s.status !== 'playing' || s.resolving) return;
    if (s.gems < POWERUP_COST.swap) return;
    lightTap();
    spendGems(get, set, POWERUP_COST.swap);
    set({ next: s.queued, queued: s.next });
    void saveCurrent(get);
  },

  useTrash: () => {
    const s = get();
    if (s.status !== 'playing' || s.resolving) return;
    if (s.gems < POWERUP_COST.trash) return;
    lightTap();
    spendGems(get, set, POWERUP_COST.trash);
    // Discard the current block; promote the queued one and roll a fresh queue.
    const mode = MODES[s.modeId];
    set({ next: s.queued, queued: rollNextValue(s.board, mode.spawnFloor) });
    void saveCurrent(get);
  },

  grantGems: (n) => {
    lightTap();
    const gems = get().gems + n;
    set({ gems });
    void saveJSON(WALLET_KEY, { gems, xp: get().xp });
  },

  undo: () => {
    const s = get();
    if (s.status === 'gameover') return;
    if (s.resolving || !s._snapshot || s.gems < POWERUP_COST.undo) return;
    const snap = s._snapshot;
    lightTap();
    spendGems(get, set, POWERUP_COST.undo);
    set({
      board: cloneBoard(snap.board),
      next: snap.next,
      queued: snap.queued,
      score: snap.score,
      bestBlock: snap.bestBlock,
      moves: snap.moves,
      _snapshot: null,
      combo: 0,
    });
    void saveCurrent(get);
  },
}));

// ---- helpers ----

function makeSnapshot(s: GameState): Snapshot {
  return {
    board: cloneBoard(s.board),
    next: s.next,
    queued: s.queued,
    score: s.score,
    bestBlock: s.bestBlock,
    moves: s.moves,
  };
}

function spendGems(
  get: () => GameState,
  set: (partial: Partial<GameState>) => void,
  amount: number,
) {
  const gems = Math.max(0, get().gems - amount);
  set({ gems });
  void saveJSON(WALLET_KEY, { gems, xp: get().xp });
}

function earnWallet(
  get: () => GameState,
  set: (partial: Partial<GameState>) => void,
  gemsGained: number,
  xpGained: number,
) {
  const gems = get().gems + gemsGained;
  const xp = get().xp + xpGained;
  set({ gems, xp });
  void saveJSON(WALLET_KEY, { gems, xp });
}

/**
 * Play out the chain reaction one merge at a time, updating state (and thus the
 * animated UI) between each step. `start` is the freshly placed/moved block, or
 * null to just resolve whatever is mergeable. Merges award score, gems and xp.
 */
async function runResolution(
  get: () => GameState,
  set: (partial: Partial<GameState>) => void,
  start: { col: number; row: number } | null,
) {
  const board = cloneBoard(get().board);
  let active = start;
  let combo = 0;
  let score = get().score;
  let bestBlock = get().bestBlock;
  let gemsGained = 0;
  let xpGained = 0;

  while (true) {
    const move = findNextMerge(board, active);
    if (!move) break;

    combo += 1;
    const survivorValue = board.cols[move.into.col][move.into.row].value * 2;
    score += survivorValue * combo;
    xpGained += survivorValue;
    // Earn a gem on every other merge, plus a bonus for longer chains.
    gemsGained += combo >= 3 ? 2 : combo === 2 ? 1 : 0;
    if (survivorValue > bestBlock) {
      bestBlock = survivorValue;
      gemsGained += 5; // reward reaching a new top block
    }

    active = applyMerge(board, move.from, move.into);

    hapticForCombo(combo);
    set({
      board: cloneBoard(board),
      score,
      bestBlock,
      combo,
      comboTick: get().comboTick + 1,
    });
    await delay(MERGE_MS);
  }

  set({ board, score, bestBlock });
  if (gemsGained || xpGained) earnWallet(get, set, gemsGained, xpGained);
}

async function saveCurrent(get: () => GameState) {
  const s = get();
  if (s.status !== 'playing') return;
  const save: SavedGame = {
    modeId: s.modeId,
    board: s.board,
    next: s.next,
    queued: s.queued,
    score: s.score,
    bestBlock: s.bestBlock,
    moves: s.moves,
  };
  await saveJSON(SAVE_KEY, save);
}

function finalizeGameOver(
  get: () => GameState,
  set: (partial: Partial<GameState>) => void,
) {
  const s = get();
  const prevBest = s.bestScores[s.modeId] ?? 0;
  if (s.score > prevBest) {
    const bestScores = { ...s.bestScores, [s.modeId]: s.score };
    set({ bestScores });
    void saveJSON(BEST_KEY, bestScores);
  }
  void saveJSON(SAVE_KEY, null);
  set({ hasSave: false });
}

// Convenience selector used by the UI for the "is this a new record" flourish.
export function isNewRecord(): boolean {
  const s = useGame.getState();
  return s.status === 'gameover' && s.score > 0 && s.score >= (s.bestScores[s.modeId] ?? 0);
}

// Player level derived from lifetime xp.
export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export { maxValue, AD_REWARD, POWERUP_COST };
