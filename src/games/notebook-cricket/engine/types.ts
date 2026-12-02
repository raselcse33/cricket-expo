export type CellValue = 0 | 1 | 2 | 3 | 4 | 6 | 'W' | 'FH' | '2X';
export type Cell = { v: CellValue; open: boolean };
export type PlayerIndex = 0 | 1;
export type Mode = 'ai' | 'pvp';
export type Screen = 'menu' | 'setup' | 'toss' | 'game' | 'result';
export type TossStage = 'call' | 'flip' | 'choice';
export type TossCall = 'H' | 'T';
export type BatBowl = 'bat' | 'bowl';
export type HistoryKind = 'runs' | 'boundary' | 'wicket' | 'power';
export type FeedKind = 'four' | 'six' | 'out' | 'safe';
export type ModalKind = 'howto' | 'batFirst' | 'inningsBreak' | 'bonusWicket' | 'quit';

export interface HistoryEntry {
  id: number;
  text: string;
  kind: HistoryKind;
}

export interface ToastState {
  id: number;
  text: string;
}

export interface FeedState {
  id: number;
  kind: FeedKind;
}

export interface ModalState {
  kind: ModalKind;
}

export interface ResultState {
  title: string;
  detail: string;
  winner: -1 | PlayerIndex;
}

export interface GameState {
  screen: Screen;
  mode: Mode;
  overs: number;
  wickets: number;

  batFirst: PlayerIndex;
  inn: 0 | 1;
  batter: PlayerIndex;
  scores: [number, number];
  wicketsOut: [number, number];
  ballsFaced: [number, number];
  target: number | null;
  wLimit: number;

  grid: Cell[];
  history: HistoryEntry[];
  historySeq: number;

  tossStage: TossStage;
  tossCall: TossCall | null;
  tossResult: TossCall | null;
  tossWinner: PlayerIndex | null;
  aiChoice: BatBowl | null;

  locked: boolean;
  over: boolean;
  paused: boolean;
  freeHit: boolean;
  dbl: boolean;
  bonusWicketUsed: boolean;
  bonusFreeHitUsed: boolean;

  modal: ModalState | null;
  toast: ToastState | null;
  feed: FeedState | null;
  aiHighlight: number | null;
  result: ResultState | null;
  soundOn: boolean;
}
