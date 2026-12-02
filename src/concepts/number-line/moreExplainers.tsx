import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';

/*
 * Which ten is closer? (before the level of that name; see "Explainers before what they explain" in
 * docs/design-decisions.md). A number line from 40 to 50: 47 is 3 steps from 50 and 7 steps from 40, so it's closer
 * to 50; 45 is 5 steps from each, right in the middle; 41–44 are closer to 40 and 46–49 to 50.
 */

const X = (n: number) => 150 + (n - 40) * 90;
const Y = 330;
const INK = '#2B2A4C', UP = '#2FC266', DOWN = '#F68D39', MARK = '#E20881';

function start(): StoryScene {
  const s: StoryScene = {};
  s.axis = { kind: 'line', x1: 110, y1: Y, x2: 1090, y2: Y, stroke: '#C9C5DD', width: 8, o: 1 };
  for (let n = 40; n <= 50; n++) {
    s[`tick${n}`] = { kind: 'line', x1: X(n), y1: Y - (n % 5 ? 16 : 26), x2: X(n), y2: Y + (n % 5 ? 16 : 26), stroke: '#8F8AB5', width: 5, o: 1 };
    s[`num${n}`] = { kind: 'text', x: X(n), y: Y + 78, text: String(n), size: n % 10 ? 34 : 46, fill: INK, o: 1 };
  }
  const dot = (n: number, fill: string, r = 13) => ({ kind: 'dot' as const, x: X(n), y: Y, r, fill, o: 0 });
  for (const n of [48, 49, 50]) s[`r${n}`] = dot(n, UP);
  for (const n of [46, 45, 44, 43, 42, 41, 40]) s[`l${n}`] = dot(n, DOWN);
  for (const n of [46, 47, 48, 49, 50]) s[`mr${n}`] = dot(n, UP);
  for (const n of [44, 43, 42, 41, 40]) s[`ml${n}`] = dot(n, DOWN);
  for (const n of [41, 42, 43, 44]) s[`b${n}`] = dot(n, DOWN, 18);
  for (const n of [46, 47, 48, 49]) s[`b${n}`] = dot(n, UP, 18);
  const text = (x: number, y: number, t: string, fill = INK, size = 40) => ({ kind: 'text' as const, x, y, text: t, size, fill, o: 0 });
  s.m47 = { kind: 'dot', x: X(47), y: Y - 70, r: 20, fill: MARK, o: 0 };
  s.m47t = text(X(47), Y - 110, '47', MARK, 50);
  s.t3 = text(X(48.5) + 20, Y - 150, '3 steps to 50', UP);
  s.t7 = text(X(43.5), Y - 150, '7 steps to 40', DOWN);
  s.ring = { kind: 'box', x: X(50) - 48, y: Y + 34, w: 96, h: 64, stroke: UP, o: 0, r: 20 };
  s.closer = text(600, 520, '47 is closer to 50', INK, 46);
  s.m45 = { kind: 'dot', x: X(45), y: Y - 70, r: 20, fill: MARK, o: 0 };
  s.m45t = text(X(45), Y - 110, '45', MARK, 50);
  s.mid = text(600, 520, '5 steps each way: right in the middle', INK, 44);
  s.lo = text(X(42.5), Y - 70, 'closer to 40', DOWN);
  s.hi = text(X(47.5), Y - 70, 'closer to 50', UP);
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Here is a number line from forty to fifty. Here is forty-seven.', caption: '47 is between 40 and 50.', change: (s) => show(s, 'm47', 'm47t') },
  { say: 'From forty-seven, it is three steps up to fifty.', caption: '3 steps to 50', change: (s) => show(s, 'r48', 'r49', 'r50', 't3') },
  { say: 'And it is seven steps back to forty.', caption: '7 steps to 40', change: (s) => show(s, 'l46', 'l45', 'l44', 'l43', 'l42', 'l41', 'l40', 't7') },
  { say: 'Three steps are fewer than seven, so forty-seven is closer to fifty.', caption: '47 is closer to 50.', change: (s) => show(s, 'ring', 'closer') },
  {
    say: 'What about forty-five? Five steps to forty, and five steps to fifty. It is right in the middle!', caption: '45 is right in the middle.',
    change: (s) => {
      hide(s, 'm47', 'm47t', 'r48', 'r49', 'r50', 't3', 't7', 'ring', 'closer', 'l46', 'l45', 'l44', 'l43', 'l42', 'l41', 'l40');
      show(s, 'm45', 'm45t', 'mid', 'mr46', 'mr47', 'mr48', 'mr49', 'mr50', 'ml44', 'ml43', 'ml42', 'ml41', 'ml40');
    },
  },
  {
    say: 'So forty-one to forty-four are closer to forty, and forty-six to forty-nine are closer to fifty.', caption: '41–44 → 40  ·  46–49 → 50',
    change: (s) => {
      hide(s, 'mid', 'mr46', 'mr47', 'mr48', 'mr49', 'mr50', 'ml44', 'ml43', 'ml42', 'ml41', 'ml40');
      show(s, 'b41', 'b42', 'b43', 'b44', 'b46', 'b47', 'b48', 'b49', 'lo', 'hi');
    },
  },
];

const START = start();

export const numberLineExplainers: ExtraExplainer[] = [
  {
    id: 'closer',
    title: 'Which ten is closer?',
    before: 'predict',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="A number line from forty to fifty" />,
    narration: STEPS.map((s) => s.say),
    thumb: <span className="thumb-num">40·47·50</span>,
  },
];
