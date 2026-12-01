import type { Step } from '../../kid/Storyboard';
import { towerColour } from '../part-whole/Towers';

/*
 * The explainer for "Crossing ten", as a storyboard (src/kid/Storyboard.tsx; the strategy is in
 * docs/design-decisions.md, "Explainer animations"). The same thirteen blocks tell all three stories:
 *
 *   1. Make ten. Eight stands in a ten frame and needs two more. Five gives two blocks to Eight, so 8 + 5 = 8 + 2 + 3;
 *      the full ten turns into Ten and the three left turn into Three: 10 + 3 = 13.
 *   2. Back to ten. Take five away from thirteen: five is three and two. The three ones go first, back to ten; then
 *      two blocks of the ten. Eight is left: 13 − 5 = 13 − 3 − 2 = 10 − 2 = 8.
 *   3. Near doubles. Thirteen stands as six and seven. Seven is six and one more, so 6 + 7 = 6 + 6 + 1: a double
 *      (twelve) and one more.
 *
 * Blocks 0–7 are Eight, 8–12 are Five (12 on top). Everything is placed on a fixed 1200 × 570 stage (SVG user units).
 */

export const STAGE = { w: 1200, h: 570 };
export const U = 38;
export const G = 486;
/** The ten frame's column, the column beside it, and a place to step aside to. */
export const X = { ten: 230, side: 330, aside: 430 };
const LIFT = 96;

interface Block { x: number; y: number; fill: string; stroke: string; o: number }
interface Text { x: number; y: number; o: number }

export interface Scene {
  blocks: Block[];
  /** Opacity of the ten frame's empty places, and of the ring round its last two. */
  frame: number;
  need: number;
  labels: Record<string, Text>;
  facts: number[];
}

export const LABEL_TEXT: Record<string, string> = { eight: '8', five: '5', ten: '10', three: '3', eight2: '8', six: '6', seven: '7', six2: '6', one: '1' };

/** The facts on the right, in three groups that take turns in the same place. */
export const FACTS: { text: string; x: number; y: number }[] = [
  { text: '8 + 5', x: 860, y: 190 },
  { text: '= 8 + 2 + 3', x: 860, y: 280 },
  { text: '= 10 + 3 = 13', x: 860, y: 370 },
  { text: '13 − 5', x: 860, y: 190 },
  { text: '= 13 − 3 − 2', x: 860, y: 280 },
  { text: '= 10 − 2 = 8', x: 860, y: 370 },
  { text: '6 + 7', x: 860, y: 190 },
  { text: '= 6 + 6 + 1', x: 860, y: 280 },
  { text: '= 12 + 1 = 13', x: 860, y: 370 },
];

const at = (x: number, row: number, lifted = false) => ({ x, y: G - (row + 1) * U - (lifted ? LIFT : 0) });
const paint = (b: Block, c: { fill: string; border: string }) => { b.fill = c.fill; b.stroke = c.border; };
const label = (x: number, o = 0): Text => ({ x: x + U / 2, y: G + 50, o });

function start(): Scene {
  const blocks: Block[] = Array.from({ length: 13 }, (_, k) => {
    const c = k < 8 ? towerColour(8, k) : towerColour(5, k - 8);
    return { ...at(k < 8 ? X.ten : X.side, k < 8 ? k : k - 8), fill: c.fill, stroke: c.border, o: 1 };
  });
  const labels: Record<string, Text> = {
    eight: label(X.ten), five: label(X.side), ten: label(X.ten), three: label(X.side), eight2: label(X.ten),
    six: label(X.ten), seven: label(X.side), six2: label(X.side), one: label(X.aside),
  };
  return { blocks, frame: 0, need: 0, labels, facts: FACTS.map(() => 0) };
}
export const START = start();

const show = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s.labels[id].o = 1; });
const hide = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s.labels[id].o = 0; });
const facts = (s: Scene, ...ks: number[]) => { s.facts = s.facts.map((_, k) => (ks.includes(k) ? 1 : 0)); };

export const STEPS: Step<Scene>[] = [
  { say: 'Meet Eight and Five!', caption: '8 and 5', change: (s) => { show(s, 'eight', 'five'); facts(s, 0); }, small: true },
  { say: 'Eight wants to be a ten. It needs two more blocks.', caption: '8 needs 2 more to make 10.', change: (s) => { s.frame = 1; s.need = 1; } },
  {
    say: 'Watch Five give two blocks to Eight!', caption: '5 = 2 + 3',
    change: (s) => {
      [12, 11].forEach((k, i) => Object.assign(s.blocks[k], at(X.ten, 8 + i)));
      [8, 9, 10].forEach((k, i) => paint(s.blocks[k], towerColour(3, i)));
      s.need = 0; hide(s, 'five'); facts(s, 0, 1);
    },
  },
  {
    say: 'Now the ten is full. It’s a ten!', caption: 'A full ten!',
    change: (s) => {
      for (let k = 0; k < 8; k++) paint(s.blocks[k], towerColour(10, k));
      paint(s.blocks[11], towerColour(10, 9)); paint(s.blocks[12], towerColour(10, 8));
      s.frame = 0; hide(s, 'eight'); show(s, 'ten', 'three');
    },
  },
  { say: 'Ten and three make thirteen.', caption: '10 + 3 = 13', change: (s) => { facts(s, 0, 1, 2); } },
  { say: 'Now take five away from thirteen.', caption: '13 − 5', change: (s) => { facts(s, 3); }, small: true },
  {
    say: 'Five is three and two. First take away the three, and we’re back to ten!', caption: '13 − 3 = 10',
    change: (s) => { [8, 9, 10].forEach((k, i) => Object.assign(s.blocks[k], at(X.side, i, true), { o: 0.15 })); hide(s, 'three'); facts(s, 3, 4); },
  },
  {
    say: 'Then take two more from the ten. Eight are left.', caption: '10 − 2 = 8',
    change: (s) => {
      [12, 11].forEach((k, i) => Object.assign(s.blocks[k], at(X.ten, 8 + i, true), { o: 0.15 }));
      for (let k = 0; k < 8; k++) paint(s.blocks[k], towerColour(8, k));
      hide(s, 'ten'); show(s, 'eight2'); facts(s, 3, 4, 5);
    },
  },
  {
    say: 'Now all thirteen blocks stand as six and seven.', caption: '13 = 6 + 7',
    change: (s) => {
      s.blocks.forEach((b, k) => {
        Object.assign(b, k < 6 ? at(X.ten, k) : at(X.side, k - 6), { o: 1 });
        paint(b, k < 6 ? towerColour(6, k) : towerColour(7, k - 6));
      });
      hide(s, 'eight2'); show(s, 'six', 'seven'); facts(s, 6);
    },
  },
  {
    say: 'Seven is six and one more. Watch the one step out!', caption: '7 = 6 + 1',
    change: (s) => {
      Object.assign(s.blocks[12], at(X.aside, 0)); paint(s.blocks[12], towerColour(1, 0));
      for (let k = 6; k < 12; k++) paint(s.blocks[k], towerColour(6, k - 6));
      hide(s, 'seven'); show(s, 'six2', 'one'); facts(s, 6, 7);
    },
  },
  { say: 'Two sixes are a double. Six and six make twelve, and one more makes thirteen!', caption: '6 + 6 = 12, and 1 more is 13.', change: (s) => { facts(s, 6, 7, 8); } },
];

/** Every line the explainer says, for the recording script. */
export const NARRATION = STEPS.map((s) => s.say);
