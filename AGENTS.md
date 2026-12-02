This is **Notebook Grid Cricket** (`cricket-expo`), an Expo / React Native mobile application (Android, iOS, and Web) built with TypeScript in strict mode. Prioritize mobile-first patterns, responsive portrait/landscape layouts, performance, and cross-platform compatibility.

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

This app does **not** use `expo-router`. Navigation is state-driven via `CricketEngine`:

- `index.ts` → `App.tsx`: loads `PatrickHand_400Regular`, initializes audio (`initSound`, `playIntroOnce`), handles Android `BackHandler`, wraps views in `SafeAreaProvider` / `NotebookPaper` / `ScreenFade`, and renders `ModalHost` and `IntroSplash`.
- `src/game/`:
  - `CricketEngine.ts`: match rules, state machine (`state.screen`: `'menu' | 'setup' | 'toss' | 'game' | 'result'`), AI turns, timers, modals, and power-ups (`FH`, `2X`, bonus free hit / bonus wicket).
  - `rules.ts`: 10×10 grid distribution, scoring, and result helpers.
  - `types.ts`: shared TypeScript interfaces and union types.
  - `useCricketGame.ts`: React binding using `useSyncExternalStore`.
  - `sound.ts`: `expo-audio` playback wrapper + intro-once guard.
  - `feedback.ts`: `expo-haptics` wrappers (safe no-op on web).
- `src/screens/`: `MenuScreen.tsx`, `SetupScreen.tsx`, `TossScreen.tsx`, `GameScreen.tsx`, `ResultScreen.tsx`.
- `src/ui/`: custom notebook/crayon UI components (`NotebookPaper`, `Grid`, `SketchButton`, `SketchPanel`, `Crayon`, `Doodle`, `Confetti`, `IntroSplash`, `TurnBanner`, `LastBalls`, `BigPopup`, `ToastView`, `ModalHost`, `Chip`, `ScreenFade`).
- `src/theme.ts`: theme colors, typography, and layout tokens.
- `assets/`: app icons, splash icon, and `assets/sounds/*.wav`.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Build profiles (`development`, `preview` APK, `production` AAB) are defined in `eas.json`. Run EAS CLI as `npx eas-cli@latest <command>`.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- `ios/` and `android/` directories do not exist (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `npx eas-cli@latest build --profile development`.
- Prefer recommended Expo modules over third-party libraries. Docs: https://docs.expo.dev/versions/latest/index.md
