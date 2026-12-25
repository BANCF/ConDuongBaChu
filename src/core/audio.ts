// Phát âm thanh qua WebAudio. Nguồn mẫu: docs/06-nguon-va-giay-phep.md
import { SOUNDS } from '../assets';
import { rand } from './math';
import { game } from './state';
import { opts } from './tuy-chon';

export let soundOn = true;

// âm thanh: mẫu CC0 (game-assets, Kenney)
export let audioCtx: AudioContext | null = null;

export const soundBuffers: Record<string, AudioBuffer> = {};

export const wakeAudio = () => {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      for (const k in SOUNDS) {
        audioCtx.decodeAudioData(
          SOUNDS[k].slice(0),
          (q) => (soundBuffers[k] = q),
          () => {},
        );
      }
    }
    audioCtx.resume();
  } catch {}
};

const lastPlayed: Record<string, number> = {};

export const playSound = (k: string, rate = 1, v = 0.5) => {
  if (!soundOn || !opts.am || !audioCtx || !soundBuffers[k] || !game || game.mode == 'menu') {
    return;
  }
  // tiếng từ người chơi khác nhỏ dần theo khoảng cách, và không chặn tiếng của mình (O07A)
  const xa = game.nghe ?? 1;
  const id = game.khung ? '~' + k : k;
  const n = audioCtx.currentTime;
  if (xa < 0.04 || n - (lastPlayed[id] || 0) < 0.045) {
    return;
  }
  lastPlayed[id] = n;
  const s = audioCtx.createBufferSource();
  const g = audioCtx.createGain();
  s.buffer = soundBuffers[k];
  s.playbackRate.value = rate * rand(0.94, 1.06);
  g.gain.value = v * opts.am * xa;
  s.connect(g).connect(audioCtx.destination);
  s.start();
};

export function setSoundOn(value) {
  soundOn = value;
}
