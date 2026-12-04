import { UNIT_BLOCK } from '../part-whole/Towers';
import { BlockStory, show, hide, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';

/*
 * The first explainer of "Length in centimetres" (P1.8). Ten 1-cm cubes stand in a row; each is one centimetre. Marks
 * go where the cubes meet and numbers under them, 0 at the start: the cubes become a ruler (a number line, P1.2). A
 * ribbon laid from zero ends at 6: six centimetres. Moved to start at 3, it ends at 9: still six centimetres; count the
 * spaces, not the marks (9 − 3 = 6).
 */

const U = 80, X0 = 200, RY = 330, INK = '#2B2A4C';
const x = (v: number) => X0 + v * U;

function start(): StoryScene {
  const s: StoryScene = {};
  for (let k = 0; k < 10; k++) s[`c${k}`] = { kind: 'block', x: x(k), y: RY - U, u: U, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: 1 };
  s.base = { kind: 'line', x1: x(0), y1: RY, x2: x(10), y2: RY, stroke: INK, width: 5, o: 0 };
  for (let v = 0; v <= 10; v++) {
    s[`t${v}`] = { kind: 'line', x1: x(v), y1: RY, x2: x(v), y2: RY + 30, stroke: INK, width: 5, o: 0 };
    s[`n${v}`] = { kind: 'text', x: x(v), y: RY + 74, text: String(v), size: 40, fill: INK, o: 0, weight: 700 };
  }
  // a ribbon, as in the tasks (a plain box draws it; a pencil's tip it can't)
  s.ribbon = { kind: 'box', x: x(0), y: RY - 62, w: 6 * U, h: 30, r: 4, stroke: '#A52D31', fill: '#E5484D', o: 0 };
  s.spaces = { kind: 'box', x: x(3), y: RY - 6, w: 6 * U, h: 12, r: 6, stroke: '#1E9A4E', fill: '#BFEBCF', o: 0 };
  s.e1 = { kind: 'text', x: 600, y: 90, text: '6 cm', size: 54, fill: INK, o: 0, weight: 700 };
  s.e2 = { kind: 'text', x: 600, y: 90, text: '9 − 3 = 6', size: 54, fill: INK, o: 0, weight: 700 };
  return s;
}

const ticks = (s: StoryScene) => { show(s, 'base'); for (let v = 0; v <= 10; v++) show(s, `t${v}`, `n${v}`); };

const STEPS: Step<StoryScene>[] = [
  { say: 'Here are ten little cubes in a row. Each cube is one centimetre long.', caption: '1 cube = 1 cm', change: () => {} },
  { say: 'Put a mark where the cubes meet, and number the marks from zero.', caption: '0, 1, 2, 3…', change: ticks },
  { say: 'Take the cubes away: now it’s a ruler, a number line in centimetres.', caption: 'A ruler', change: (s) => { for (let k = 0; k < 10; k++) hide(s, `c${k}`); } },
  { say: 'Lay the ribbon so it starts at zero. It ends at six: it is six centimetres long.', caption: '6 cm', change: (s) => show(s, 'ribbon', 'e1') },
  { say: 'Move the ribbon along. It starts at three and ends at nine.', caption: 'From 3 to 9', change: (s) => { Object.assign(s.ribbon, { x: x(3) }); hide(s, 'e1'); } },
  { say: 'It is still six centimetres long. Count the spaces, not the marks: nine take away three is six.', caption: '9 − 3 = 6', change: (s) => show(s, 'spaces', 'e2') },
];

const START = start();
export const NARRATION = STEPS.map((s) => s.say);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Cubes become a ruler" />;
}
