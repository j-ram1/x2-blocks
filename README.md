# X² Blocks

A polished **drop-and-merge** puzzle game built with Expo / React Native. Aim a
numbered block into a column, stack them up, and watch matching numbers merge
into the next power of two — with chain-reaction combos.

> Original implementation inspired by the column-drop merge genre.

## Features

- **Drop & merge gameplay** — tap a column to drop the next block; same numbers
  that touch merge (vertically and horizontally) with cascading chain reactions.
- **3 game modes** — Classic (5×8), Big Board (6×9), Tiny & Tough (4×7).
- **Power-ups** — Undo a move, Smash a single block (🔨), Swap the next/queued block.
- **Progression** — score with combo multipliers, top-block tracking, per-mode
  best scores, and auto-save so you can resume a game later.
- **Polish** — spring-based drop animations, merge pops, combo popups, haptics.
- **4 themes** — Midnight, Sunset, Forest, Mono (with light/dark friendly palettes).

## Project layout

```
src/
  game/        engine.ts (pure logic), types.ts, constants.ts (modes, timings)
  store/       gameStore.ts (zustand + persistence), settingsStore.ts
  theme/       themes.ts (palettes, block colors, value formatting)
  components/  Block, Board, Hud, PowerUpBar, ComboPopup
  screens/     MenuScreen, GameScreen, GameOverOverlay, SettingsScreen
  util/        storage.ts (AsyncStorage helpers)
App.tsx        providers + screen router
```

The game logic in `src/game/engine.ts` is pure and framework-free (no React),
which keeps it easy to test and reason about.

## Run it on your phone (fastest)

1. Install the **Expo Go** app from the App Store / Play Store.
2. In this folder, start the dev server:
   ```bash
   npm install        # first time only
   npx expo start
   ```
3. Scan the QR code with your phone (Camera app on iOS, Expo Go on Android).
   The game loads instantly and hot-reloads as you edit.

## Build a real installable app

When you want a standalone `.apk` / `.aab` (Android) or `.ipa` (iOS) you can
install/submit without Expo Go, use **EAS Build** (runs in the cloud, no Xcode/
Android Studio required):

```bash
npm install -g eas-cli
eas login                 # create a free Expo account
eas build:configure
eas build -p android --profile preview   # produces an installable APK
eas build -p ios --profile preview       # requires an Apple Developer account
```

Download the resulting build from the link EAS prints and install it on your
device. For the stores, use `--profile production` and `eas submit`.

## Tech

Expo SDK 56 · React Native 0.85 · Reanimated 4 · Zustand · AsyncStorage ·
expo-haptics · expo-linear-gradient.
