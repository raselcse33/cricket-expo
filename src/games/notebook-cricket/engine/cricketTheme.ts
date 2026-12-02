import { colors } from '../../../shared/theme';
import type { CellValue, Mode, PlayerIndex } from './types';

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
