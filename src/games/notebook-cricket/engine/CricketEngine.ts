import {
  buildGrid,
  computeResult,
  isHumanBatting,
  playerNames,
  totalBalls,
} from './rules';
import {
  hapticError,
  hapticLight,
  hapticMedium,
  hapticSuccess,
  hapticWarning,
} from '../../../shared/feedback';
import { isSoundMuted, playSound, setSoundMuted } from '../../../shared/sound';
import type {
  BatBowl,
  CellValue,
  FeedKind,
  GameState,
  HistoryKind,
  Mode,
  PlayerIndex,
  TossCall,
} from './types';

const UNLOCK_DELAY = 700;
const BALL_PAUSE = 750;
const INNINGS_PAUSE = 1500;
const AI_THINK_MIN = 900;
const AI_THINK_MAX = 1400;
const AI_PICK_DELAY = 450;

const INITIAL_STATE: GameState = {
  screen: 'menu',
  mode: 'ai',
  overs: 2,
  wickets: 3,

  batFirst: 0,
  inn: 0,
  batter: 0,
  scores: [0, 0],
  wicketsOut: [0, 0],
  ballsFaced: [0, 0],
  target: null,
  wLimit: 3,

  grid: [],
  history: [],
  historySeq: 0,

  tossStage: 'call',
  tossCall: null,
  tossResult: null,
  tossWinner: null,
  aiChoice: null,

  locked: true,
  over: false,
  paused: false,
  freeHit: false,
  dbl: false,
  bonusWicketUsed: false,
  bonusFreeHitUsed: false,

  modal: null,
  toast: null,
  feed: null,
  aiHighlight: null,
  result: null,
  soundOn: true,
};

type Listener = () => void;

/**
 * Imperative game engine, mirroring the original game.js flow. React reads it
 * through useSyncExternalStore, and all scheduled beats (AI turns, innings
 * breaks, unlock delays) live here instead of in component effects.
 */
export class CricketEngine {
  private state: GameState = { ...INITIAL_STATE, soundOn: !isSoundMuted() };
  private listeners = new Set<Listener>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private session = 0;
  private toastSeq = 0;
  private feedSeq = 0;

  getState = (): GameState => this.state;

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  dispose = () => {
    this.clearTimers();
    this.session += 1;
    this.listeners.clear();
  };

  /* ----------------------------- internals ----------------------------- */

  private set(patch: Partial<GameState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private later(fn: () => void, ms: number) {
    const session = this.session;
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (session === this.session) fn();
    }, ms);
    this.timers.add(id);
  }

  private clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers.clear();
  }

  private names(): [string, string] {
    return playerNames(this.state.mode);
  }

  private humanBats(): boolean {
    return isHumanBatting(this.state.mode, this.state.batter);
  }

  private showToast(text: string) {
    const id = this.toastSeq + 1;
    this.toastSeq = id;
    this.set({ toast: { id, text } });
    this.later(() => {
      if (this.state.toast?.id === id) this.set({ toast: null });
    }, 1800);
  }

  private showFeed(kind: FeedKind) {
    this.feedSeq += 1;
    this.set({ feed: { id: this.feedSeq, kind } });
  }

  private addHistoryEntry(text: string, kind: HistoryKind) {
    const id = this.state.historySeq + 1;
    this.set({
      historySeq: id,
      history: [...this.state.history, { id, text, kind }],
    });
  }

  private unlockAfter(delay: number) {
    this.later(() => {
      if (this.state.screen !== 'game' || this.state.modal || this.state.over) return;
      this.set({ locked: false });
      this.scheduleAI();
    }, delay);
  }

  private scheduleAI() {
    const current = this.state;
    if (
      current.screen !== 'game' ||
      current.over ||
      current.locked ||
      current.paused ||
      current.modal ||
      this.humanBats()
    ) {
      return;
    }

    this.later(() => {
      const state = this.state;
      if (
        state.screen !== 'game' ||
        state.over ||
        state.locked ||
        state.paused ||
        state.modal ||
        this.humanBats()
      ) {
        return;
      }
      const free: number[] = [];
      state.grid.forEach((cell, index) => {
        if (!cell.open) free.push(index);
      });
      if (free.length === 0) return;
      const index = free[Math.floor(Math.random() * free.length)];
      this.set({ aiHighlight: index });
      this.later(() => this.pick(index, true), AI_PICK_DELAY);
    }, AI_THINK_MIN + Math.random() * (AI_THINK_MAX - AI_THINK_MIN));
  }

  /* ---------------------------- navigation ---------------------------- */

  openGame(mode: Mode) {
    playSound('tap');
    this.set({ mode, screen: 'setup', modal: null, toast: null, feed: null });
  }

  chooseOvers(overs: number) {
    playSound('tap');
    this.set({ overs });
  }

  chooseWickets(wickets: number) {
    playSound('tap');
    this.set({ wickets });
  }

  backToMenu() {
    playSound('tap');
    this.clearTimers();
    this.session += 1;
    this.set({
      ...INITIAL_STATE,
      mode: this.state.mode,
      overs: this.state.overs,
      wickets: this.state.wickets,
      soundOn: this.state.soundOn,
    });
  }

  goToToss() {
    playSound('tap');
    this.openToss();
  }

  private openToss() {
    this.clearTimers();
    this.session += 1;
    this.set({
      screen: 'toss',
      tossStage: 'call',
      tossCall: null,
      tossResult: null,
      tossWinner: null,
      aiChoice: null,
      modal: null,
      toast: null,
      feed: null,
      paused: false,
      over: false,
      locked: true,
      freeHit: false,
      dbl: false,
      aiHighlight: null,
      result: null,
    });
  }

  playAgain() {
    playSound('tap');
    this.openToss();
  }

  showMenu() {
    playSound('tap');
    this.clearTimers();
    this.session += 1;
    this.set({
      screen: 'menu',
      modal: null,
      toast: null,
      feed: null,
      paused: false,
      over: false,
      locked: true,
      aiHighlight: null,
    });
  }

  /* ------------------------------- toss ------------------------------- */

  callToss(call: TossCall) {
    const state = this.state;
    if (state.screen !== 'toss' || state.tossStage !== 'call') return;

    const result: TossCall = Math.random() < 0.5 ? 'H' : 'T';
    const winner: PlayerIndex = call === result ? 0 : 1;
    playSound('coin');
    hapticLight();
    this.set({
      tossStage: 'flip',
      tossCall: call,
      tossResult: result,
      tossWinner: winner,
      aiChoice: null,
    });
    this.later(() => playSound('coin'), 350);
    this.later(() => playSound('coin'), 700);
    this.later(() => {
      if (this.state.screen !== 'toss') return;
      const aiChoosing = this.state.mode === 'ai' && winner === 1;
      this.set({
        tossStage: 'choice',
        aiChoice: aiChoosing ? (Math.random() < 0.5 ? 'bat' : 'bowl') : null,
      });
    }, 1300);
  }

  startFromToss(choice?: BatBowl) {
    const state = this.state;
    if (state.screen !== 'toss' || state.tossWinner === null) return;

    const finalChoice =
      state.mode === 'ai' && state.tossWinner === 1 ? state.aiChoice : choice;
    if (finalChoice !== 'bat' && finalChoice !== 'bowl') return;

    playSound('tap');
    const batFirst = (finalChoice === 'bat' ? state.tossWinner : 1 - state.tossWinner) as PlayerIndex;
    this.clearTimers();
    this.session += 1;
    this.set({
      batFirst,
      scores: [0, 0],
      wicketsOut: [0, 0],
      ballsFaced: [0, 0],
      target: null,
      result: null,
      modal: state.mode === 'pvp' ? { kind: 'batFirst' } : null,
      locked: true,
    });

    if (state.mode === 'ai') this.startInnings(0);
  }

  /* ------------------------------ innings ----------------------------- */

  private startInnings(inn: 0 | 1) {
    this.clearTimers();
    const state = this.state;
    const batter = (inn === 0 ? state.batFirst : 1 - state.batFirst) as PlayerIndex;
    const scores: [number, number] = [...state.scores];
    const wicketsOut: [number, number] = [...state.wicketsOut];
    const ballsFaced: [number, number] = [...state.ballsFaced];
    scores[batter] = 0;
    wicketsOut[batter] = 0;
    ballsFaced[batter] = 0;

    playSound('flip');
    this.set({
      screen: 'game',
      inn,
      batter,
      scores,
      wicketsOut,
      ballsFaced,
      grid: buildGrid(),
      history: [],
      wLimit: state.wickets,
      freeHit: false,
      dbl: false,
      bonusWicketUsed: false,
      bonusFreeHitUsed: false,
      locked: true,
      over: false,
      paused: false,
      modal: null,
      toast: null,
      feed: null,
      aiHighlight: null,
      result: null,
    });
    this.unlockAfter(UNLOCK_DELAY);
  }

  startFirstInnings() {
    playSound('tap');
    this.startInnings(0);
  }

  startSecondInnings() {
    playSound('tap');
    this.startInnings(1);
  }

  /* -------------------------------- ball ------------------------------ */

  pick(index: number, fromAI = false) {
    const state = this.state;
    if (!fromAI && !isHumanBatting(state.mode, state.batter)) return;
    if (
      state.screen !== 'game' ||
      state.locked ||
      state.over ||
      state.paused ||
      state.modal
    ) {
      return;
    }
    const cell = state.grid[index];
    if (!cell || cell.open) return;

    const batter = state.batter;
    const grid = state.grid.slice();
    grid[index] = { ...cell, open: true };
    playSound('tap');
    playSound('scribble');

    /* Power-up boxes do not use up a ball. */
    if (cell.v === 'FH' || cell.v === '2X') {
      this.set({
        grid,
        locked: true,
        aiHighlight: null,
        freeHit: cell.v === 'FH' ? true : state.freeHit,
        dbl: cell.v === '2X' ? true : state.dbl,
      });
      this.addHistoryEntry(cell.v, 'power');
      playSound('power');
      hapticLight();
      this.showToast(
        cell.v === 'FH' ? 'FREE HIT! Next ball is safe' : '2X RUN! Next ball counts double',
      );
      this.unlockAfter(UNLOCK_DELAY);
      return;
    }

    /* A normal ball. */
    let runs = 0;
    let out = false;
    let saved = false;
    if (cell.v === 'W') {
      if (state.freeHit) saved = true;
      else out = true;
    } else {
      runs = Number(cell.v as CellValue) * (state.dbl ? 2 : 1);
    }
    const doubled = state.dbl && !out && !saved && cell.v !== 0;

    const scores: [number, number] = [...state.scores];
    scores[batter] += runs;
    const wicketsOut: [number, number] = [...state.wicketsOut];
    if (out) wicketsOut[batter] += 1;
    const ballsFaced: [number, number] = [...state.ballsFaced];
    ballsFaced[batter] += 1;

    this.set({
      grid,
      scores,
      wicketsOut,
      ballsFaced,
      freeHit: false,
      dbl: false,
      locked: true,
      aiHighlight: null,
    });
    this.addHistoryEntry(
      out ? 'W' : String(runs),
      out ? 'wicket' : runs >= 4 ? 'boundary' : 'runs',
    );

    if (out) {
      playSound('out');
      hapticError();
      this.showFeed('out');
    } else if (saved) {
      playSound('power');
      hapticLight();
      this.showFeed('safe');
      this.showToast('Free Hit saved the wicket!');
    } else if (runs >= 6) {
      playSound('six');
      hapticSuccess();
      this.showFeed('six');
    } else if (runs >= 4) {
      playSound('four');
      hapticMedium();
      this.showFeed('four');
    } else if (runs === 3) {
      playSound('three');
    } else if (runs === 2) {
      playSound('two');
    } else if (runs === 1) {
      playSound('run');
    } else {
      playSound('dot');
    }
    if (doubled) this.showToast(`2X = ${runs} runs!`);

    /* End of innings checks. */
    const balls = totalBalls(state.overs);
    if (state.inn === 1 && state.target !== null && scores[batter] >= state.target) {
      this.later(() => this.endInnings(), INNINGS_PAUSE);
      return;
    }
    if (ballsFaced[batter] >= balls) {
      this.later(() => this.endInnings(), INNINGS_PAUSE);
      return;
    }
    if (wicketsOut[batter] >= state.wLimit) {
      if (isHumanBatting(state.mode, batter) && !state.bonusWicketUsed) {
        this.later(() => {
          if (this.state.screen === 'game' && !this.state.over) {
            this.set({ modal: { kind: 'bonusWicket' } });
          }
        }, 1200);
      } else {
        this.later(() => this.endInnings(), INNINGS_PAUSE);
      }
      return;
    }
    this.unlockAfter(BALL_PAUSE);
  }

  /* ----------------------------- bonus free hit ----------------------- */

  useBonusFreeHit() {
    const state = this.state;
    if (state.screen !== 'game' || state.over || state.locked || state.paused) return;
    if (state.bonusFreeHitUsed || !isHumanBatting(state.mode, state.batter)) return;
    this.set({ bonusFreeHitUsed: true, freeHit: true });
    playSound('power');
    hapticLight();
    this.showToast('FREE HIT! Next ball is safe');
  }

  /* --------------------------- innings / result ----------------------- */

  private endInnings() {
    const state = this.state;
    if (state.screen !== 'game' || state.over) return;
    this.clearTimers();
    if (state.inn === 0) {
      playSound('flip');
      this.set({
        over: true,
        locked: true,
        target: state.scores[state.batter] + 1,
        modal: { kind: 'inningsBreak' },
      });
    } else {
      this.finishMatch();
    }
  }

  private finishMatch() {
    const state = this.state;
    const names = this.names();
    const result = computeResult(
      state.mode,
      names,
      state.scores,
      state.wicketsOut,
      state.target ?? 0,
      state.batter,
      state.wLimit,
    );
    if (result.winner === -1) {
      playSound('tie');
      hapticWarning();
    } else if (this.state.mode === 'pvp' || result.winner === 0) {
      playSound('win');
      hapticSuccess();
    } else {
      playSound('lose');
      hapticError();
    }

    this.set({
      screen: 'result',
      over: true,
      locked: true,
      modal: null,
      feed: null,
      toast: null,
      paused: false,
      result,
    });
  }

  /* -------------------------------- modals ---------------------------- */

  openHowTo() {
    playSound('tap');
    this.set({ modal: { kind: 'howto' } });
  }

  closeModal() {
    playSound('tap');
    this.set({ modal: null });
  }

  acceptBonusWicket() {
    playSound('power');
    hapticSuccess();
    this.set({
      bonusWicketUsed: true,
      wLimit: this.state.wLimit + 1,
      modal: null,
      locked: false,
    });
    this.showToast('+1 Wicket!');
  }

  declineBonusWicket() {
    playSound('tap');
    this.set({ modal: null });
    this.endInnings();
  }

  openQuit() {
    if (this.state.screen !== 'game') return;
    playSound('tap');
    this.set({ paused: true, modal: { kind: 'quit' } });
  }

  cancelQuit() {
    playSound('tap');
    this.set({ modal: null, paused: false, locked: this.state.over });
    this.scheduleAI();
  }

  confirmQuit() {
    this.showMenu();
  }

  /* -------------------------------- sound ----------------------------- */

  toggleSound() {
    const soundOn = !this.state.soundOn;
    setSoundMuted(!soundOn);
    this.set({ soundOn });
    if (soundOn) playSound('tap');
  }

  /* --------------------------- derived text --------------------------- */
}
