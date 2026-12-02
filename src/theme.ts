import type { TextStyle, ViewStyle } from 'react-native';
import type { CellValue, Mode, PlayerIndex } from './game/types';

export const colors = {
  blue: '#1f3fbf',
  red: '#d42a2a',
  green: '#1c9b57',
  orange: '#ef7f1a',
  gold: '#f4c020',
  goldInk: '#8a5a00',
  purple: '#7a4bd6',
  teal: '#0f8b8d',
  pink: '#e64980',
  pencil: '#555555',
  paper: '#fdfdf6',
  canvas: '#f1ecda',
  rule: '#a9cbe9',
  white: '#ffffff',
  muted: '#8c8c8c',
  yellow: 'rgba(255,235,59,0.55)',
  panel: 'rgba(255,255,255,0.82)',
  dimRed: 'rgba(212,42,42,0.14)',
  dimBlue: 'rgba(31,63,191,0.12)',
  overlay: 'rgba(253,253,246,0.9)',
  blueTint: 'rgba(31,63,191,0.10)',
  redTint: 'rgba(212,42,42,0.10)',
  greenTint: 'rgba(28,155,87,0.12)',
  orangeTint: 'rgba(239,127,26,0.13)',
  goldTint: 'rgba(244,192,32,0.18)',
  purpleTint: 'rgba(122,75,214,0.12)',
  tealTint: 'rgba(15,139,141,0.12)',
  pinkTint: 'rgba(230,73,128,0.12)',
  grayTint: 'rgba(85,85,85,0.08)',
};

/** Friendly team identity so pass-and-play is readable at a glance. */
export function teamColor(mode: Mode, player: PlayerIndex): string {
  if (mode === 'ai') return player === 0 ? colors.blue : colors.red;
  return player === 0 ? colors.blue : colors.purple;
}

export function teamTint(mode: Mode, player: PlayerIndex): string {
  if (mode === 'ai') return player === 0 ? colors.blueTint : colors.redTint;
  return player === 0 ? colors.blueTint : colors.purpleTint;
}

export function valueColor(value: CellValue): string {
  switch (value) {
    case 'W':
      return colors.red;
    case 'FH':
    case '2X':
      return colors.goldInk;
    case 0:
      return colors.pencil;
    case 1:
      return colors.blue;
    case 2:
      return colors.purple;
    case 3:
      return colors.teal;
    case 4:
      return colors.green;
    case 6:
      return colors.orange;
    default:
      return colors.blue;
  }
}

export function valueTint(value: CellValue): string {
  switch (value) {
    case 'W':
      return colors.redTint;
    case 'FH':
    case '2X':
      return colors.goldTint;
    case 0:
      return colors.grayTint;
    case 1:
      return colors.blueTint;
    case 2:
      return colors.purpleTint;
    case 3:
      return colors.tealTint;
    case 4:
      return colors.greenTint;
    case 6:
      return colors.orangeTint;
    default:
      return 'transparent';
  }
}

export const fonts = {
  hand: 'PatrickHand_400Regular',
};

export const textBase: TextStyle = {
  fontFamily: fonts.hand,
  color: colors.blue,
};

/** Hand-drawn looking border: uneven corner radii + optional dashed ink. */
export function sketchBorder(color: string = colors.blue, dashed = false): ViewStyle {
  return {
    borderWidth: 2.5,
    borderColor: color,
    borderStyle: dashed ? 'dashed' : 'solid',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 14,
  };
}
