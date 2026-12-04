import { BlockStory, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { addCoin, fade } from './story';

/*
 * How much more? (before *How much more do you need?*; see "Explainers before what they explain" in
 * docs/design-decisions.md). Mia has 30 ct (a 20 and a 10); the apple costs 45 ct. Count on from 30: a 10-cent coin
 * makes 40, a 5-cent coin makes 45. She needs 15 ct more: 30 ct + 15 ct = 45 ct (part-whole, from P1.3).
 */

const INK = '#2B2A4C', ROW = 230;

function start(): StoryScene {
  const s: StoryScene = {};
  // the apple and its price
  s.apple = { kind: 'dot', x: 1010, y: 230, r: 70, fill: '#E5484D', o: 1 };
  s.leaf = { kind: 'dot', x: 1040, y: 150, r: 18, fill: '#46A758', o: 1 };
  s.tag = { kind: 'box', x: 930, y: 330, w: 160, h: 70, r: 12, stroke: '#C9A800', fill: '#FFF4C2', o: 1 };
  s.price = { kind: 'text', x: 1010, y: 380, text: '45 ct', size: 46, fill: INK, o: 1, weight: 700 };
  addCoin(s, 'a', 'c20', 150, ROW);
  addCoin(s, 'b', 'c10', 290, ROW);
  addCoin(s, 'c', 'c10', 470, ROW, 0);
  addCoin(s, 'd', 'c5', 610, ROW, 0);
  s.have = { kind: 'text', x: 220, y: 380, text: '30 ct', size: 50, fill: INK, o: 0, weight: 700 };
  s.r40 = { kind: 'text', x: 470, y: 380, text: '40', size: 50, fill: '#1E9A4E', o: 0, weight: 700 };
  s.r45 = { kind: 'text', x: 610, y: 380, text: '45', size: 50, fill: '#1E9A4E', o: 0, weight: 700 };
  s.more = { kind: 'box', x: 395, y: 140, w: 290, h: 180, r: 26, stroke: '#1E9A4E', dash: true, o: 0 };
  s.sum = { kind: 'text', x: 600, y: 510, text: '30 ct + 15 ct = 45 ct', size: 50, fill: INK, o: 0, weight: 700 };
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Mia has these coins. The apple costs forty-five cents.', caption: '45 ct', change: () => {} },
  { say: 'Count her coins: twenty, thirty. She has thirty cents.', caption: '30 ct', change: (s) => show(s, 'have') },
  { say: 'How much more does she need? Count on from thirty. Ten more make forty.', caption: '30 + 10 = 40', change: (s) => { fade(s, 'c', 1); show(s, 'r40'); } },
  { say: 'Five more make forty-five.', caption: '40 + 5 = 45', change: (s) => { fade(s, 'd', 1); show(s, 'r45'); } },
  { say: 'Ten and five: she needs fifteen cents more.', caption: '15 ct more', change: (s) => show(s, 'more') },
  { say: 'Thirty cents and fifteen cents make forty-five cents.', caption: '30 ct + 15 ct = 45 ct', change: (s) => show(s, 'sum') },
];

const START = start();

export const moneyExplainers: ExtraExplainer[] = [
  {
    id: 'how-much-more',
    title: 'How much more?',
    before: 'more',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Counting on to the price" />,
    narration: STEPS.map((s) => s.say),
    thumb: <span className="thumb-num">+? ct</span>,
  },
];
