import { useSyncExternalStore } from 'react';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

export type SoundName =
  | 'tap'
  | 'dot'
  | 'run'
  | 'two'
  | 'three'
  | 'four'
  | 'six'
  | 'out'
  | 'power'
  | 'coin'
  | 'flip'
  | 'scribble'
  | 'intro'
  | 'win'
  | 'lose'
  | 'tie';

const SOURCES: Record<SoundName, number> = {
  tap: require('../../assets/sounds/tap.wav'),
  dot: require('../../assets/sounds/dot.wav'),
  run: require('../../assets/sounds/run.wav'),
  two: require('../../assets/sounds/two.wav'),
  three: require('../../assets/sounds/three.wav'),
  four: require('../../assets/sounds/four.wav'),
  six: require('../../assets/sounds/six.wav'),
  out: require('../../assets/sounds/out.wav'),
  power: require('../../assets/sounds/power.wav'),
  coin: require('../../assets/sounds/coin.wav'),
  flip: require('../../assets/sounds/flip.wav'),
  scribble: require('../../assets/sounds/scribble.wav'),
  intro: require('../../assets/sounds/intro.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
  tie: require('../../assets/sounds/tie.wav'),
};

const VOLUMES: Record<SoundName, number> = {
  tap: 0.42,
  dot: 0.3,
  run: 0.3,
  two: 0.4,
  three: 0.38,
  four: 0.46,
  six: 0.56,
  out: 0.66,
  power: 0.5,
  coin: 0.55,
  flip: 0.42,
  scribble: 0.28,
  intro: 0.66,
  win: 0.66,
  lose: 0.56,
  tie: 0.52,
};

const players: Partial<Record<SoundName, AudioPlayer>> = {};
const soundListeners = new Set<() => void>();
let muted = false;
let initialized = false;
let introPlayed = false;

function notifySoundListeners() {
  soundListeners.forEach((listener) => listener());
}

export function initSound() {
  if (initialized) return;
  initialized = true;
  try {
    void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
  } catch (error) {
    console.warn('Audio mode unavailable:', error);
  }
  (Object.keys(SOURCES) as SoundName[]).forEach((name) => {
    try {
      const player = createAudioPlayer(SOURCES[name]);
      player.volume = VOLUMES[name];
      players[name] = player;
    } catch (error) {
      // Sound is a nice-to-have; the game stays fully playable without it.
      console.warn(`Audio unavailable (${name}):`, error);
    }
  });
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(value: boolean) {
  if (muted === value) return;
  muted = value;
  notifySoundListeners();
}

export function toggleSoundMuted(): boolean {
  setSoundMuted(!muted);
  if (!muted) playSound('tap');
  return muted;
}

export function subscribeSound(listener: () => void): () => void {
  soundListeners.add(listener);
  return () => {
    soundListeners.delete(listener);
  };
}

export function useSoundMuted(): boolean {
  return useSyncExternalStore(subscribeSound, isSoundMuted, isSoundMuted);
}

export function playSound(name: SoundName) {
  if (muted) return;
  const player = players[name];
  if (!player) return;
  try {
    void player.seekTo(0).catch(() => {
      // The player may not be buffered yet; play() will start it when ready.
    });
    player.play();
  } catch {
    // Ignore transient playback errors (e.g. rapid repeated taps).
  }
}

/** The welcome jingle belongs to the cold start only, not every menu visit. */
export function playIntroOnce() {
  if (introPlayed) return;
  introPlayed = true;
  playSound('intro');
}
