import { create } from 'zustand';
import { ThemeId, THEMES, Theme } from '../theme/themes';
import { loadJSON, saveJSON } from '../util/storage';

const KEY = 'x2blocks.settings.v1';

type SettingsState = {
  themeId: ThemeId;
  haptics: boolean;
  hydrated: boolean;
  theme: () => Theme;
  setTheme: (id: ThemeId) => void;
  toggleHaptics: () => void;
  hydrate: () => Promise<void>;
};

type Persisted = Pick<SettingsState, 'themeId' | 'haptics'>;

export const useSettings = create<SettingsState>((set, get) => ({
  themeId: 'royal',
  haptics: true,
  hydrated: false,
  theme: () => THEMES[get().themeId],
  setTheme: (id) => {
    set({ themeId: id });
    persist(get);
  },
  toggleHaptics: () => {
    set({ haptics: !get().haptics });
    persist(get);
  },
  hydrate: async () => {
    const data = await loadJSON<Persisted | null>(KEY, null);
    if (data) set({ themeId: data.themeId ?? 'royal', haptics: data.haptics ?? true });
    set({ hydrated: true });
  },
}));

function persist(get: () => SettingsState) {
  const { themeId, haptics } = get();
  void saveJSON(KEY, { themeId, haptics } satisfies Persisted);
}
