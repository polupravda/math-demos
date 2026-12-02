import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { towerColour } from '../part-whole/Towers';

/*
 * Add three numbers (before the level of that name; see "Explainers before what they explain" in
 * docs/design-decisions.md). 7 + 5 + 3: look for two numbers that make ten; seven and three do; the three climbs onto
 * the seven and they become a ten; ten and five make fifteen. Adding works in any order (known from Part-whole), so
 * finding a ten first is allowed and makes it easy.
 */

const U = 40, G = 470, INK = '#2B2A4C';
const XS = { a: 200, b: 330, c: 460 };
const N = { a: 7, b: 5, c: 3 };

function start(): StoryScene {
  const s: StoryScene = {};
  for (const id of ['a', 'b', 'c'] as const) {
    for (let k = 0; k < N[id]; k++) { const c = towerColour(N[id], k); s[`${id}${k}`] = { kind: 'block', x: XS[id], y: G - (k + 1) * U, u: U, fill: c.fill, stroke: c.border, o: 1 }; }
  }
  const text = (x: number, y: number, t: string, size = 46, fill = INK) => ({ kind: 'text' as const, x, y, text: t, size, fill, o: 0 });
  s.la = text(XS.a + U / 2, G + 54, '7'); s.lb = text(XS.b + U / 2, G + 54, '5'); s.lc = text(XS.c + U / 2, G + 54, '3');
  s.l10 = text(XS.a + U / 2, G + 54, '10');
  s.ra = { kind: 'box', x: XS.a - 10, y: G - N.a * U - 10, w: U + 20, h: N.a * U + 20, stroke: '#FFC531', o: 0 };
  s.rc = { kind: 'box', x: XS.c - 10, y: G - N.c * U - 10, w: U + 20, h: N.c * U + 20, stroke: '#FFC531', o: 0 };
  s.e1 = text(850, 170, '7 + 5 + 3', 60);
  s.e2 = text(850, 260, '7 + 3 = 10', 52, '#B58900');
  s.e3 = text(850, 350, '10 + 5 = 15', 52);
  s.e4 = text(850, 450, '7 + 5 + 3 = 15', 52, '#1E9A4E');
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Let’s add seven, five and three.', caption: '7 + 5 + 3', change: (s) => show(s, 'la', 'lb', 'lc', 'e1') },
  { say: 'First look for two numbers that make ten. Seven and three make ten!', caption: '7 + 3 = 10', change: (s) => show(s, 'ra', 'rc', 'e2') },
  {
    say: 'Put the three on top of the seven. It’s a full ten!', caption: 'A ten!',
    change: (s) => {
      hide(s, 'ra', 'rc', 'la', 'lc');
      for (let k = 0; k < N.a; k++) { const c = towerColour(10, k); Object.assign(s[`a${k}`], { fill: c.fill, stroke: c.border }); }
      for (let k = 0; k < N.c; k++) { const c = towerColour(10, 0); Object.assign(s[`c${k}`], { x: XS.a, y: G - (N.a + k + 1) * U, fill: c.fill, stroke: c.border }); }
      show(s, 'l10');
    },
  },
  { say: 'Ten and five make fifteen.', caption: '10 + 5 = 15', change: (s) => show(s, 'e3') },
  { say: 'We can add in any order, so finding a ten first makes it easy!', caption: '7 + 5 + 3 = 15', change: (s) => show(s, 'e4') },
];

const START = start();

export const crossingTenExplainers: ExtraExplainer[] = [
  {
    id: 'three',
    title: 'Add three numbers',
    before: 'three',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Seven, five and three" />,
    narration: STEPS.map((s) => s.say),
    thumb: <span className="thumb-num">7+3</span>,
  },
];
