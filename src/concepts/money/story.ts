import type { StoryScene } from '../../kid/BlockStory';
import { COINS, NOTES, type CoinId, type NoteId } from './Money';

/*
 * Coins and notes for the money explainers, built from BlockStory's pieces (dots, text, boxes) in the same colours and
 * sizes as the coins in the tasks (Money.tsx), so a coin looks the same in the explainer as in the levels.
 */

const INK = '#2B2A4C';
export const STORY_SCALE = 2.4;

/** The pieces of one coin, named `${name}-…`, centred on (x, y). */
export function addCoin(s: StoryScene, name: string, id: CoinId, x: number, y: number, o = 1, k = STORY_SCALE) {
  const c = COINS[id], r = c.r * k;
  s[`${name}-ring`] = { kind: 'dot', x, y, r, fill: c.ring, stroke: c.unit === '€' ? '#8E8F99' : c.ring, o };
  s[`${name}-face`] = { kind: 'dot', x, y, r: c.centre ? r * 0.7 : r * 0.84, fill: c.centre ?? c.face, o };
  if (c.unit === '€') s[`${name}-v`] = { kind: 'text', x, y: y + r * 0.22, text: `${c.v} €`, size: r * 0.62, fill: INK, o, weight: 700 };
  else {
    const big = String(c.v).length > 1 ? r * 0.72 : r * 0.86;
    s[`${name}-v`] = { kind: 'text', x, y: y + big * 0.2, text: String(c.v), size: big, fill: INK, o, weight: 700 };
    s[`${name}-u`] = { kind: 'text', x, y: y + r * 0.62, text: 'ct', size: r * 0.34, fill: INK, o, weight: 700 };
  }
}

/** A note, its pieces named `${name}-…`, centred on (x, y). */
export function addNote(s: StoryScene, name: string, id: NoteId, x: number, y: number, o = 1) {
  const n = NOTES[id], w = 230, h = 122;
  s[`${name}-ring`] = { kind: 'box', x: x - w / 2, y: y - h / 2, w, h, r: 10, stroke: n.edge, fill: n.fill, o };
  s[`${name}-v`] = { kind: 'text', x, y: y + h * 0.16, text: `${n.v} €`, size: h * 0.46, fill: INK, o, weight: 700 };
}

const PARTS = ['ring', 'face', 'v', 'u'];
/** Moves a coin's pieces so it's centred on (x, y). */
export function moveCoin(s: StoryScene, name: string, x: number, y: number) {
  const ring = s[`${name}-ring`] as { x: number; y: number };
  const dx = x - ring.x, dy = y - ring.y;
  for (const p of PARTS) { const q = s[`${name}-${p}`] as { x: number; y: number } | undefined; if (q) { q.x += dx; q.y += dy; } }
}
/** Shows or hides a coin's or note's pieces. */
export function fade(s: StoryScene, name: string, o: number) {
  for (const p of PARTS) { const q = s[`${name}-${p}`] as { o: number } | undefined; if (q) q.o = o; }
}
