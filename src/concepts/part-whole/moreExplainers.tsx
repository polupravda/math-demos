import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { MiniTowers, towerColour } from './Towers';

/*
 * How many more? (before *Cut it to size*; see "Explainers before what they explain" in docs/design-decisions.md).
 * Nine and five stand side by side; lined up from the ground, five blocks of each match and four stick out, so nine is
 * four more than five: 9 = 5 + 4. Then the towers lie down and become bars, the Singapore bar model of *How many
 * more?*: the longer bar is 9, the shorter 5, the difference 4.
 */

const U = 44, G = 470, BIG = 9, SMALL = 5;
const XA = 200, XB = 300; // the towers
const BX = 560; // the bars start here
const BY = { big: 180, small: 300 };
const INK = '#2B2A4C';

function start(): StoryScene {
  const s: StoryScene = {};
  for (let k = 0; k < BIG; k++) { const c = towerColour(BIG, k); s[`a${k}`] = { kind: 'block', x: XA, y: G - (k + 1) * U, u: U, fill: c.fill, stroke: c.border, o: 1 }; }
  for (let k = 0; k < SMALL; k++) { const c = towerColour(SMALL, k); s[`b${k}`] = { kind: 'block', x: XB, y: G - (k + 1) * U, u: U, fill: c.fill, stroke: c.border, o: 1 }; }
  const text = (x: number, y: number, t: string, size = 50, fill = INK) => ({ kind: 'text' as const, x, y, text: t, size, fill, o: 0 });
  s.la = text(XA + U / 2, G + 56, '9'); s.lb = text(XB + U / 2, G + 56, '5');
  s.level = { kind: 'line', x1: XA - 30, y1: G - SMALL * U, x2: XB + U + 30, y2: G - SMALL * U, stroke: '#8F8AB5', width: 4, dash: true, o: 0 };
  s.stick = { kind: 'box', x: XA - 8, y: G - BIG * U - 8, w: U + 16, h: (BIG - SMALL) * U + 16, stroke: '#FFC531', o: 0 };
  s.four = text(XA - 50, G - 7 * U + 18, '4', 50, '#B58900');
  s.eq = text(840, 90, '9 = 5 + 4', 60);
  s.barBig = { kind: 'box', x: BX - 6, y: BY.big - 6, w: BIG * U + 12, h: U + 12, stroke: '#F68D39', o: 0 };
  s.barSmall = { kind: 'box', x: BX - 6, y: BY.small - 6, w: SMALL * U + 12, h: U + 12, stroke: '#4E9BEA', o: 0 };
  s.diff = { kind: 'box', x: BX + SMALL * U + 4, y: BY.small - 6, w: (BIG - SMALL) * U - 10, h: U + 12, stroke: '#B58900', fill: '#FFF6DA', dash: true, o: 0 };
  s.tBig = text(BX - 50, BY.big + 34, '9', 44); s.tSmall = text(BX - 50, BY.small + 34, '5', 44);
  s.tDiff = text(BX + SMALL * U + ((BIG - SMALL) * U) / 2, BY.small + U + 60, '4', 44, '#B58900');
  s.eq2 = text(840, 470, '9 − 5 = 4', 56);
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Here are nine and five. Which one has more?', caption: '9 and 5', change: (s) => show(s, 'la', 'lb') },
  { say: 'They stand on the same ground, side by side. Five blocks of each match.', caption: '5 and 5 match.', change: (s) => show(s, 'level') },
  { say: 'Four blocks stick out above the line.', caption: '4 stick out.', change: (s) => show(s, 'stick', 'four') },
  { say: 'So nine is four more than five. Nine is five and four more.', caption: '9 = 5 + 4', change: (s) => show(s, 'eq') },
  {
    say: 'Now watch the towers lie down. They make bars!', caption: 'Towers → bars',
    change: (s) => {
      hide(s, 'level', 'stick', 'four', 'la', 'lb');
      for (let k = 0; k < BIG; k++) Object.assign(s[`a${k}`], { x: BX + k * U, y: BY.big });
      for (let k = 0; k < SMALL; k++) Object.assign(s[`b${k}`], { x: BX + k * U, y: BY.small });
      show(s, 'barBig', 'barSmall', 'tBig', 'tSmall');
    },
  },
  { say: 'The longer bar is nine. The shorter bar is five. The difference is four.', caption: '9 − 5 = 4', change: (s) => show(s, 'diff', 'tDiff', 'eq2') },
];

const START = start();

export const partWholeExplainers: ExtraExplainer[] = [
  {
    id: 'how-many-more',
    title: 'How many more?',
    before: 'cut',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Towers of nine and five" />,
    narration: STEPS.map((s) => s.say),
    thumb: <MiniTowers ns={[5, 3]} unit={7} />,
  },
];
