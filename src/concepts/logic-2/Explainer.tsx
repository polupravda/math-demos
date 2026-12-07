import { useStoryboard, type Step } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import { STAGE } from '../../kid/BlockStory';
import type { ExtraExplainer } from '../../practice/types';
import { DayCard, WORLDS } from './Logic2';

/*
 * The explainers of "Logic: if … then" (docs/logic-stories.md, L2), told with the possibility cards of the tasks:
 * Paul's four possible days (rain or sun, with or without his umbrella).
 *
 * First: a rule rules out one day only (rain without the umbrella); about sunny days it says nothing. "Today it
 * rains": the sunny days go, one day is left, so Paul takes his umbrella.
 * Before *What's left?*: "Today it does not rain": the rainy day goes, two days are left, one with the umbrella and
 * one without: we can't tell.
 */

type Spot = { x: number; y: number; gone: boolean; wiggle: boolean };
type Scene = { cards: Spot[]; box: number; ask: number };

const TRAY_Y = 160, BOX_Y = 420, STEP_X = 230;
const cx = (k: number) => STAGE.w / 2 + (k - 1.5) * STEP_X;
const WAYS: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
const paul = WORLDS[0];
const START: Scene = { cards: WAYS.map((_, k) => ({ x: cx(k), y: TRAY_Y, gone: false, wiggle: false })), box: 0, ask: 0 };
/** Days that can't happen go down into the grey box, side by side from its left. */
function away(s: Scene, ks: number[]) {
  ks.forEach((k) => { s.cards[k].gone = true; });
  s.cards.filter((c) => c.gone).forEach((c, j) => { c.x = cx(j); c.y = BOX_Y; });
  s.box = 1;
}

const INTRO: Step<Scene>[] = [
  { say: 'Here are four days for Paul: rain with his umbrella, rain without it, sun with his umbrella, and sun without it.', caption: '4 days', change: () => {} },
  { say: 'Here is Paul’s rule: if it rains, Paul takes his umbrella.', caption: 'If it rains, Paul takes his umbrella', change: () => {} },
  { say: 'This day breaks the rule: it rains, and Paul has no umbrella. That day can’t happen.', caption: 'rain, no umbrella ✗', change: (s) => away(s, [1]) },
  { say: 'What about sunny days? The rule doesn’t say. On a sunny day, Paul can take his umbrella, or leave it at home.', caption: 'sun: the rule says nothing', change: (s) => { s.cards[2].wiggle = true; s.cards[3].wiggle = true; } },
  { say: 'Today it rains. The sunny days can’t be today.', caption: 'Today it rains', change: (s) => { s.cards[2].wiggle = false; s.cards[3].wiggle = false; away(s, [2, 3]); } },
  { say: 'One day is left. So Paul takes his umbrella!', caption: 'Paul takes his umbrella ✓', small: true, change: () => {} },
];

const CANT: Step<Scene>[] = [
  { say: 'Paul’s rule again: if it rains, Paul takes his umbrella. Three days can happen.', caption: 'If it rains, Paul takes his umbrella', change: (s) => away(s, [1]) },
  { say: 'Today it does not rain. The rainy day can’t be today.', caption: 'Today it does not rain', change: (s) => away(s, [0]) },
  { say: 'Two days are left. On one, Paul takes his umbrella. On the other, he does not.', caption: '2 days left', change: () => {} },
  { say: 'Does Paul take his umbrella? This day says yes, that day says no. We can’t tell!', caption: 'We can’t tell', change: (s) => { s.ask = 1; } },
];

export const NARRATION = INTRO.map((s) => s.say);

function DayStory({ steps, onPlay }: { steps: Step<Scene>[]; onPlay: () => void }) {
  const story = useStoryboard(START, steps, onPlay);
  const s = story.scene;
  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'Four days for Paul'}>
        <g className="story-move" style={{ opacity: s.box }}>
          <rect x={cx(0) - 110} y={BOX_Y - 108} width={STEP_X * 3 + 220} height={216} rx={36} fill="#F1F0F6" stroke="#9A98B0" strokeWidth={5} strokeDasharray="16 12" />
          <circle cx={cx(0) - 110} cy={BOX_Y - 108} r={24} fill="#9A98B0" />
          <path d={`M${cx(0) - 119} ${BOX_Y - 117} l18 18 M${cx(0) - 101} ${BOX_Y - 117} l-18 18`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </g>
        {s.cards.map((c, k) => (
          <g key={k} className="story-move" style={{ transform: `translate(${c.x}px, ${c.y + (c.wiggle ? -16 : 0)}px) scale(1.35)`, opacity: c.gone ? 0.55 : 1 }}>
            <DayCard w={paul} p={WAYS[k][0]} q={WAYS[k][1]} />
          </g>
        ))}
        <g className="story-move" style={{ opacity: s.ask }}>
          <circle cx={STAGE.w / 2 + 330} cy={TRAY_Y} r={46} fill="#FFC531" />
          <text className="story-text" x={STAGE.w / 2 + 330} y={TRAY_Y + 22} textAnchor="middle" fontSize={64} fontWeight={700} fill="#2B2A4C">?</text>
        </g>
      </svg>
    </StoryPlayer>
  );
}

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <DayStory steps={INTRO} onPlay={onPlay} />;
}

export const cantTellExplainer: ExtraExplainer = {
  id: 'cant-tell',
  title: 'We can’t tell',
  before: 'left',
  Playground: ({ onPlay }) => <DayStory steps={CANT} onPlay={onPlay} />,
  narration: CANT.map((s) => s.say),
  thumb: <span className="thumb-num">?</span>,
};
