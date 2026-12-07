import { useStoryboard, type Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import StoryPlayer from '../../kid/StoryPlayer';
import { STAGE } from '../../kid/BlockStory';
import { Card, WORLDS } from './Logic';

/*
 * The first explainer of "Logic: and, or" (docs/logic-stories.md, L1), told with the pictures of the tasks: Mia four
 * times (a hat and a scarf, only a hat, only a scarf, neither). "Mia has a hat and a scarf": and means both, so only
 * one picture slides down into the frame; with only a hat it's not true. Then "Mia has a hat or a scarf": or is happy
 * with one, the other or both, so three pictures go into the frame, and only the one with neither stays out.
 *
 * A later explainer, before the level *It is not true*, uses the same pictures: "It is not true that Mia has a hat",
 * so the two pictures without a hat fit; "It is not true that Mia has a hat and a scarf", so only the picture with both
 * stays out.
 */

type Spot = { x: number; y: number; no: boolean };
type Scene = { cards: Spot[]; frame: number };

const TRAY_Y = 150, FRAME_Y = 400, STEP_X = 230;
const cx = (k: number) => STAGE.w / 2 + (k - 1.5) * STEP_X;
const WAYS: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
const mia = WORLDS[0];

const START: Scene = { cards: WAYS.map((_, k) => ({ x: cx(k), y: TRAY_Y, no: false })), frame: 0 };
const home = (s: Scene) => s.cards.forEach((c, k) => { c.x = cx(k); c.y = TRAY_Y; c.no = false; });
const into = (s: Scene, ks: number[]) => ks.forEach((k) => { s.cards[k].y = FRAME_Y; });

const STEPS: Step<Scene>[] = [
  { say: 'Here is Mia four times: with a hat and a scarf, with only a hat, with only a scarf, and with neither.', caption: 'Mia, 4 ways', change: () => {} },
  { say: 'Mia has a hat and a scarf. And means both, so only this picture fits.', caption: 'hat and scarf: both', change: (s) => { s.frame = 1; into(s, [0]); } },
  { say: 'Only a hat? Then it is not true: the scarf is missing.', caption: 'only a hat ✗', small: true, change: (s) => { s.cards[1].no = true; } },
  { say: 'Now listen: Mia has a hat or a scarf.', caption: 'hat or scarf', change: (s) => home(s) },
  { say: 'Or is happy with one, the other, or both. These three pictures fit.', caption: 'one, the other, or both', change: (s) => into(s, [0, 1, 2]) },
  { say: 'Only the picture with neither one does not fit.', caption: 'neither ✗', small: true, change: (s) => { s.cards[3].no = true; } },
];

export const NARRATION = STEPS.map((s) => s.say);

const NOT_TRUE: Step<Scene>[] = [
  { say: 'Here is Mia four times again.', caption: 'Mia, 4 ways', small: true, change: () => {} },
  { say: 'It is not true that Mia has a hat. So Mia has no hat: these two pictures fit.', caption: 'not true: a hat', change: (s) => { s.frame = 1; into(s, [2, 3]); } },
  { say: 'The pictures with a hat do not fit.', caption: 'a hat ✗', small: true, change: (s) => { s.cards[0].no = true; s.cards[1].no = true; } },
  { say: 'Now listen: it is not true that Mia has a hat and a scarf.', caption: 'not true: hat and scarf', change: (s) => home(s) },
  { say: 'Only the picture with both is wrong. The other three pictures fit.', caption: 'all but both', change: (s) => { into(s, [1, 2, 3]); s.cards[0].no = true; } },
];

export const notTrueExplainer: ExtraExplainer = {
  id: 'not-true',
  title: 'It is not true',
  before: 'not-true',
  Playground: ({ onPlay }) => <MiaStory steps={NOT_TRUE} onPlay={onPlay} />,
  narration: NOT_TRUE.map((s) => s.say),
  thumb: <span className="thumb-num">✗?</span>,
};

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <MiaStory steps={STEPS} onPlay={onPlay} />;
}

function MiaStory({ steps, onPlay }: { steps: Step<Scene>[]; onPlay: () => void }) {
  const story = useStoryboard(START, steps, onPlay);
  const s = story.scene;
  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'Mia with a hat and a scarf, four ways'}>
        {/* the frame for the pictures that fit, with a tick */}
        <g className="story-move" style={{ opacity: s.frame }}>
          <rect x={cx(0) - 110} y={FRAME_Y - 108} width={STEP_X * 3 + 220} height={216} rx={36} fill="#E9F9EF" stroke="#2FC266" strokeWidth={5} strokeDasharray="16 12" />
          <circle cx={cx(0) - 110} cy={FRAME_Y - 108} r={24} fill="#2FC266" />
          <path d={`M${cx(0) - 121} ${FRAME_Y - 108} l7 8 l15 -16`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {s.cards.map((c, k) => (
          <g key={k} className="story-move" style={{ transform: `translate(${c.x}px, ${c.y}px) scale(1.35)` }}>
            <Card>{mia.draw(...WAYS[k])}</Card>
            {/* not true: a grey cross over the card */}
            <g className="story-move" style={{ opacity: c.no ? 1 : 0 }}>
              <circle cx={52} cy={-52} r={20} fill="#9A98B0" />
              <path d="M44 -60 L60 -44 M60 -60 L44 -44" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
    </StoryPlayer>
  );
}
