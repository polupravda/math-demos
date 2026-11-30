/**
 * The narration voice: recordings made in advance with Kokoro-82M (kokoro-js, Apache-2.0), voice af_heart at
 * speed 0.8, by `npm run voice` (scripts/voice.ts). Each line the app can say is a small MP3 in public/voice/,
 * listed in public/voice/manifest.json. Nothing is generated in the browser, so speech starts at once on any device.
 *
 * There is deliberately no fallback to the browser's own voice: if the recordings can't load, or a line has no
 * recording, the app shows a message (VoiceStatus) instead.
 */
import { normalise } from './lines';

export type VoiceState = 'off' | 'loading' | 'ready' | 'failed';

let state: VoiceState = 'off';
let error = '';
let manifest: Promise<Record<string, string> | null> | null = null;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());
export const onVoiceChange = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const voiceState = () => state;
/** What went wrong, when the state is 'failed'. */
export const voiceError = () => error;

function fail(why: string) {
  if (state === 'failed' && error === why) return;
  console.warn('Narration:', why);
  state = 'failed';
  error = why;
  notify();
}

let ctx: AudioContext | null = null;
export function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

const url = (path: string) => new URL(`voice/${path}`, document.baseURI).href;

/** Fetches a file, trying once more after a second if the first try fails (a dropped connection, a reload). */
async function get(path: string): Promise<Response> {
  try {
    const r = await fetch(url(path));
    if (r.ok) return r;
  } catch {
    /* try again below */
  }
  await new Promise((r) => setTimeout(r, 1000));
  const r = await fetch(url(path));
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
}

function loadManifest() {
  if (!manifest) {
    state = 'loading';
    notify();
    manifest = get('manifest.json')
      .then((r) => r.json() as Promise<{ lines: Record<string, string> }>)
      .then((m) => {
        if (state !== 'failed') state = 'ready';
        notify();
        return m.lines;
      })
      .catch(() => {
        fail('The voice recordings couldn’t load. Check the internet connection and try again.');
        return null;
      });
  }
  return manifest;
}

/** The recording of a line, fetched and decoded once. Resolves to null (and shows the error) if there isn't one. */
export function line(text: string): Promise<AudioBuffer | null> {
  const key = normalise(text);
  let p = buffers.get(key);
  if (p) return p;
  p = loadManifest().then(async (lines) => {
    if (!lines) return null;
    const file = lines[key];
    if (!file) {
      fail(`There’s no recording for “${key}”. Run npm run voice to record it.`);
      return null;
    }
    try {
      const res = await get(file);
      const a = audioContext();
      if (!a) throw new Error('no audio');
      return await a.decodeAudioData(await res.arrayBuffer());
    } catch {
      fail('A voice recording couldn’t load. Check the internet connection and try again.');
      return null;
    }
  });
  buffers.set(key, p);
  p.then((b) => { if (!b) buffers.delete(key); });
  return p;
}

let playing: AudioBufferSourceNode[] = [];
let ticket = 0;

export function stopVoice() {
  ticket++;
  for (const src of playing) {
    try {
      src.stop();
    } catch {
      /* already stopped */
    }
  }
  playing = [];
}

/**
 * Plays lines one after another, replacing whatever was playing. Resolves when the last line has finished
 * ('done'), when something newer replaced it ('stopped'), or at once if a recording is missing ('failed').
 */
export async function playLines(texts: string[]): Promise<'done' | 'stopped' | 'failed'> {
  stopVoice();
  const mine = ticket;
  const bufs = await Promise.all(texts.map((t) => line(t)));
  if (mine !== ticket) return 'stopped'; // something newer was asked for
  if (bufs.some((b) => !b)) return 'failed'; // a line is missing
  const a = audioContext();
  if (!a) {
    fail('This browser can’t play sound.');
    return 'failed';
  }
  let at = a.currentTime + 0.03;
  let last: AudioBufferSourceNode | null = null;
  for (const buf of bufs as AudioBuffer[]) {
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(a.destination);
    src.start(at);
    playing.push(src);
    last = src;
    at += buf.duration + 0.12; // a short breath between lines
  }
  return new Promise((done) => { last!.onended = () => done(mine === ticket ? 'done' : 'stopped'); });
}

/** "Try again" in the error message: forget everything and load the recordings again. */
export function restartVoice() {
  manifest = null;
  buffers.clear();
  state = 'off';
  error = '';
  notify();
  void loadManifest();
}
