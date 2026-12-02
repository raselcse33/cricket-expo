# Notebook Arcade — Architecture Guide

## Overview

**Notebook Arcade** (`cricket-expo`) is a modular, multi-game Expo / React Native application (Android, iOS, and Web) styled like a hand-drawn school notebook.

Top-level navigation is state-driven in [App.tsx](file:///home/ahrasel/ahrp/cricket-expo/App.tsx) (no `expo-router` and no manual `ios/` or `android/` folders).

```text
App.tsx (IntroSplash + SafeAreaProvider + NotebookPaper)
 ├── activeGameId === null
 │     └── HubScreen (reads GAME_REGISTRY from src/hub/gameRegistry.ts)
 └── activeGameId !== null
       └── Active Game's EntryComponent (receives onExitToHub: () => void)
```

---

## Layer Boundaries

1. **`src/shared/` — Shared Platform & UI Primitives**
   - Contains **only** cross-game utilities ([theme.ts](file:///home/ahrasel/ahrp/cricket-expo/src/shared/theme.ts), [sound.ts](file:///home/ahrasel/ahrp/cricket-expo/src/shared/sound.ts), [feedback.ts](file:///home/ahrasel/ahrp/cricket-expo/src/shared/feedback.ts)) and reusable notebook UI components (`src/shared/ui/*`).
   - **Rule**: Must NEVER import from `src/games/*` or `src/hub/*`.

2. **`src/hub/` — Game Registry & Arcade Landing Page**
   - [gameRegistry.ts](file:///home/ahrasel/ahrp/cricket-expo/src/hub/gameRegistry.ts) is the single source of truth for all games (`available` and `coming-soon`).
   - [HubScreen.tsx](file:///home/ahrasel/ahrp/cricket-expo/src/hub/HubScreen.tsx) renders the header, global sound toggle, filter chips (`All Games`, `1P vs AI`, `2P Pass & Play`), featured hero card, and responsive 1/2/3-column game grid.

3. **`src/games/<game-id>/` — Isolated Mini-Games**
   - Each game is completely self-contained with its own `index.tsx` entry component, `engine/`, `screens/`, and `components/`.
   - **Rule**: No cross-imports between sibling folders in `src/games/`.
   - **Rule**: Every game must clean up all timers, animations, and listeners when unmounted via `onExitToHub()`.

---

## Global Sound Synchronization

[sound.ts](file:///home/ahrasel/ahrp/cricket-expo/src/shared/sound.ts) manages a single preloaded `expo-audio` player pool and exposes:
- `isSoundMuted()` / `setSoundMuted(muted)` / `toggleSoundMuted()`
- `useSoundMuted()` (via `useSyncExternalStore`) for reactive UI toggles on `HubScreen` and inside games.

---

## Android Hardware Back Button

- [App.tsx](file:///home/ahrasel/ahrp/cricket-expo/App.tsx) handles `BackHandler` only while `IntroSplash` is visible.
- When `HubScreen` is active (`activeGameId === null`), `BackHandler` falls through so Android exits the app normally.
- When a game is active, the game's `EntryComponent` registers its own `BackHandler` (e.g., [NotebookCricketEntry](file:///home/ahrasel/ahrp/cricket-expo/src/games/notebook-cricket/index.tsx) navigates back through internal screens and calls `onExitToHub()` from its main menu).
