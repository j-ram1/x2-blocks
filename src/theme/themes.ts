export type ThemeId = 'royal' | 'midnight' | 'sunset' | 'forest';

export type Theme = {
  id: ThemeId;
  name: string;
  // Background gradient (top -> bottom).
  bg: [string, string];
  boardBg: string; // board container fill
  boardBorder: string; // board container border
  laneBg: string; // individual column lane fill
  cellBg: string; // generic chip / stat fill
  text: string;
  textDim: string;
  accent: string; // primary action color (buttons)
  gem: string; // gem / currency color
  danger: string;
  // Block face colors cycle through this palette by the value's exponent.
  blockPalette: string[];
  blockTextLight: string; // text on light block faces
  blockTextDark: string; // text on dark block faces
};

export const THEMES: Record<ThemeId, Theme> = {
  royal: {
    id: 'royal',
    name: 'Royal',
    bg: ['#414fa3', '#363f86'],
    boardBg: '#2f3880',
    boardBorder: '#525da8',
    laneBg: '#28306e',
    cellBg: 'rgba(255,255,255,0.10)',
    text: '#ffffff',
    textDim: '#aab2e0',
    accent: '#3ddc84',
    gem: '#36c5f0',
    danger: '#fb7185',
    blockPalette: [
      '#fb7d6f', '#f24b5b', '#ee82b0', '#f6a9a0', '#9b59e0',
      '#57c468', '#cccf3c', '#2fa9a1', '#f5a623', '#4a90e2',
      '#e85d9c', '#8ed94f', '#fde047',
    ],
    blockTextLight: '#4a3214',
    blockTextDark: '#ffffff',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    bg: ['#0f172a', '#1e1b4b'],
    boardBg: 'rgba(255,255,255,0.05)',
    boardBorder: 'rgba(255,255,255,0.12)',
    laneBg: 'rgba(255,255,255,0.04)',
    cellBg: 'rgba(255,255,255,0.08)',
    text: '#f8fafc',
    textDim: '#94a3b8',
    accent: '#38bdf8',
    gem: '#22d3ee',
    danger: '#fb7185',
    blockPalette: [
      '#475569', '#0ea5e9', '#22d3ee', '#2dd4bf', '#34d399',
      '#a3e635', '#facc15', '#fb923c', '#f87171', '#f472b6',
      '#c084fc', '#818cf8', '#e2e8f0',
    ],
    blockTextLight: '#0f172a',
    blockTextDark: '#f8fafc',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    bg: ['#2d1b3d', '#4a1942'],
    boardBg: 'rgba(255,255,255,0.06)',
    boardBorder: 'rgba(255,255,255,0.14)',
    laneBg: 'rgba(255,255,255,0.045)',
    cellBg: 'rgba(255,255,255,0.10)',
    text: '#fff7ed',
    textDim: '#fbcfe8',
    accent: '#fb7185',
    gem: '#f0abfc',
    danger: '#ef4444',
    blockPalette: [
      '#7c3aed', '#db2777', '#e11d48', '#f43f5e', '#fb7185',
      '#f97316', '#fb923c', '#facc15', '#fde047', '#a3e635',
      '#4ade80', '#22d3ee', '#fdf4ff',
    ],
    blockTextLight: '#3b0764',
    blockTextDark: '#fff7ed',
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    bg: ['#022c22', '#064e3b'],
    boardBg: 'rgba(255,255,255,0.05)',
    boardBorder: 'rgba(255,255,255,0.12)',
    laneBg: 'rgba(255,255,255,0.04)',
    cellBg: 'rgba(255,255,255,0.09)',
    text: '#ecfdf5',
    textDim: '#86efac',
    accent: '#34d399',
    gem: '#5eead4',
    danger: '#f87171',
    blockPalette: [
      '#3f6212', '#4d7c0f', '#65a30d', '#84cc16', '#a3e635',
      '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
      '#facc15', '#fb923c', '#ecfdf5',
    ],
    blockTextLight: '#052e16',
    blockTextDark: '#ecfdf5',
  },
};

export const THEME_LIST: Theme[] = [
  THEMES.royal, THEMES.midnight, THEMES.sunset, THEMES.forest,
];

// Map a block value to a palette index by its power-of-two exponent.
export function blockColor(theme: Theme, value: number): string {
  const exp = Math.round(Math.log2(value)); // 2 -> 1, 4 -> 2, ...
  const idx = Math.min(exp - 1, theme.blockPalette.length - 1);
  return theme.blockPalette[Math.max(0, idx)];
}

// Pick readable text color for a block face (luminance check).
export function blockTextColor(theme: Theme, value: number): string {
  const hex = blockColor(theme, value).replace('#', '');
  if (hex.length < 6) return theme.blockTextDark;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? theme.blockTextLight : theme.blockTextDark;
}

// Compact label for big numbers (1024 -> 1k, 1048576 -> 1M).
export function formatValue(value: number): string {
  if (value >= 1_000_000) return `${trim(value / 1_000_000)}M`;
  if (value >= 1000) return `${trim(value / 1000)}k`;
  return String(value);
}

function trim(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
