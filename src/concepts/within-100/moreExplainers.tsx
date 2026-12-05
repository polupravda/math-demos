import { UNIT_BLOCK, towerColour } from '../part-whole/Towers';
import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { SHAPES, ShapesIcon } from './Shapes';

/*
 * Adding in columns (before *Column starters*; see "Explainers before what they explain" in docs/design-decisions.md).
 * 38 + 25 written in columns, tens under tens and ones under ones, under a ten-stick and a cube. The ones first:
 * 8 + 5 = 13, one ten and three ones; the 3 goes under the ones, the ten goes over to the tens as a small 1 above them;
 * then the tens: 3 + 2 + 1 = 6. 38 + 25 = 63.
 */

const INK = '#2B2A4C', HI = '#FFC531';
const X = { op: 430, t: 540, o: 650 };
const Y = { head: 70, carry: 165, a: 250, b: 335, line: 365, ans: 450 };

function start(): StoryScene {
  const s: StoryScene = {};
  // the ten-stick and the cube over the columns
  for (let k = 0; k < 4; k++) { const c = towerColour(10, k); s[`stick${k}`] = { kind: 'block', x: X.t - 11, y: Y.head - 12 + k * 22 - 40, u: 22, fill: c.fill, stroke: c.border, o: 1 }; }
  s.cube = { kind: 'block', x: X.o - 14, y: Y.head - 6, u: 28, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: 1 };
  const num = (x: number, y: number, t: string, size = 80, fill = INK) => ({ kind: 'text' as const, x, y, text: t, size, fill, o: 1 });
  s.a3 = num(X.t, Y.a, '3'); s.a8 = num(X.o, Y.a, '8');
  s.plus = num(X.op, Y.b, '+', 70, '#7A7799'); s.b2 = num(X.t, Y.b, '2'); s.b5 = num(X.o, Y.b, '5');
  s.line = { kind: 'line', x1: X.op - 40, y1: Y.line, x2: X.o + 50, y2: Y.line, stroke: INK, width: 6, o: 1 };
  s.ringO = { kind: 'box', x: X.o - 48, y: Y.a - 80, w: 96, h: 190, stroke: HI, o: 0, r: 24 };
  s.ringT = { kind: 'box', x: X.t - 48, y: Y.carry - 55, w: 96, h: 275, stroke: HI, o: 0, r: 24 };
  s.side = num(930, 260, '8 + 5 = 13', 54); s.side.o = 0;
  s.side2 = num(930, 340, '13 = 10 + 3', 54); s.side2.o = 0;
  s.ans3 = num(X.o, Y.ans, '3', 80, '#1E9A4E'); s.ans3.o = 0;
  s.carry = num(X.t, Y.carry, '1', 50, '#B58900'); s.carry.o = 0;
  s.ans6 = num(X.t, Y.ans, '6', 80, '#1E9A4E'); s.ans6.o = 0;
  s.side3 = num(930, 420, '3 + 2 + 1 = 6', 54); s.side3.o = 0;
  s.done = num(600, 545, '38 + 25 = 63', 50); s.done.o = 0;
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Let’s add thirty-eight and twenty-five in columns. Tens go under tens, and ones go under ones.', caption: 'Tens under tens, ones under ones', change: () => {} },
  { say: 'Start with the ones: eight and five make thirteen.', caption: '8 + 5 = 13', change: (s) => show(s, 'ringO', 'side') },
  { say: 'Thirteen is one ten and three ones. The three goes under the ones.', caption: '13 = 10 + 3', change: (s) => show(s, 'side2', 'ans3') },
  { say: 'The ten goes over to the tens. We write a little one above them.', caption: 'The ten goes to the tens.', change: (s) => { hide(s, 'ringO'); show(s, 'carry'); } },
  { say: 'Now the tens: three, two, and the one we carried make six.', caption: '3 + 2 + 1 = 6', change: (s) => show(s, 'ringT', 'side3', 'ans6') },
  { say: 'Thirty-eight plus twenty-five is sixty-three.', caption: '38 + 25 = 63', change: (s) => { hide(s, 'ringT'); show(s, 'done'); } },
];

const START = start();

/*
 * Shapes as numbers (before *Shape starters*). A shape stands for a number, and the same shape is always the same
 * number. Two circles make 8: under each circle stand the same blocks, four and four, so the circle is 4. Then a circle
 * and a square make 7: the circle is still 4, so the square is 3.
 */
const EQ = '#F2711C', OP = '#7A7799';
const L1 = 150, L2 = 455; // the two lines' middles
const SX = { a: 260, plus: 370, b: 480, eq: 590, total: 690, res: 900, resEq: 990, resN: 1080 };

function shapeStart(): StoryScene {
  const s: StoryScene = {};
  const txt = (x: number, mid: number, t: string, fill = INK, size = 84) => ({ kind: 'text' as const, x, y: mid + size * 0.35, text: t, size, fill, o: 0 });
  const circle = (x: number, y: number) => ({ kind: 'dot' as const, x, y, r: 42, fill: SHAPES.circle.fill, stroke: SHAPES.circle.stroke, o: 0 });
  const square = (x: number, y: number) => ({ kind: 'box' as const, x: x - 40, y: y - 40, w: 80, h: 80, r: 10, fill: SHAPES.square.fill, stroke: SHAPES.square.stroke, o: 0 });
  // line 1: ● + ● = 8, and the blocks under each circle
  s.c1 = circle(SX.a, L1); s.p1 = txt(SX.plus, L1, '+', OP); s.c2 = circle(SX.b, L1); s.e1 = txt(SX.eq, L1, '=', EQ); s.t1 = txt(SX.total, L1, '8');
  for (const [name, x] of [['ta', SX.a], ['tb', SX.b]] as const) {
    for (let k = 0; k < 4; k++) s[`${name}${k}`] = { kind: 'block', x: x - 17, y: L1 + 60 + k * 34, u: 34, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: 0 };
  }
  s.r1 = circle(SX.res, L1); s.r1e = txt(SX.resEq, L1, '=', EQ); s.r1n = txt(SX.resN, L1, '4', '#1E9A4E');
  // line 2: ● + ■ = 7
  s.c3 = circle(SX.a, L2); s.p2 = txt(SX.plus, L2, '+', OP); s.s1 = square(SX.b, L2); s.e2 = txt(SX.eq, L2, '=', EQ); s.t2 = txt(SX.total, L2, '7');
  s.r2 = square(SX.res, L2); s.r2e = txt(SX.resEq, L2, '=', EQ); s.r2n = txt(SX.resN, L2, '3', '#1E9A4E');
  return s;
}

const SHAPE_STEPS: Step<StoryScene>[] = [
  { say: 'A shape can stand for a number. The same shape is always the same number.', caption: 'Same shape, same number', change: (s) => show(s, 'c1', 'p1', 'c2', 'e1', 't1') },
  { say: 'Two circles make eight. Each circle hides the same number of blocks: four and four.', caption: '4 + 4 = 8', change: (s) => show(s, ...[0, 1, 2, 3].flatMap((k) => [`ta${k}`, `tb${k}`])) },
  { say: 'So the circle is four.', caption: 'The circle is 4.', change: (s) => show(s, 'r1', 'r1e', 'r1n') },
  { say: 'Now a circle and a square make seven.', caption: 'A circle and a square make 7.', change: (s) => { hide(s, ...[0, 1, 2, 3].flatMap((k) => [`ta${k}`, `tb${k}`])); show(s, 'c3', 'p2', 's1', 'e2', 't2'); } },
  { say: 'The circle is still four. Four and three make seven, so the square is three.', caption: 'The square is 3.', change: (s) => show(s, 'r2', 'r2e', 'r2n') },
];

const SHAPE_START = shapeStart();

export const within100Explainers: ExtraExplainer[] = [
  {
    id: 'shapes',
    title: 'Shapes as numbers',
    before: 'shape-start',
    Playground: ({ onPlay }) => <BlockStory start={SHAPE_START} steps={SHAPE_STEPS} onPlay={onPlay} label="Two circles make eight, so a circle is four" />,
    narration: SHAPE_STEPS.map((s) => s.say),
    thumb: <ShapesIcon size={44} />,
  },
  {
    id: 'columns',
    title: 'Adding in columns',
    before: 'col-start',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Thirty-eight plus twenty-five in columns" />,
    narration: STEPS.map((s) => s.say),
    thumb: <span className="thumb-num">38+25</span>,
  },
];
