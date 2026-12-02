# Adding a New Mini-Game

Follow this checklist to add a new isolated game to **Notebook Arcade** without touching other games or `App.tsx`.

---

## 1. Create an Isolated Game Folder

Create `src/games/<your-game-id>/` mirroring `src/games/notebook-cricket/`:

```text
src/games/<your-game-id>/
├── index.tsx          # Exports <YourGameEntry> accepting { onExitToHub: () => void }
├── engine/            # Pure rules, types, state machine/store, hook
├── screens/           # Game screens (Menu, Setup, Play, Result, etc.)
└── components/        # Game-specific UI & custom SVG icon
```

### Rules to Respect
- Import shared UI/theme/sound/haptics from `../../shared/...`.
- **Never** import from `src/games/<other-game-id>/`.
- Handle Android `BackHandler` inside `index.tsx` so back on the game's menu calls `onExitToHub()`.
- Clear all `setTimeout` / `setInterval` / subscriptions on unmount so nothing leaks back to `HubScreen`.
- Support both portrait and landscape (`useWindowDimensions()`) and Web (`Platform.OS === 'web'` safe haptics).

---

## 2. Register the Game in `src/hub/gameRegistry.ts`

Import your `EntryComponent` and `IconComponent` in [gameRegistry.ts](file:///home/ahrasel/ahrp/cricket-expo/src/hub/gameRegistry.ts) and add (or update) its entry:

```ts
{
  id: 'dots-and-boxes',
  title: 'Dots & Boxes',
  subtitle: 'Connect adjacent dots one line at a time, claim closed squares, and chain bonus turns.',
  category: '2p', // '1p' | '2p' | 'both'
  playersLabel: '2P',
  durationLabel: '3–5 min',
  status: 'available',
  accentColor: colors.purple,
  accentTint: colors.purpleTint,
  tags: ['2P Pass & Play', 'Strategy'],
  IconComponent: DotsAndBoxesIcon,
  EntryComponent: DotsAndBoxesEntry,
}
```

---

## 3. Verify

Run TypeScript and isolation checks before finishing:

```bash
npx tsc --noEmit
```
