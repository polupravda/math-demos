import { towerColour } from '../part-whole/Towers';
import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';

/*
 * The explainer of "Mixed: numbers to 20 and 100" (P1.M1): one number seen in each chapter's way, so the four chapters
 * read as one idea (docs/curriculum.md §6, "Mixed chapters"). Thirteen is a ten and three ones (Place value); it's three
 * steps past ten on the number line (Number line); it's a whole with parts ten and three, or eight and five
 * (Part-whole); and eight and five make it by filling a ten: 8 + 5 = 10 + 3 (Crossing ten).
 */

const U = 34, G = 500, X1 = 150, X2 = 210, INK = '#2B2A4C';
const LX = (n: number) => 520 + n * 30; // the number line, 0 to 20, across the top right
const LY = 90;
const BOND = { whole: { x: 830, y: 220 }, a: { x: 730, y: 380 }, b: { x: 930, y: 380 }, r: 52 };

/** Thirteen as a ten (white, red outline) and three ones (yellow). */
function asTenAndThree(s: StoryScene) {
  for (let k = 0; k < 13; k++) {
    const c = k < 10 ? towerColour(10, k) : towerColour(3, k - 10);
    Object.assign(s[`b${k}`], { x: k < 10 ? X1 : X2, y: G - ((k < 10 ? k : k - 10) + 1) * U, fill: c.fill, stroke: c.border });
  }
}
/** Thirteen as eight and five, each in its own colours. */
function asEightAndFive(s: StoryScene) {
  for (let k = 0; k < 13; k++) {
    const c = k < 8 ? towerColour(8, k) : towerColour(5, k - 8);
    Object.assign(s[`b${k}`], { x: k < 8 ? X1 : X2, y: G - ((k < 8 ? k : k - 8) + 1) * U, fill: c.fill, stroke: c.border });
  }
}

function start(): StoryScene {
  const s: StoryScene = {};
  for (let k = 0; k < 13; k++) s[`b${k}`] = { kind: 'block', x: 0, y: 0, u: U, fill: '#fff', stroke: '#000', o: 1 };
  asTenAndThree(s);
  const text = (x: number, y: number, t: string, size = 44, fill = INK) => ({ kind: 'text' as const, x, y, text: t, size, fill, o: 0 });
  s.name = text(X1 + 30, 105, '13', 64);
  s.pv = text(X1 + 30, 560 - 8, '10 + 3', 40);
  // the number line
  s.axis = { kind: 'line', x1: LX(0) - 16, y1: LY, x2: LX(20) + 16, y2: LY, stroke: '#C9C5DD', width: 6, o: 0 };
  for (let n = 0; n <= 20; n++) s[`tick${n}`] = { kind: 'line', x1: LX(n), y1: LY - (n % 5 ? 8 : 14), x2: LX(n), y2: LY + (n % 5 ? 8 : 14), stroke: '#8F8AB5', width: 3, o: 0 };
  for (const n of [0, 5, 10, 15, 20]) s[`num${n}`] = text(LX(n), LY + 44, String(n), 26);
  for (const n of [11, 12, 13]) s[`hop${n}`] = { kind: 'dot', x: LX(n), y: LY, r: 9, fill: '#F68D39', o: 0 };
  s.mark = { kind: 'dot', x: LX(13), y: LY - 34, r: 13, fill: '#E20881', o: 0 };
  s.markT = text(LX(13), LY - 56, '13', 30, '#E20881');
  // the bond
  s.lineA = { kind: 'line', x1: BOND.whole.x, y1: BOND.whole.y, x2: BOND.a.x, y2: BOND.a.y, stroke: '#B9B5D2', width: 6, o: 0 };
  s.lineB = { kind: 'line', x1: BOND.whole.x, y1: BOND.whole.y, x2: BOND.b.x, y2: BOND.b.y, stroke: '#B9B5D2', width: 6, o: 0 };
  for (const id of ['whole', 'a', 'b'] as const) s[`c-${id}`] = { kind: 'dot', x: BOND[id].x, y: BOND[id].y, r: BOND.r, fill: id === 'whole' ? '#FFF6DA' : '#fff', stroke: id === 'whole' ? '#FFC531' : '#C9C5DD', o: 0 };
  s.tWhole = text(BOND.whole.x, BOND.whole.y + 17, '13', 48);
  s.t10 = text(BOND.a.x, BOND.a.y + 17, '10', 48); s.t3 = text(BOND.b.x, BOND.b.y + 17, '3', 48);
  s.t8 = text(BOND.a.x, BOND.a.y + 17, '8', 48); s.t5 = text(BOND.b.x, BOND.b.y + 17, '5', 48);
  s.eq = text(830, 530, '8 + 5 = 10 + 3', 46);
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Here is thirteen: one ten and three ones.', caption: '13 = 10 + 3', change: (s) => show(s, 'name', 'pv') },
  {
    say: 'On the number line, thirteen is three steps past ten.', caption: '13 is 3 past 10.',
    change: (s) => show(s, 'axis', ...Array.from({ length: 21 }, (_, n) => `tick${n}`), 'num0', 'num5', 'num10', 'num15', 'num20', 'hop11', 'hop12', 'hop13', 'mark', 'markT'),
  },
  { say: 'Thirteen is a whole, and ten and three are its parts.', caption: 'Whole 13, parts 10 and 3', change: (s) => show(s, 'lineA', 'lineB', 'c-whole', 'c-a', 'c-b', 'tWhole', 't10', 't3') },
  { say: 'But thirteen can split another way too: eight and five!', caption: '13 = 8 + 5', change: (s) => { hide(s, 't10', 't3', 'pv'); show(s, 't8', 't5'); asEightAndFive(s); } },
  {
    say: 'Five gives two blocks to eight. That fills a ten, and three are left.', caption: '8 + 5 = 10 + 3',
    change: (s) => { asTenAndThree(s); show(s, 'eq'); },
  },
  { say: 'One number, four ways. Everything you have learned fits together!', caption: 'One number, four ways', change: (s) => show(s, 'pv') },
];

const START = start();

export const NARRATION = STEPS.map((s) => s.say);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Thirteen, four ways" />;
}
