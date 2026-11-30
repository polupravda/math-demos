import type { Step } from '../../kid/Storyboard';

/*
 * The explainer for "Number line and hundred square", as a storyboard (src/kid/Storyboard.tsx; the strategy is in
 * docs/design-decisions.md, "Explainer animations").
 *
 *   1. A number line from 0 to 20: every number has its place. 7 and 15 get markers; the one further along is
 *      greater, and the sign's open side faces it: 7 < 15.
 *   2. The line zooms out to 100: 64 lives between 60 and 70.
 *   3. Every number goes into a box, in one long row (a number track). The row is cut after every ten and the
 *      pieces are stacked: the hundred square.
 *   4. On the square: one step right is one more, left one less; one step down is ten more, up ten less.
 *      A column keeps its ones digit. Counting in 10s, 5s and 2s lights up columns.
 *
 * Everything is placed on a fixed 1200 × 570 stage (SVG user units).
 */

export const STAGE = { w: 1200, h: 570 };

/** The number line. */
export const LINE = { x0: 100, x1: 1100, y: 290 };
/** Boxes: their size, and where the track and the square stand. */
export const CELL = 48;
const GAP = 50;
const TRACK = { x: 100, y: 220 };
const SQUARE = { x: 350, y: 34 };

export type Hue = 'none' | 'focus' | 'one' | 'ten' | 'col';

export interface Scene {
  /** The number line shows `from` to `to`; ticks outside slide off the stage. */
  line: { from: number; to: number; o: number };
  markers: Record<'a' | 'b' | 'c', { v: number; o: number }>;
  labels: Record<string, { o: number }>;
  /** Box k (1–100): where it stands, whether it shows, its colour. */
  cells: { x: number; y: number; o: number; hue: Hue }[];
}

/** Labels: fixed text in fixed places; a step only fades them in and out. */
export const LABELS: { id: string; text: string; x: number; y: number; size: number }[] = [
  { id: 'less', text: '7 < 15', x: 600, y: 120, size: 84 },
  { id: 'greater', text: '15 > 7', x: 600, y: 210, size: 84 },
];

export const xOf = (v: number, line: Scene['line']) => LINE.x0 + ((v - line.from) / (line.to - line.from)) * (LINE.x1 - LINE.x0);

const trackAt = (k: number) => ({ x: TRACK.x + (k - 1) * GAP, y: TRACK.y });
const squareAt = (k: number) => ({ x: SQUARE.x + ((k - 1) % 10) * GAP, y: SQUARE.y + Math.floor((k - 1) / 10) * GAP });

function start(): Scene {
  return {
    line: { from: 0, to: 20, o: 1 },
    markers: { a: { v: 7, o: 0 }, b: { v: 15, o: 0 }, c: { v: 64, o: 0 } },
    labels: Object.fromEntries(LABELS.map((l) => [l.id, { o: 0 }])),
    cells: Array.from({ length: 100 }, (_, i) => ({ ...trackAt(i + 1), o: 0, hue: 'none' as Hue })),
  };
}
export const START = start();

const paint = (s: Scene, hue: Hue, ks: number[]) => ks.forEach((k) => { s.cells[k - 1].hue = hue; });
const clear = (s: Scene) => s.cells.forEach((c) => { c.hue = 'none'; });
const range = (from: number, to: number, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

export const STEPS: Step<Scene>[] = [
  // ----- the number line -----
  { say: 'This is a number line. Every number has its own place on it.', caption: 'Every number has its place.', change: () => {} },
  { say: 'Seven lives here.', caption: '7', change: (s) => { s.markers.a.o = 1; }, small: true },
  { say: 'And fifteen lives here, further along.', caption: '15', change: (s) => { s.markers.b.o = 1; }, small: true },
  { say: 'The further along the line, the greater the number. Seven is less than fifteen.', caption: '7 is less than 15.', change: (s) => { s.labels.less.o = 1; } },
  { say: 'Fifteen is greater than seven. The open side of the sign always faces the greater number.', caption: '15 is greater than 7.', change: (s) => { s.labels.greater.o = 1; } },
  {
    say: 'Now let’s zoom out. The line goes all the way to one hundred!', caption: 'From 0 to 100',
    change: (s) => { s.line = { from: 0, to: 100, o: 1 }; s.markers.a.o = 0; s.markers.b.o = 0; s.labels.less.o = 0; s.labels.greater.o = 0; },
  },
  { say: 'Where does sixty-four live? Between sixty and seventy, a little past the middle.', caption: '64 is between 60 and 70.', change: (s) => { s.markers.c.o = 1; } },

  // ----- from a track to the hundred square -----
  {
    say: 'Now let’s put every number in a box, one after the other.', caption: 'A box for every number',
    change: (s) => { s.line.o = 0; s.markers.c.o = 0; s.cells.forEach((c) => { c.o = 1; }); },
  },
  {
    say: 'The row is far too long! Let’s cut it after every ten, and stack the pieces.', caption: 'Cut after every 10, and stack the rows.',
    change: (s) => s.cells.forEach((c, i) => Object.assign(c, squareAt(i + 1))),
  },
  { say: 'This is the hundred square.', caption: 'The hundred square', change: () => {} },

  // ----- moving around the square -----
  { say: 'Find thirty-four.', caption: '34', change: (s) => paint(s, 'focus', [34]), small: true },
  { say: 'One step right is one more: thirty-five. One step left is one less: thirty-three.', caption: '→ 1 more: 35  ·  ← 1 less: 33', change: (s) => paint(s, 'one', [33, 35]) },
  { say: 'One step down is ten more: forty-four. One step up is ten less: twenty-four.', caption: '↓ 10 more: 44  ·  ↑ 10 less: 24', change: (s) => paint(s, 'ten', [24, 44]) },
  {
    say: 'All the numbers in thirty-four’s column end in four.', caption: '4, 14, 24, 34 … 94',
    change: (s) => { clear(s); paint(s, 'col', range(4, 94, 10)); paint(s, 'focus', [34]); },
  },

  // ----- counting in steps -----
  { say: 'Counting in tens goes straight down: ten, twenty, thirty, all the way to one hundred.', caption: '10, 20, 30 … 100', change: (s) => { clear(s); paint(s, 'col', range(10, 100, 10)); } },
  { say: 'Counting in fives lights up two columns: five, ten, fifteen, twenty.', caption: '5, 10, 15, 20 …', change: (s) => { clear(s); paint(s, 'col', range(5, 100, 5)); } },
  { say: 'And counting in twos lights up every other column: two, four, six, eight.', caption: '2, 4, 6, 8 …', change: (s) => { clear(s); paint(s, 'col', range(2, 100, 2)); } },
];

/** Every line the explainer says, for the recording script. */
export const NARRATION = STEPS.map((s) => s.say);
