# Project Overview & AI Development Context

```text
Project Overview
Generated: 2026-12-02
Analyzed By: AI
Repository/Version: cricket-expo (Notebook Grid Cricket) v1.0.0 (HEAD b3bfb8b)
Analysis Confidence: High
```

---

## 1. Project Identity

* **Project name**: Notebook Grid Cricket (`cricket-expo`)
* **Project type**: Cross-platform mobile & web game (Expo / React Native)
* **Main purpose**: A digital adaptation of the classic pen-and-paper 10×10 grid cricket game played in school notebooks, supporting solo play against a computer opponent and 2-player local Pass & Play.
* **Problem the project solves**: Recreates the nostalgic school-notebook hidden-box cricket game on phones, tablets, and web browsers with tactile notebook aesthetics, sound effects, haptics, and automated match/innings/toss management.
* **Target users**: Casual mobile/web gamers, cricket fans, and two-player local companions.
* **Main business/domain area**: Casual turn-based sports / board-style mobile game.
* **Current development status**: Feature-complete v1.0.0 implementation (converted from an earlier browser version referenced in `README.md` as `../index.html`, `../game.js`, `../style.css`, which are outside this repository).
* **Production status**: Pre-release / local & EAS-ready (`eas.json` configured with `development`, `preview`, and `production` profiles; no store deployment evidence in repo).
* **Main technologies**: Expo (`~58.1.0`), React (`19.3.0`), React Native (`0.88.1`), TypeScript (`~6.0.3`, strict mode).
* **Primary programming languages**: TypeScript / TSX.
* **Frameworks**: React Native via Expo (managed workflow / Continuous Native Generation — no `ios/` or `android/` directories).
* **Runtime/platform**: Android, iOS, and Web (`react-native-web`).
* **Database**: None (purely in-memory client-side state; no persistence).
* **External services**: None in runtime code. (`@expo/ngrok` is in `devDependencies` for Expo Go tunneling; EAS Build is configured in `eas.json` for cloud builds.)
* **Hosting/deployment platform**: EAS Build (`eas.json`) for Android APK/AAB and iOS builds; Expo Go for development testing.

### Plain-English Summary

Notebook Grid Cricket is a self-contained, offline-capable React Native + Expo game. Players pick a mode (VS Computer or 2-Player Pass & Play), configure overs (2, 5, or 10) and wickets (3 or 5), flip a coin for the toss, and take turns tapping hidden boxes on a 10×10 grid. Each box reveals runs (`0`, `1`, `2`, `3`, `4`, `6`), a wicket (`W`), or a power-up (`FH` Free Hit, `2X` Double Runs). After two innings, the app computes and displays the winner with confetti, sound effects, and haptics.

---

## 2. Project Goals and Business Logic

### Business Perspective

1. **Game Modes**:
   * **VS Computer (`ai`)**: Player 0 ("You") vs Player 1 ("Computer"). The computer automatically chooses bat/bowl if it wins the toss and automatically selects unrevealed boxes during its batting innings.
   * **2-Player Pass & Play (`pvp`)**: Player 0 ("Player 1") vs Player 1 ("Player 2") on the same device, with interstitial prompts ("batFirst" modal, "Pass the device" text in `inningsBreak` modal).
2. **Match Configuration**:
   * Overs: `2`, `5`, or `10` overs (`12`, `30`, or `60` balls per innings).
   * Wickets: `3` or `5` wickets per innings (human batters can extend this by +1 once per innings via Bonus Wicket).
3. **Core User Journey**:
   * `IntroSplash` (cold start only, auto-dismisses after 2600ms or on tap) → `MenuScreen` → `SetupScreen` → `TossScreen` (`call` → `flip` → `choice`) → `GameScreen` (1st Innings → `inningsBreak` modal → 2nd Innings) → `ResultScreen` (Play Again → `TossScreen`, or Main Menu → `MenuScreen`).
4. **Core Cricket & Grid Rules** (confirmed in `src/game/rules.ts` and `src/game/CricketEngine.ts`):
   * Every innings generates a fresh shuffled 100-cell (10×10) grid with fixed distribution: `0` (22), `1` (24), `2` (14), `3` (5), `4` (11), `6` (8), `W` (10), `FH` (3), `2X` (3).
   * Power-up cells (`FH`, `2X`) **do not consume a ball** (`ballsFaced` is not incremented).
   * `FH` (Free Hit) protects the batter from `W` on the **next normal ball** (and is consumed on that normal ball, even if the ball is not a wicket).
   * `2X` doubles the runs scored on the **next normal ball** (and is consumed on that normal ball).
   * **Bonus Free Hit**: A one-time-per-innings button available to human batters during their turn (`useBonusFreeHit`), activating `freeHit` without needing to uncover an `FH` box.
   * **Bonus Wicket**: When a human batter loses their final wicket (`wicketsOut[batter] >= wLimit`) and `bonusWicketUsed` is `false`, a modal offers a one-time-per-innings `+1 Wicket` (`wLimit + 1`) to keep batting. (Note: `README.md` mentions the web version gated these behind rewarded ads; in this app they are free, with no ad SDK.)
   * **Innings End Conditions**:
     1. In 2nd innings (`inn === 1`), chaser reaches or exceeds `target` (`scores[batter] >= state.target`).
     2. Batter faces all balls (`ballsFaced[batter] >= overs * 6`).
     3. Batter loses all wickets (`wicketsOut[batter] >= wLimit`, and either AI is batting or human declined/already used Bonus Wicket).
   * **Target & Result**:
     * Target set after 1st innings = `scores[batter] + 1`.
     * Tie occurs when `scores[chaser] === target - 1`.
     * Chaser win reports margin in `wicketsLeft` (`Math.max(1, wLimit - wicketsOut[chaser])`).
     * Defender win reports margin in `runs` (`target - 1 - scores[chaser]`).
5. **What Must Never Be Broken**:
   * 100-cell distribution summing to 100 (`src/game/rules.ts`).
   * Power-up cells not consuming balls and normal balls clearing `freeHit`/`dbl`.
   * Timer session-cancellation (`this.session += 1` + `clearTimers()`) preventing stale AI picks or delayed innings transitions after quitting/restarting.
   * Graceful degradation when audio (`expo-audio`) or haptics (`expo-haptics`) fail or run on web.

---

## 3. Repository / Folder Structure

```text
cricket-expo/
├── App.tsx                     # Root component: font loading, audio init, BackHandler, screen routing, overlays
├── index.ts                    # Expo entry point (registerRootComponent)
├── app.json                    # Expo app config (app name, bundle IDs, adaptive icons, plugins)
├── eas.json                    # EAS Build profiles (development, preview APK, production AAB)
├── package.json                # Dependencies, scripts, packageManager (yarn)
├── tsconfig.json               # TypeScript strict config extending expo/tsconfig.base
├── AGENTS.md                   # AI agent instructions for this repo
├── README.md                   # Project documentation & Expo Go / EAS instructions
├── qr-code.html / qr-code.png  # Saved Expo Go tunnel QR page & image
├── assets/
│   ├── *.png                   # App icon, adaptive icons, splash icon, favicon
│   └── sounds/*.wav            # 16 WAV sound effects
└── src/
    ├── theme.ts                # Color palette, team/value color helpers, font token, sketchBorder()
    ├── game/                   # Pure game logic, state machine, audio/haptics wrappers
    │   ├── CricketEngine.ts    # Imperative state machine, timers, AI loop, modal/toast/feed state
    │   ├── rules.ts            # Grid builder, player names, overs formatting, result calculation
    │   ├── types.ts            # All TypeScript types and GameState interface
    │   ├── useCricketGame.ts   # React hook binding CricketEngine via useSyncExternalStore
    │   ├── sound.ts            # expo-audio player pool, mute toggle, intro-once guard
    │   └── feedback.ts         # expo-haptics wrappers (no-op on web)
    ├── screens/                # Full-screen views switched by state.screen
    │   ├── MenuScreen.tsx
    │   ├── SetupScreen.tsx
    │   ├── TossScreen.tsx
    │   ├── GameScreen.tsx
    │   └── ResultScreen.tsx
    └── ui/                     # Reusable notebook/crayon-styled UI components
        ├── NotebookPaper.tsx   # Ruled lines, red margin, pastel washes background
        ├── ScreenFade.tsx      # Screen transition animation
        ├── IntroSplash.tsx     # Cold-start animated splash overlay
        ├── Grid.tsx            # 10x10 interactive grid + CellView animations
        ├── TurnBanner.tsx      # Animated turn/status pill
        ├── LastBalls.tsx       # Recent ball outcomes strip
        ├── BigPopup.tsx        # Full-screen "FOUR!" / "SIX!" / "OUT!" / "SAFE!" shout + confetti
        ├── Confetti.tsx        # Animated confetti particle burst
        ├── ToastView.tsx       # Bottom toast notifications
        ├── ModalHost.tsx       # Centralized modal renderer (howto, batFirst, inningsBreak, bonusWicket, quit)
        ├── SketchButton.tsx    # Hand-drawn style Pressable button
        ├── SketchPanel.tsx     # Hand-drawn style container card
        ├── Chip.tsx            # Selection Chip + FxChip power-up indicator
        ├── Crayon.tsx          # Decorative CrayonSwipe, CrayonUnderline, CrayonDots
        └── Doodle.tsx          # SVG bat & ball doodle (react-native-svg)
```

* **Backend / API / Database / Tests**: None exist in this repository.

---

## 4. Technology Stack

| Technology | Version | Purpose | Where Used | Notes |
| --- | --- | --- | --- | --- |
| Expo | `~58.1.0` | App runtime, build tooling, plugins | `app.json`, `index.ts` | Managed CNG workflow |
| React | `19.3.0` | UI rendering & hooks | All `*.tsx` | Uses `useSyncExternalStore` |
| React Native | `0.88.1` | Native/web primitives & `Animated` | All screens & `src/ui/` | `useNativeDriver: true` throughout |
| TypeScript | `~6.0.3` | Static type checking | Entire `src/`, `App.tsx` | `strict: true` |
| `expo-audio` | `~58.0.12` | Sound effect playback | `src/game/sound.ts`, `app.json` | Mic permissions disabled in plugin config |
| `expo-haptics` | `~58.0.8` | Tactile feedback | `src/game/feedback.ts` | Skipped on `Platform.OS === 'web'` |
| `expo-font` | `~58.0.12` | Custom font loading | `App.tsx` | Loads `PatrickHand_400Regular` |
| `@expo-google-fonts/patrick-hand` | `^0.4.1` | Handwritten notebook font | `App.tsx`, `src/theme.ts` | Primary UI font (`fonts.hand`) |
| `react-native-safe-area-context` | `~5.11.1` | Safe area insets | `App.tsx` | Wraps root screen content |
| `react-native-svg` | `15.16.0` | Vector bat & ball doodle | `src/ui/Doodle.tsx` | Used on `MenuScreen` & `IntroSplash` |
| `expo-splash-screen` | `~58.0.15` | Native splash screen config | `app.json` | Plugin configured in `app.json` |
| `expo-status-bar` | `~58.0.5` | Status bar styling | `App.tsx` | `<StatusBar style="dark" />` |
| `expo-asset` | `~58.0.21` | Asset bundling plugin | `app.json` | Configured in `app.json` plugins |
| `react-native-web` / `react-dom` | `^0.21.4` / `19.3.0` | Web target support | Web runtime | `npm run web` |
| `@expo/ngrok` | `^4.1.3` | Tunneling for Expo Go | Dev server | `devDependencies` |
| `yarn` | `1.22.22` | Declared package manager | `package.json`, `yarn.lock` | `package-lock.json` is also present |

---

## 5. Architecture Overview

**Architecture Type**: Single-process client-side **Mobile/Web Application** using an **Imperative External Store / State Machine** (`CricketEngine`) decoupled from **Declarative React Views**.

```text
User Tap / Hardware Back
        ↓
React Screens & UI Components (src/screens/*, src/ui/*, App.tsx)
        ↓  (calls methods on engine)
CricketEngine (src/game/CricketEngine.ts)
  ├── Updates immutable GameState snapshots
  ├── Schedules delayed beats (AI, unlock, innings break) via session-guarded setTimeout
  ├── Calls rules.ts (pure functions)
  └── Triggers side effects: sound.ts (expo-audio) + feedback.ts (expo-haptics)
        ↓  (notifies listeners)
useCricketGame (useSyncExternalStore)
        ↓
React Re-renders active Screen + ModalHost + BigPopup + ToastView
```

* **No `expo-router`**: Screen navigation is driven entirely by `state.screen` (`'menu' | 'setup' | 'toss' | 'game' | 'result'`) in `App.tsx`.
* **No Redux/Zustand**: `CricketEngine` implements `subscribe` and `getState` directly for React's `useSyncExternalStore`.

---

## 6. Core Modules / Features

### 1. `CricketEngine` (`src/game/CricketEngine.ts`)
* **Purpose**: Owns all match state, state transitions, timers, AI turn scheduling, modal state, toast/feed triggers, and sound/haptic side effects.
* **Main methods**:
  * Navigation: `openGame`, `chooseOvers`, `chooseWickets`, `backToMenu`, `goToToss`, `playAgain`, `showMenu`
  * Toss: `callToss`, `startFromToss`
  * Innings/Ball: `startFirstInnings`, `startSecondInnings`, `pick`, `useBonusFreeHit`
  * Modals: `openHowTo`, `closeModal`, `acceptBonusWicket`, `declineBonusWicket`, `openQuit`, `cancelQuit`, `confirmQuit`
  * Sound: `toggleSound`
* **Dependencies**: `rules.ts`, `sound.ts`, `feedback.ts`, `types.ts`.
* **Known issues**: See Section 20 (e.g., `endInnings` timer does not check `paused`/`modal`).

### 2. Rules Engine (`src/game/rules.ts`)
* **Purpose**: Pure stateless cricket & grid helpers.
* **Exports**: `buildGrid()`, `playerNames(mode)`, `isHumanBatting(mode, batter)`, `totalBalls(overs)`, `oversText(balls)`, `computeResult(...)`.
* **Dependencies**: `types.ts` only.

### 3. Audio & Haptics (`src/game/sound.ts`, `src/game/feedback.ts`)
* **Purpose**: Preloads 16 `.wav` players once via `initSound()`, plays non-blocking SFX (`playSound`), guards cold-start jingle (`playIntroOnce`), and wraps `expo-haptics` safely.
* **Known issues**: `players` are module-level singletons never disposed.

### 4. Interactive 10×10 Grid (`src/ui/Grid.tsx`)
* **Purpose**: Renders 100 `CellView` cells (`React.memo`) with reveal spring, ink-blot, strike-through, and boundary/wicket ring burst animations, plus AI highlight state.
* **Inputs**: `cells`, `size`, `locked`, `aiHighlight`, `onPick`.

### 5. Game Screen & Responsive Layouts (`src/screens/GameScreen.tsx`)
* **Purpose**: Switches between **Portrait** (`ScoreStrip` + `GridArea` + `PortraitFooter`) and **Landscape** (`width > height && width >= 600`: 3-column `ScoreBoard` + `GridArea` + `SidePanel`).

### 6. Overlay Systems (`ModalHost.tsx`, `BigPopup.tsx`, `ToastView.tsx`, `IntroSplash.tsx`)
* **Purpose**: Renders modals, animated boundary/wicket shouts with `Confetti`, timed toasts, and cold-start splash.

---

## 7. Data Flow

### Ball Pick Flow (Human or AI)
```text
Human taps CellView (or AI timer fires pick(index, true))
→ CricketEngine.pick(index, fromAI)
  ├── Guards: human turn check, screen==='game', !locked, !over, !paused, !modal, !cell.open
  ├── Marks cell.open = true, plays 'tap' + 'scribble'
  ├── If 'FH' or '2X':
  │     sets freeHit/dbl, adds 'power' history, plays 'power' + hapticLight, shows toast,
  │     schedules unlockAfter(700ms) -> scheduleAI()
  └── If normal ball (0,1,2,3,4,6,W):
        computes runs (doubled if dbl), out/saved (if W & freeHit -> saved),
        updates scores/wicketsOut/ballsFaced, clears freeHit & dbl, locks grid,
        adds history entry, plays sound + haptic + BigPopup feed,
        checks end-of-innings (target reached / balls exhausted / all out -> bonusWicket or endInnings),
        otherwise schedules unlockAfter(750ms) -> scheduleAI()
→ useSyncExternalStore notifies App/GameScreen/Grid/TurnBanner/LastBalls
```

### Toss Flow
```text
SetupScreen ("Go to Toss →") → engine.goToToss() → TossScreen (stage: 'call')
→ User taps Heads/Tails → engine.callToss(call) → stage: 'flip' (1300ms coin SFX)
→ stage: 'choice' (if AI won, AI picks bat/bowl randomly; user taps "Start Match" or "Bat/Bowl first")
→ engine.startFromToss(choice)
  ├── PvP: sets modal: { kind: 'batFirst' } → user taps "Ready!" → startFirstInnings()
  └── AI: immediately calls startInnings(0)
```

---

## 8. Database Architecture

**None.** The application has no database, ORM, local storage (`AsyncStorage`/`SQLite`), or persistence layer. All match state lives in memory inside `CricketEngine` and resets when the app closes or returns to menu.

---

## 9. API Documentation

**None.** The application makes no HTTP, GraphQL, WebSocket, or RPC requests.

---

## 10. Authentication and Authorization

**None.** There are no user accounts, login flows, tokens, or permissions.

---

## 11. Frontend Architecture

* **Framework**: React Native (`0.88.1`) + Expo (`~58.1.0`).
* **Navigation**: State-driven screen switching in `App.tsx` via `state.screen` wrapped in `<ScreenFade key={state.screen}>`. Android hardware back button is handled in `App.tsx` via `BackHandler`.
* **State Management**: `useCricketGame()` subscribes to `CricketEngine` via `useSyncExternalStore`. Derived values (`ballsLeft`, `wicketsLeft`, `need`, `canBonus`) are computed during render in `GameScreen.tsx`.
* **Styling System**: `StyleSheet.create` + theme tokens in `src/theme.ts` (`colors`, `fonts.hand`, `teamColor`, `teamTint`, `valueColor`, `valueTint`, `sketchBorder`). All text uses `PatrickHand_400Regular`.
* **Responsive Design**: Uses `useWindowDimensions()` in `MenuScreen`, `TossScreen`, `GameScreen`, `ResultScreen`, `ModalHost`, `NotebookPaper`, `Confetti`, and `IntroSplash`, plus `onLayout` in `GridArea` to size the square 10×10 grid up to `620px`.

---

## 12. Backend Architecture

**None.** There is no backend server in this repository.

---

## 13. External Services and Integrations

* **Runtime**: None.
* **Development / Build Tooling**:
  * `@expo/ngrok` (`devDependencies`) — optional tunneling for Expo Go (`npx expo start --tunnel ngrok --port 8100`).
  * EAS Build (`eas.json`) — cloud build/submit service for Android/iOS binaries.

---

## 14. Environment and Configuration

No `.env` files or runtime environment variables are used. Configuration is static:
* `app.json`: Expo config (`name`, `slug`, `version`, `orientation: "default"`, `ios.bundleIdentifier`, `android.package: "com.notebookgrid.cricket"`, plugins for `expo-font`, `expo-audio` with mic disabled, `expo-splash-screen`, `expo-asset`).
* `eas.json`: `development`, `preview` (Android APK), `production` (`autoIncrement: true`) build profiles.
* `tsconfig.json`: Extends `expo/tsconfig.base` with `"strict": true`.

---

## 15. Development Setup

Verified from `package.json`, `README.md`, and command execution:
* **Prerequisites**: Node.js, Yarn (`1.22.22` declared in `package.json`, though `README.md` shows `npm install`).
* **Install dependencies**: `yarn install` (or `npm install`).
* **Start dev server**:
  * `npx expo start` (or `yarn start` / `yarn android` / `yarn ios` / `yarn web`)
  * `npx expo start --tunnel ngrok --port 8100` (for Expo Go over external network, per `README.md`)
* **Typecheck**: `npx tsc --noEmit` (verified passing with exit code `0`).
* **Diagnostics**: `npx expo-doctor` (configured in `AGENTS.md` and `README.md`; timed out/backgrounded during sandboxed analysis due to no network access — `NEEDS VERIFICATION` in networked env).
* **Build**: `npx eas-cli@latest build --platform android --profile preview` (APK) or `--profile production` (AAB).

---

## 16. Testing

* **Testing Framework**: None installed.
* **Existing Tests**: None (`0` test files in repository).
* **Critical Untested Areas**:
  * `CricketEngine` state transitions, timer/session cancellation, Bonus Free Hit / Bonus Wicket edge cases, and AI turn scheduling.
  * `rules.ts` grid distribution invariants and `computeResult` tie/win-by-runs/win-by-wickets edge cases.
  * UI rendering & responsive portrait/landscape layout switching.

---

## 17. Error Handling and Logging

* **Audio (`src/game/sound.ts`)**: `initSound()` wraps `setAudioModeAsync` and `createAudioPlayer` in `try/catch` and logs `console.warn(...)` on failure; `playSound()` catches `seekTo`/`play` errors silently so gameplay is never blocked.
* **Haptics (`src/game/feedback.ts`)**: `safely()` skips web and catches both async rejections and synchronous errors silently.
* **UI/React**: No React ErrorBoundary is present in `App.tsx`.
* **Font Loading (`App.tsx`)**: Handles `fontError` via `const ready = fontsLoaded || Boolean(fontError)` so the app does not hang on loading screen if font loading fails.

---

## 18. Coding Conventions

### `CONSISTENT PROJECT PATTERN`
* **File naming**: `PascalCase.tsx` for React components/screens (`GameScreen.tsx`, `SketchButton.tsx`), `camelCase.ts` for game modules (`rules.ts`, `sound.ts`), `CricketEngine.ts` for the engine class.
* **Exports**: Named exports everywhere except `App.tsx` (`export default function App`).
* **Types**: Centralized in `src/game/types.ts`, imported with `import type`.
* **Styling**: Co-located `StyleSheet.create` at the bottom of each component file; shared colors/borders imported from `src/theme.ts`.
* **Animations**: Standard RN `Animated` API with `useNativeDriver: true` (transforms/opacity) and explicit `.stop()` cleanup in `useEffect`.
* **Accessibility**: `accessibilityRole="button"`, `accessibilityLabel`, and `accessibilityLiveRegion="polite"` (`TurnBanner.tsx`) used on interactive/status elements.

### `INCONSISTENT / POTENTIAL PROBLEM`
* **Package manager / lockfiles**: `package.json` specifies `packageManager: "yarn@1.22.22..."` and `yarn.lock` exists, but `package-lock.json` is also committed and `README.md` documents `npm install`.

---

## 19. Important Dependencies Between Modules

```text
App.tsx
 ├── useCricketGame() ──► CricketEngine ──► rules.ts, sound.ts, feedback.ts, types.ts
 ├── Screens (Menu, Setup, Toss, Game, Result) ──► CricketEngine + GameState + theme.ts + src/ui/*
 └── ModalHost ──► CricketEngine + GameState + rules.ts
```

* **High Coupling**: All screens and `ModalHost` call imperative methods directly on `CricketEngine` and read `GameState` directly. Changing a `GameState` field or `CricketEngine` method signature requires checking all 5 screens, `ModalHost.tsx`, `TurnBanner.tsx`, and `App.tsx`.
* **Timer Coupling**: `CricketEngine` uses `this.session` to invalidate queued `setTimeout` callbacks. Any new delayed action **must** use `this.later(...)` rather than raw `setTimeout`.

---

## 20. Known Bugs and Problems

### Medium
1. **Pending `endInnings` timer ignores `paused` / `quit` modal**
   * **Location**: `src/game/CricketEngine.ts` (`pick` lines 490–509, `endInnings` lines 527–542, `openQuit` lines 609–613).
   * **Evidence**: `openQuit()` sets `paused: true, modal: { kind: 'quit' }` without clearing timers. `endInnings()` only checks `if (state.screen !== 'game' || state.over) return;` — it does not check `state.paused` or `state.modal`.
   * **Impact**: If a player taps Quit during the 1500ms `INNINGS_PAUSE` after the final ball of an innings, `endInnings()` still fires and overwrites the Quit modal with `inningsBreak` (or jumps to `ResultScreen`).
   * **Suggested solution**: Either check `if (state.paused)` or store/defer pending innings-end in `cancelQuit()`, or guard `openQuit()` when `over`/ending.
   * **Confidence**: HIGH. **Risk of fixing**: Low.

### Low
2. **Duplicate lockfiles (`yarn.lock` + `package-lock.json`)**
   * **Location**: Repository root.
   * **Impact**: Risk of dependency version drift depending on whether `npm` or `yarn` is used.
   * **Confidence**: HIGH.

3. **`BigPopup` replays if `GameScreen` remounts while `state.feed` is non-null**
   * **Location**: `src/ui/BigPopup.tsx` (lines 51–53) and `src/game/CricketEngine.ts` (`feed` is not cleared after animation).
   * **Impact**: Negligible in normal flow (`GameScreen` stays mounted during a match), but worth noting if layout changes ever remount `BigPopup`.
   * **Confidence**: MEDIUM.

4. **Module-level audio singletons in `src/game/sound.ts` are never released**
   * **Location**: `src/game/sound.ts` (lines 59–82).
   * **Impact**: Minor memory retention; no cleanup API exists if audio needs teardown.
   * **Confidence**: HIGH.

---

## 21. Technical Debt

1. **Zero automated tests** (High impact): No unit tests for `rules.ts` or `CricketEngine.ts`.
2. **No linter/formatter configured** (Medium impact): No ESLint or Prettier config in the repo.
3. **Dual lockfiles** (Low impact): Both `yarn.lock` and `package-lock.json` are tracked.
4. **Minor dead/unused items** (Low impact):
   * Empty section comment `/* --------------------------- derived text --------------------------- */` at `src/game/CricketEngine.ts:634`.
   * Unused optional props: `showLabel` on `LastBalls` (`src/ui/LastBalls.tsx:15`), `dashed` on `SketchPanel` (`src/ui/SketchPanel.tsx:10`).

---

## 22. Performance Considerations

* **`Grid.tsx` (`CellView`)**: Renders 100 cells, each holding 3 `Animated.Value` refs (300 total). Cells are wrapped in `React.memo` and `GameScreen` memoizes `onPick` with `useCallback`, preventing unnecessary re-renders of unopened cells on each ball.
* **`NotebookPaper.tsx`**: Dynamically computes `lineCount` from `useWindowDimensions().height` (`~20–30` thin `View` lines) — lightweight.
* **All animations** use `useNativeDriver: true`, keeping animations off the JS thread on native.

---

## 23. Security Review

* **No secrets, API keys, or credentials** exist in the repository (`CONFIRMED`).
* **No network calls, user input forms, or storage** exist (`CONFIRMED`).
* **Permissions**: `app.json` explicitly disables microphone permissions in `expo-audio` (`microphonePermission: false`, `recordAudioAndroid: false`).
* **Potential Risk**: None significant at runtime. Standard supply-chain hygiene applies to `node_modules` and keeping `expo`/`react-native` patched.

---

## 24. Current Project Health

| Category | Rating | Reason & Evidence | Recommended Next Action |
| --- | --- | --- | --- |
| Architecture | Good | Clean separation of `CricketEngine`, `rules.ts`, screens, and `src/ui/` | Keep state logic in `CricketEngine` |
| Maintainability | Good | Small, readable, strictly typed TypeScript files | Add ESLint; remove dual lockfile |
| Reliability | Fair | Good timer session-guarding, but `endInnings` vs `openQuit` race exists | Fix `openQuit` / `endInnings` pause guard |
| Security | Excellent | Offline, no network/auth/storage, mic permissions disabled | Maintain current minimal permissions |
| Performance | Good | `React.memo` on `CellView`, `useNativeDriver: true` | No immediate action needed |
| Testing | Poor | Zero unit or component tests | Add Jest tests for `rules.ts` & `CricketEngine.ts` |
| Documentation | Good | `README.md` and `AGENTS.md` accurately reflect project | Keep `PROJECT_OVERVIEW.md` & `AGENTS.md` updated |
| Scalability | Fair | Single-match in-memory engine fits current scope; would need persistence/router for multi-mode expansion | Add `AsyncStorage` only if stats/settings persistence is added |

---

## 25. Feature Opportunities

1. **Match History / Career Stats Persistence**: Store wins, high scores, and sound preference locally using `expo-sqlite` or `@react-native-async-storage/async-storage` (fits `CricketEngine` + `MenuScreen`). Complexity: Low–Medium.
2. **Configurable Overs/Wickets or Custom Player Names**: Extend `SetupScreen` and `GameState` (`names: [string, string]`) for PvP matches. Complexity: Low.
3. **Smarter AI Strategy / Difficulty Levels**: Currently AI picks uniformly at random from `free` cells (`CricketEngine.ts:194`); could add "Smart" mode (e.g., still random since grid is hidden, or risk/bonus-free-hit usage when chasing). Complexity: Low.
4. **Unit Test Suite**: Add Jest tests for `rules.ts` and `CricketEngine.ts` (using fake timers). Complexity: Low.

---

## 26. Improvement Roadmap

* **Priority 0 — Immediate**: None (no critical security/crash blockers).
* **Priority 1 — High**:
  1. Fix `openQuit` / `endInnings` timer race in `src/game/CricketEngine.ts`.
  2. Add unit tests for `src/game/rules.ts` and `src/game/CricketEngine.ts`.
* **Priority 2 — Medium**:
  1. Consolidate lockfiles (keep `yarn.lock` per `packageManager`, remove `package-lock.json` or align `README.md`).
  2. Add `expo lint` (ESLint) configuration.
* **Priority 3 — Enhancement**:
  1. Persist `soundOn` and match stats locally.
  2. Allow custom player names in PvP mode.

---

## 27. Safe Change Guidelines for Future AI Agents

1. Read `AGENTS.md` and check `package.json` (`expo` major version `58`) before touching Expo APIs.
2. Keep all game rules and timers inside `CricketEngine` / `rules.ts` — never move match logic into React `useEffect`s.
3. Always schedule delayed engine actions through `this.later(...)` so `session` invalidation works on quit/restart.
4. Never add `expo-router` or create `ios/` / `android/` folders manually (CNG project).
5. Use `npx expo install <pkg>` instead of `npm install` or `yarn add` when adding Expo/RN packages.
6. Preserve web compatibility (`Platform.OS === 'web'` guards in `feedback.ts`, `useWindowDimensions` responsiveness).
7. Run `npx tsc --noEmit` after any edit and verify it exits with code `0`.

---

## 28. Bug-Fixing Protocol for Future AI

1. **Understand**: Restate the bug in terms of `GameState`, `CricketEngine` transitions, or UI layout.
2. **Trace**: Follow the action from Screen/UI → `CricketEngine` method → `rules.ts` / `sound.ts` / `feedback.ts` → `useSyncExternalStore` re-render.
3. **Investigate**: Check `CricketEngine` guards (`screen`, `locked`, `over`, `paused`, `modal`, `session`), timers (`this.later`), and both portrait & landscape branches in `GameScreen.tsx`.
4. **Identify Root Cause**: Explain the exact state/timer/layout cause.
5. **Determine Impact**: Check if both `ai` and `pvp` modes, both innings (`inn: 0 | 1`), and web + mobile are affected.
6. **Propose Fix**: Make the smallest targeted change.
7. **Validate**: Run `npx tsc --noEmit` and trace edge cases (quit mid-turn, bonus wicket, tie, free hit + wicket).
8. **Report**: Summarize root cause, changed files, and validation results.

---

## 29. Enhancement Protocol

1. Verify whether the feature belongs in `rules.ts` (pure logic), `CricketEngine.ts` (state/timers), `src/screens/` (screen UI), or `src/ui/` (reusable component).
2. Check if existing `GameState` fields or `src/theme.ts` tokens can be reused.
3. Check portrait & landscape layouts in `GameScreen.tsx`, Android `BackHandler` in `App.tsx`, and `ModalHost.tsx` if adding a modal.
4. If adding a native Expo module, verify Expo Go compatibility or note that a dev build is required.
5. Run `npx tsc --noEmit` before finishing.

---

## 30. Feature Suggestion Rules

Prioritize features that fit an offline, casual, notebook-themed 10×10 cricket game (e.g., local stats, custom PvP names, sound/theme polish, unit tests) over heavy external integrations that add unnecessary complexity.

---

## 31. Things Future AI Must NOT Do

* Do not introduce `expo-router` or refactor away from `CricketEngine` without explicit user approval.
* Do not create or edit `ios/` or `android/` directories manually.
* Do not use raw `setTimeout` in `CricketEngine` (bypassing `this.later` breaks session cancellation).
* Do not add `npm`/`yarn` packages directly when `npx expo install` should resolve SDK-compatible versions.
* Do not break the 100-cell `DISTRIBUTION` sum in `src/game/rules.ts`.
* Do not declare a task done without running `npx tsc --noEmit`.

---

## 32. Important Files Reference

| Area | File/Directory | Purpose | Importance |
| --- | --- | --- | --- |
| Entry Point | `index.ts`, `App.tsx` | App bootstrap, fonts, audio init, `BackHandler`, screen switching | Critical |
| Game Engine | `src/game/CricketEngine.ts` | State machine, AI turns, timers, modals, sound/haptics triggers | Critical |
| Game Rules | `src/game/rules.ts` | 10×10 grid distribution, scoring & result computation | Critical |
| Types | `src/game/types.ts` | `GameState` and all domain types | High |
| State Binding | `src/game/useCricketGame.ts` | `useSyncExternalStore` hook for React | High |
| Audio / Haptics | `src/game/sound.ts`, `src/game/feedback.ts` | `expo-audio` & `expo-haptics` wrappers | Medium |
| Game UI | `src/screens/GameScreen.tsx`, `src/ui/Grid.tsx` | Responsive portrait/landscape board & 10×10 interactive grid | Critical |
| Modals | `src/ui/ModalHost.tsx` | Centralized modal rendering (`howto`, `batFirst`, `inningsBreak`, `bonusWicket`, `quit`) | High |
| Theme | `src/theme.ts` | Colors, typography, `sketchBorder` | High |
| Configuration | `app.json`, `eas.json`, `package.json`, `tsconfig.json` | Expo, EAS, dependencies, strict TS | High |

---

## 33. AI QUICK START

* **What this project is**: **Notebook Grid Cricket** (`cricket-expo`), an offline-capable Expo / React Native (Android, iOS, Web) 10×10 hidden-box cricket game with VS Computer and 2-Player Pass & Play modes.
* **Architecture**: Imperative `CricketEngine` (`src/game/CricketEngine.ts`) subscribed via `useSyncExternalStore` (`useCricketGame.ts`), driving state-based screen switching in `App.tsx` (no `expo-router`).
* **Critical modules**: `CricketEngine.ts`, `rules.ts`, `Grid.tsx`, `GameScreen.tsx`, `ModalHost.tsx`.
* **Critical business rules**: 100-cell fixed `DISTRIBUTION`; `FH`/`2X` don't consume balls; `freeHit`/`dbl` clear after 1 normal ball; Bonus Free Hit & Bonus Wicket are once-per-innings for human batters; 2nd innings ends immediately on reaching `target`.
* **Critical files**: `App.tsx`, `src/game/CricketEngine.ts`, `src/game/rules.ts`, `src/game/types.ts`, `src/screens/GameScreen.tsx`, `src/ui/Grid.tsx`, `src/ui/ModalHost.tsx`.
* **Known problems**: `endInnings()` timer does not check `paused`/`modal` when Quit modal is open; dual lockfiles (`yarn.lock` + `package-lock.json`); zero automated tests; no ESLint config.
* **Testing / Verification**: Run `npx tsc --noEmit` (must exit `0`).
* **Safe modification rules**: Use `this.later(...)` for timers in `CricketEngine`, preserve web/portrait/landscape compatibility, never add `ios/`/`android/` manually.

---

## 34. Confidence and Evidence

* **State management & navigation**: HIGH — directly observed in `App.tsx`, `src/game/CricketEngine.ts`, `src/game/useCricketGame.ts`.
* **Game rules & 100-cell distribution**: HIGH — directly observed in `src/game/rules.ts` and `src/game/CricketEngine.ts`.
* **Audio/haptics behavior**: HIGH — directly observed in `src/game/sound.ts`, `src/game/feedback.ts`, `app.json`.
* **Typecheck status**: HIGH — `npx tsc --noEmit` executed and passed with exit code `0`.
* **`npx expo-doctor` status**: `UNKNOWN / NEEDS VERIFICATION` — backgrounded in sandboxed environment without network access.

---

## 35. Final Project Understanding Summary

1. **What is this project?** A React Native + Expo mobile/web adaptation of school-notebook 10×10 grid cricket.
2. **How does it work?** `App.tsx` renders screens based on `CricketEngine`'s `GameState` (`menu` → `setup` → `toss` → `game` → `result`), with `CricketEngine` managing all rules, AI picks, timers, modals, audio, and haptics.
3. **Most important components**: `CricketEngine.ts`, `rules.ts`, `App.tsx`, `GameScreen.tsx`, `Grid.tsx`, `ModalHost.tsx`.
4. **Most important business rules**: 100-cell fixed distribution, power-ups not costing balls, one-time-per-innings Bonus Free Hit and Bonus Wicket, and target/overs/wickets innings termination.
5. **Highest-risk areas**: Timer/modal interactions in `CricketEngine.ts` and responsive sizing in `GameScreen.tsx` / `Grid.tsx`.
6. **Biggest known problems**: `endInnings` timer firing during `openQuit` pause, absence of any automated tests, and dual lockfiles (`yarn.lock` + `package-lock.json`).
7. **What an AI must understand before modifying**: No `expo-router`, no backend/DB, CNG workflow (`app.json` only), and all delayed game beats must go through `CricketEngine.later()`.
8. **What an AI must never change casually**: `DISTRIBUTION` in `rules.ts`, `this.session` timer invalidation in `CricketEngine.ts`, or `app.json` package/plugin config.
9. **Most valuable improvements**: Guard `endInnings` against `paused`, add Jest unit tests for `rules.ts` and `CricketEngine.ts`, and unify lockfiles.
10. **What should be done next**: Add unit tests for `CricketEngine` and `rules.ts`, then fix the `openQuit`/`endInnings` timer race.

---

```text
IMPORTANT:
This document describes the project based on the codebase available at the time of analysis. It must be updated when major architectural, database, API, authentication, or business-logic changes are introduced.
```
