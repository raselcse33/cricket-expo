This is **Notebook Arcade** (`cricket-expo`), a modular multi-game Expo / React Native mobile & web application (Android, iOS, and Web) built with TypeScript in strict mode. Prioritize mobile-first patterns, responsive portrait/landscape layouts, performance, strict game isolation, and cross-platform compatibility.

## Tech Stack

- **Expo** `~58.1.0`, **React** `19.3.0`, **React Native** `0.88.1`, **TypeScript** `~6.0.3` (`strict: true` in `tsconfig.json`)
- **Package Manager**: `yarn` (`packageManager` in `package.json`, `yarn.lock` present; `package-lock.json` is also in the repo)
- **Key Expo/RN Libraries**: `expo-audio`, `expo-haptics`, `expo-font`, `@expo-google-fonts/patrick-hand`, `expo-splash-screen`, `expo-status-bar`, `expo-asset`, `react-native-safe-area-context`, `react-native-svg`

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json` (currently `58`).
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server (or --tunnel ngrok --port 8100 for Expo Go)
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run `npx tsc --noEmit` before declaring any task done.

## Project Structure & Architecture

This app does **not** use `expo-router`. Navigation between the Arcade Hub and active games is managed via React state in `App.tsx`, and each mini-game manages its own internal screens.

- `index.ts` → `App.tsx`: loads `PatrickHand_400Regular`, initializes audio (`initSound`, `playIntroOnce`), wraps views in `SafeAreaProvider` / `NotebookPaper`, renders `IntroSplash` on cold start, and switches between `HubScreen` and the active game's `EntryComponent`.
- `src/shared/`: shared platform utilities & reusable notebook UI primitives ONLY (never imports from `src/games/` or `src/hub/`):
  - `theme.ts`: colors, `fonts.hand`, `textBase`, `sketchBorder()`.
  - `sound.ts`: `expo-audio` playback wrapper, intro-once guard, and synced mute state (`isSoundMuted`, `toggleSoundMuted`, `useSoundMuted`).
  - `feedback.ts`: `expo-haptics` wrappers (safe no-op on web).
  - `ui/`: `NotebookPaper`, `ScreenFade`, `IntroSplash`, `SketchButton`, `SketchPanel`, `Chip`, `Crayon`, `Confetti`, `ToastView`.
- `src/hub/`:
  - `gameRegistry.ts`: single source of truth registering all games (`id`, `title`, `subtitle`, `category`, `status`, `IconComponent`, `EntryComponent`).
  - `HubScreen.tsx`: Notebook Arcade landing page with filter chips, featured hero card, global sound toggle, and responsive 1/2/3-column grid.
  - `PlaceholderIcons.tsx`: SVG icons for `coming-soon` game cards.
- `src/games/`: strictly isolated mini-games (NO cross-imports allowed between sibling game folders):
  - `notebook-cricket/`:
    - `index.tsx`: `NotebookCricketEntry` (`onExitToHub`, Android `BackHandler`, `useCricketGame` disposal on unmount).
    - `engine/`: `CricketEngine.ts`, `rules.ts`, `types.ts`, `useCricketGame.ts`, `cricketTheme.ts`.
    - `screens/`: `MenuScreen.tsx`, `SetupScreen.tsx`, `TossScreen.tsx`, `GameScreen.tsx`, `ResultScreen.tsx`.
    - `components/`: `Grid.tsx`, `TurnBanner.tsx`, `LastBalls.tsx`, `BigPopup.tsx`, `ModalHost.tsx`, `Doodle.tsx`.
- `assets/`: app icons, splash icon, and `assets/sounds/*.wav`.
- `docs/`: architecture and game-authoring guides (`docs/ARCHITECTURE.md`, `docs/ADDING_A_GAME.md`).

### Game Isolation Rules

- Files inside `src/games/<game-id>/` may import from `src/shared/*`, NEVER from `src/games/<other-game-id>/`.
- Files inside `src/shared/` and `App.tsx` must NEVER import directly from `src/games/*`.
- Games must cancel all timers/listeners on unmount (`onExitToHub`).
- Adding a new mini-game only requires creating `src/games/<new-game>/` and registering one entry in `src/hub/gameRegistry.ts`. See `docs/ADDING_A_GAME.md`.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Build profiles (`development`, `preview` APK, `production` AAB) are defined in `eas.json`. Run EAS CLI as `npx eas-cli@latest <command>`.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- `ios/` and `android/` directories do not exist (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `npx eas-cli@latest build --profile development`.
- Prefer recommended Expo modules over third-party libraries. Docs: https://docs.expo.dev/versions/latest/index.md
