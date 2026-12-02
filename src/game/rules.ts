import type { Cell, CellValue, Mode, PlayerIndex, ResultState } from './types';

/** Same hidden value distribution as the web original (100 boxes). */
const DISTRIBUTION: Array<[CellValue, number]> = [
  [0, 22],
  [1, 24],
  [2, 14],
  [3, 5],
  [4, 11],
  [6, 8],
  ['W', 10],
  ['FH', 3],
  ['2X', 3],
];

export function buildGrid(): Cell[] {
  const pool: CellValue[] = [];
  for (const [value, count] of DISTRIBUTION) {
    for (let i = 0; i < count; i += 1) pool.push(value);
  }
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.map((value) => ({ v: value, open: false }));
}

export function playerNames(mode: Mode): [string, string] {
  return mode === 'ai' ? ['You', 'Computer'] : ['Player 1', 'Player 2'];
}

export function isHumanBatting(mode: Mode, batter: PlayerIndex): boolean {
  return mode === 'pvp' || batter === 0;
}

export function totalBalls(overs: number): number {
  return overs * 6;
}

/** 7 balls -> "1.1" */
export function oversText(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

export function computeResult(
  mode: Mode,
  names: [string, string],
  scores: [number, number],
  wicketsOut: [number, number],
  target: number,
  chaser: PlayerIndex,
  wLimit: number,
): ResultState {
  const defender = (1 - chaser) as PlayerIndex;

  if (scores[chaser] >= target) {
    const wicketsLeft = Math.max(1, wLimit - wicketsOut[chaser]);
    return {
      winner: chaser,
      title: mode === 'ai' ? (chaser === 0 ? 'YOU WIN!' : 'YOU LOST') : `${names[chaser]} WINS!`,
      detail: `${names[chaser]} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}!`,
    };
  }

  if (scores[chaser] === target - 1) {
    return { winner: -1, title: 'TIE!', detail: 'The match is tied!' };
  }

  const runs = target - 1 - scores[chaser];
  return {
    winner: defender,
    title: mode === 'ai' ? (defender === 0 ? 'YOU WIN!' : 'YOU LOST') : `${names[defender]} WINS!`,
    detail: `${names[defender]} won by ${runs} run${runs === 1 ? '' : 's'}!`,
  };
}
