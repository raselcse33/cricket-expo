import type { ComponentType } from 'react';
import { NotebookCricketEntry } from '../games/notebook-cricket';
import { Doodle as CricketDoodle } from '../games/notebook-cricket/components/Doodle';
import { colors } from '../shared/theme';
import {
  BattleshipGridIcon,
  DotsAndBoxesIcon,
  UltimateTicTacToeIcon,
} from './PlaceholderIcons';

export type GameCategory = '1p' | '2p' | 'both';
export type GameStatus = 'available' | 'coming-soon';

export interface GameEntry {
  id: string;
  title: string;
  subtitle: string;
  category: GameCategory;
  playersLabel: string;
  durationLabel: string;
  status: GameStatus;
  featured?: boolean;
  accentColor: string;
  accentTint: string;
  tags: string[];
  IconComponent: ComponentType<{ size?: number }>;
  EntryComponent?: ComponentType<{ onExitToHub: () => void }>;
}

export const GAME_REGISTRY: GameEntry[] = [
  {
    id: 'notebook-cricket',
    title: 'Notebook Grid Cricket',
    subtitle:
      'Tap hidden boxes on a 10×10 notebook grid to score boundaries, dodge wickets, and trigger Free Hits.',
    category: 'both',
    playersLabel: '1P / 2P',
    durationLabel: '2–10 Overs',
    status: 'available',
    featured: true,
    accentColor: colors.blue,
    accentTint: colors.blueTint,
    tags: ['VS Computer', '2P Pass & Play', 'Free Hit & 2X'],
    IconComponent: CricketDoodle,
    EntryComponent: NotebookCricketEntry,
  },
  {
    id: 'dots-and-boxes',
    title: 'Dots & Boxes',
    subtitle:
      'Connect adjacent dots one line at a time, claim closed squares, and chain bonus turns.',
    category: '2p',
    playersLabel: '2P',
    durationLabel: '3–5 min',
    status: 'coming-soon',
    accentColor: colors.purple,
    accentTint: colors.purpleTint,
    tags: ['2P Pass & Play', 'Strategy'],
    IconComponent: DotsAndBoxesIcon,
  },
  {
    id: 'ultimate-tictactoe',
    title: 'Ultimate Tic-Tac-Toe',
    subtitle:
      'Nine mini 3×3 boards inside one big grid — every move sends your rival to the next board.',
    category: 'both',
    playersLabel: '1P / 2P',
    durationLabel: '4–8 min',
    status: 'coming-soon',
    accentColor: colors.red,
    accentTint: colors.redTint,
    tags: ['VS Computer', '2P Pass & Play'],
    IconComponent: UltimateTicTacToeIcon,
  },
  {
    id: 'battleship-grid',
    title: 'Battleship Grid',
    subtitle:
      'Sketch your fleet on graph paper, call out coordinates, and sink your opponent’s ships.',
    category: 'both',
    playersLabel: '1P / 2P',
    durationLabel: '5–10 min',
    status: 'coming-soon',
    accentColor: colors.teal,
    accentTint: colors.tealTint,
    tags: ['VS Computer', '2P Pass & Play'],
    IconComponent: BattleshipGridIcon,
  },
];
