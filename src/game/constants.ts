import { ModeConfig, ModeId } from './types';

export const MODES: Record<ModeId, ModeConfig> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    description: '5 columns · 8 rows · the original drop & merge',
    numCols: 5,
    numRows: 8,
    spawnFloor: 0,
  },
  big: {
    id: 'big',
    name: 'Big Board',
    description: '6 columns · 9 rows · more room to build combos',
    numCols: 6,
    numRows: 9,
    spawnFloor: 0,
  },
  tiny: {
    id: 'tiny',
    name: 'Tiny & Tough',
    description: '4 columns · 7 rows · bigger spawns, less mercy',
    numCols: 4,
    numRows: 7,
    spawnFloor: 1,
  },
};

export const MODE_LIST: ModeConfig[] = [MODES.classic, MODES.big, MODES.tiny];

// Gem cost to use each power-up (gems are a persistent wallet, not per-game).
export const POWERUP_COST = {
  undo: 50,
  swap: 50,
  hammer: 50,
  trash: 20,
};

// Gems the "watch ad" button grants (no real ads — just a free top-up).
export const AD_REWARD = 20;

// Starting wallet for a brand-new player.
export const STARTING_GEMS = 300;

// XP needed per level (level = floor(xp / XP_PER_LEVEL) + 1).
export const XP_PER_LEVEL = 250;

// Animation timings (ms).
export const DROP_MS = 150;
export const MERGE_MS = 130;
