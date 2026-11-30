/**
 * Sound for children who can't read yet. Questions, praise and explanations are read aloud by the narration voice
 * (recordings made with Kokoro, see voice.ts), and short sound effects are synthesised on the spot, so there are no audio files.
 * One switch in the top bar turns all of it on or off; the choice is remembered on this device.
 */
import { audioContext, line, playLines, stopVoice } from './voice';

export { stopVoice };

const KEY = 'moving-maths:sound';
let on = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();
const listeners = new Set<() => void>();

export const soundOn = () => on;
export function setSoundOn(value: boolean) {
  on = value;
  try {
    localStorage.setItem(KEY, value ? 'on' : 'off');
  } catch {
    /* not remembered, still works */
  }
  if (!value) stopVoice();
  listeners.forEach((l) => l());
}
export function onSoundChange(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * Reads a line, or several one after another, with the recorded narration voice, replacing anything still being
 * read. `force` reads even with sound off (the speaker buttons). There is deliberately no fallback to the
 * browser's own voice: if a recording isn't available, VoiceStatus shows a message instead.
 */
export function speak(text: string | string[], force = false) {
  if ((!on && !force) || typeof window === 'undefined') return;
  const lines = (Array.isArray(text) ? text : [text]).filter(Boolean);
  if (lines.length) void playLines(lines);
}

/**
 * Reads a line and resolves when it has been read, for animations that wait for the narration. With sound off (or
 * a recording missing) it waits about as long as reading the line takes instead, so the pace stays the same.
 */
export async function narrate(text: string): Promise<void> {
  const reading = () => new Promise<void>((r) => setTimeout(r, Math.max(1600, text.split(/\s+/).length * 420)));
  if (!on || typeof window === 'undefined') return reading();
  const result = await playLines([text]);
  if (result === 'failed') return reading();
}

/** Fetches the recordings of lines that will be needed soon, so they play without a wait. */
export function prepare(texts: string[]) {
  if (!on || typeof window === 'undefined') return;
  for (const t of texts) if (t) void line(t);
}

const audio = audioContext;

/** Plays notes: [frequency in Hz, start in s, length in s]. */
function notes(list: [number, number, number][], type: OscillatorType = 'triangle', volume = 0.16) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + 0.01;
  for (const [f, start, len] of list) {
    const osc = a.createOscillator(), gain = a.createGain();
    osc.type = type;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, t0 + start);
    gain.gain.linearRampToValueAtTime(volume, t0 + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
    osc.connect(gain).connect(a.destination);
    osc.start(t0 + start);
    osc.stop(t0 + start + len + 0.05);
  }
}

export type Effect = 'tap' | 'right' | 'wrong' | 'levelup' | 'badge';

export function sfx(effect: Effect) {
  if (!on) return;
  if (effect === 'tap') notes([[660, 0, 0.06]], 'sine', 0.08);
  if (effect === 'right') notes([[523, 0, 0.14], [659, 0.09, 0.14], [784, 0.18, 0.3]]);
  if (effect === 'wrong') notes([[330, 0, 0.16], [262, 0.12, 0.26]], 'sine', 0.12);
  if (effect === 'levelup') notes([[523, 0, 0.15], [659, 0.12, 0.15], [784, 0.24, 0.15], [1047, 0.36, 0.5], [784, 0.36, 0.5]]);
  if (effect === 'badge') notes([[1319, 0, 0.12], [1568, 0.08, 0.12], [2093, 0.16, 0.35]], 'sine', 0.1);
}
