# Notebook Grid Cricket — Android (React Native + Expo)

The original browser game (`../index.html`, `../game.js`, `../style.css`) converted to a
React Native / Expo app. The web version is left untouched.

## What's inside

- Same 10×10 hidden-box cricket rules (0, 1, 2, 3, 4, 6, W, FH, 2X).
- VS Computer (with turn-based AI) and 2-Player Pass & Play.
- Toss (Heads/Tails), 2/5/10 overs, 3/5 wickets.
- Two innings, target/chase logic, tie handling, result screen.
- Free Hit and 2X Run power-ups, plus the one-time **Bonus Free Hit** and
  **Bonus Wicket** (the web version unlocked these with rewarded ads; there is no
  ad SDK here, so they are simply free bonuses — hook an ad SDK in
  `src/game/CricketEngine.ts` if you add one later).
- Crayon-coloured notebook UI: handwritten font, sketchy borders, highlighter washes,
  colour-coded runs, ink-splat cell reveals, confetti on boundaries/wickets, last-ball
  history and a friendly turn banner.
- Responsive layout: portrait shows a compact score strip + grid + footer; landscape
  shows the original three-column scoreboard / grid / controls layout.
- Bright sounds played with `expo-audio`: a one-time welcome jingle, different sounds
  for 0/1/2/3/4/6, a dramatic wicket, and win/lose/tie music. The game remains fully
  playable if audio fails.
- `expo-haptics` adds a light buzz on fours, a success pulse on sixes and an error buzz
  on wickets (skipped on web).

## Run on a phone (Expo Go)

1. Install **Expo Go** from the Play Store.
2. In this folder:

   ```bash
   npm install
   npx expo start --tunnel ngrok --port 8100
   ```

   This creates a public tunnel and prints a QR code. Scan it with Expo Go (Android)
   or the Camera app (iOS). It works even when the phone is on mobile data / another
   network. Use `npx expo start --lan` instead if the phone is on the same Wi-Fi and
   you do not want a tunnel.

   > Expo's built-in tunnel (`--tunnel` without `ngrok`) now requires an Expo login.
   > The `ngrok` variant above works without one.

3. Keep the dev server running. Once Expo Go is connected, saving JS/TS files
   hot-reloads the app — you do **not** need to scan the QR again. The tunnel URL is
   often reused when the server restarts, and this project keeps the server in watch
   mode for that reason.

The first-time QR code and scan-me page are in `qr-code.png` / `qr-code.html`. The
tunnel address may change if the ngrok session itself is restarted; in that case
regenerate the QR. If port 8100 is busy, stop the old dev server first (or pick
another port and generate a new QR for that tunnel).

## Build an Android APK / AAB

EAS Build (cloud, recommended — no Android Studio needed):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview    # installable APK
eas build --platform android --profile production # Play Store AAB
```

The `preview` profile in `eas.json` produces an APK. After the build finishes,
download it from the link printed by EAS and install it on the phone.

Local native build (requires Android Studio / SDK):

```bash
npx expo run:android
```

## Checks

```bash
npx tsc --noEmit
npx expo-doctor
```

## Project layout

```
App.tsx                     app shell, fonts, safe area, back button
src/game/CricketEngine.ts   all match rules, AI, timers, state machine
src/game/rules.ts           grid distribution, scoring/result helpers
src/game/sound.ts           expo-audio playback wrapper + intro-once guard
src/game/feedback.ts        expo-haptics wrappers (safe no-op on web)
src/game/useCricketGame.ts  React binding (useSyncExternalStore)
src/screens/*               menu, setup, toss, game, result
src/ui/*                    paper, crayon swipes, sketch buttons/panels, grid,
                            confetti, intro splash, turn banner, modal, popups
assets/sounds/*.wav         generated sound effects
```

## Notes

- `app.json` sets `orientation: "default"`, so rotating the phone switches between the
  portrait and landscape layouts.
- The Android package is `com.notebookgrid.cricket`; change it in `app.json` before
  publishing if you use a different domain.
- Audio players are created once at startup; the Sound button only mutes playback.
  It is available on the menu and on the game screen.
- The welcome jingle and splash play once per cold start. Returning to the menu does not
  replay them, so the game never feels slow between matches.
- Haptics are a bonus: unsupported devices simply skip the vibration.
