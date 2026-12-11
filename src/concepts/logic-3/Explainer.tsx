import type { ReactNode } from 'react';
import { STAGE } from '../../kid/BlockStory';
import { LOGIC_CHARACTERS } from '../../kid/LogicCharacters';
import { useStoryboard, type Step } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import type { ExtraExplainer } from '../../practice/types';
import { FACTS, LitIcon } from '../logic-2/Logic2';
import { CardAt, and, at, cardWidth, fromFact, fromItem, imp, no, or, type F } from './Logic3';

/*
 * The explainers of "Logic: signs" (docs/logic-stories.md, L3 and §6): each sign comes with its character, whose pose
 * is the sign, as Chomp's mouth is <, = and > (Number line). Notto ¬ first; Andy ∧ and Orla ∨ together (before *Andy or
 * Orla?*), so the pair is one picture: "Andy points up to the sky, Orla opens up to catch"; Cliff → before *Read the
 * slide*; groups before *Groups*. Each ends with the sign written on a card, as the tasks show it.
 *
 * A scene is a set of named pieces that only fade, move and turn (CSS transitions), so nothing jumps.
 */

type Piece = { o: number; x: number; y: number; r?: number };
type Scene = Record<string, Piece>;
const P = (x: number, y: number, o = 0, r = 0): Piece => ({ x, y, o, r });
const show = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s[id].o = 1; });
const hide = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s[id].o = 0; });

const body = (sign: string) => { const C = LOGIC_CHARACTERS.find((c) => c.sign === sign)!.Body; return <C />; };
/** A formula card centred on (0, 0). */
const card = (f: F) => <CardAt f={f} x={-cardWidth(f) / 2} />;

function PicStory({ steps, start, art, onPlay, label }: { steps: Step<Scene>[]; start: Scene; art: Record<string, ReactNode>; onPlay: () => void; label: string }) {
  const story = useStoryboard(start, steps, onPlay);
  const s = story.scene;
  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? label}>
        {Object.entries(art).map(([id, node]) => (
          <g key={id} className="story-move" style={{ transform: `translate(${s[id].x}px, ${s[id].y}px) rotate(${s[id].r ?? 0}deg)`, opacity: s[id].o }}>{node}</g>
        ))}
      </svg>
    </StoryPlayer>
  );
}

/* ---------- Notto ---------- */

const rain = fromFact(FACTS.rain);
const NOTTO_ART: Record<string, ReactNode> = {
  notto: <g transform="scale(1.6)">{body('¬')}</g>,
  front: <g><rect x={-90} y={-90} width={180} height={180} rx={28} fill="#fff" stroke="#C9C5DD" strokeWidth={5} /><g transform="scale(1.8)"><LitIcon l={{ fact: FACTS.rain, v: true }} /></g></g>,
  back: <g><rect x={-90} y={-90} width={180} height={180} rx={28} fill="#fff" stroke="#C9C5DD" strokeWidth={5} /><g transform="scale(1.8)"><LitIcon l={{ fact: FACTS.rain, v: true }} /></g><g transform="translate(52 -52)"><circle r={26} fill="#9A98B0" /><path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g></g>,
  not1: <g transform="scale(1.5)">{card(no(at(rain)))}</g>,
  not2: <g transform="scale(1.5)">{card(no(no(at(rain))))}</g>,
};
const NOTTO_START: Scene = { notto: P(260, 300), front: P(640, 250), back: P(640, 250), not1: P(940, 250), not2: P(940, 430) };
const NOTTO: Step<Scene>[] = [
  { say: 'This is Notto. Notto says not. Its arm is bent like this.', caption: 'Notto: ¬', change: (s) => show(s, 'notto') },
  { say: 'Here is a card: it rains.', caption: 'it rains', small: true, change: (s) => show(s, 'front') },
  { say: 'Notto turns the card over. It rains becomes: it does not rain.', caption: 'it does not rain', change: (s) => { hide(s, 'front'); show(s, 'back'); } },
  { say: 'So we write Notto’s sign in front of the picture: not rain.', caption: '¬ rain', change: (s) => show(s, 'not1') },
  { say: 'Notto turns it twice, and it’s back: it rains.', caption: '¬ ¬ rain = rain', change: (s) => { show(s, 'not2', 'front'); hide(s, 'back'); } },
];
export const NARRATION = NOTTO.map((s) => s.say);
export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <PicStory steps={NOTTO} start={NOTTO_START} art={NOTTO_ART} onPlay={onPlay} label="Notto turns a card over" />;
}

/* ---------- Andy and Orla ---------- */

const hat = fromItem('mia', 0), scarf = fromItem('mia', 1), apple = fromItem('ben', 0), pear = fromItem('ben', 1);
const AO_ART: Record<string, ReactNode> = {
  andy: <g transform="scale(1.7)">{body('∧')}</g>,
  hat: <g transform="scale(0.7)">{hat.icon}</g>,
  scarf: <g transform="scale(0.7)">{scarf.icon}</g>,
  andCard: <g transform="scale(1.2)">{card(and(at(hat), at(scarf)))}</g>,
  orla: <g transform="scale(1.7)">{body('∨')}</g>,
  orCard: <g transform="scale(1.2)">{card(or(at(apple), at(pear)))}</g>,
};
const AO_START: Scene = { andy: P(300, 260), hat: P(195, 400), scarf: P(405, 400), andCard: P(300, 500), orla: P(880, 280), orCard: P(880, 500) };
const ANDY_ORLA: Step<Scene>[] = [
  { say: 'This is Andy. Andy is a tent. A tent needs both its poles.', caption: 'Andy: ∧', change: (s) => show(s, 'andy', 'hat', 'scarf') },
  { say: 'Take the scarf pole away, and Andy falls down.', caption: 'only a hat ✗', change: (s) => { hide(s, 'scarf'); s.andy.r = -28; s.andy.x = 270; s.andy.y = 300; } },
  { say: 'Andy means and: both. We write: hat, Andy, scarf.', caption: 'hat ∧ scarf', change: (s) => { show(s, 'scarf', 'andCard'); s.andy.r = 0; s.andy.x = 300; s.andy.y = 260; } },
  { say: 'This is Orla. Orla catches what falls in: one, the other, or both. Orla is only sad when nothing falls in.', caption: 'Orla: ∨', change: (s) => show(s, 'orla') },
  { say: 'Orla means or. We write: apple, Orla, pear.', caption: 'apple ∨ pear', change: (s) => show(s, 'orCard') },
  { say: 'Andy points up to the sky. Orla opens up to catch.', caption: '∧ up, ∨ open', small: true, change: () => {} },
];

/* ---------- Cliff ---------- */

const umbrella = fromFact(FACTS.umbrella);
const CLIFF_ART: Record<string, ReactNode> = {
  cliff: <g transform="scale(1.8)">{body('→')}</g>,
  pit: <g><ellipse rx={150} ry={34} fill="#F5DFA8" stroke="#D9B867" strokeWidth={4} /></g>,
  slider: <g transform="scale(1.1)"><LitIcon l={{ fact: FACTS.rain, v: true }} /></g>,
  landed: <g transform="scale(1.1)"><LitIcon l={{ fact: FACTS.umbrella, v: true }} /></g>,
  walker: <g transform="scale(0.9)"><circle cy={-30} r={14} fill="#F5C7A4" /><rect x={-14} y={-16} width={28} height={36} rx={9} fill="#A88BEA" /></g>,
  rule: <g transform="scale(1.4)">{card(imp(at(rain), at(umbrella)))}</g>,
};
const CLIFF_START: Scene = { cliff: P(260, 250), pit: P(820, 400), slider: P(380, 180), landed: P(760, 360), walker: P(1150, 370), rule: P(640, 170) };
const CLIFF: Step<Scene>[] = [
  { say: 'This is Cliff. Cliff says if. This is Cliff’s slide: it only goes one way.', caption: 'Cliff: →', change: (s) => show(s, 'cliff', 'pit') },
  { say: 'If you go down the slide, you land in the sand pit: if it rains, Paul takes his umbrella.', caption: 'rain → umbrella', change: (s) => { show(s, 'slider', 'landed', 'rule'); s.slider.x = 700; s.slider.y = 330; } },
  { say: 'But someone in the sand pit didn’t have to come down the slide. They can walk in from the side.', caption: 'in the pit, not down the slide', change: (s) => { show(s, 'walker'); s.walker.x = 920; } },
  { say: 'Cliff’s slide points to where you land.', caption: '→ points to where you land', small: true, change: () => {} },
];

/* ---------- groups ---------- */

const out = fromFact(FACTS.out), park = fromFact(FACTS.park2), oma = fromFact(FACTS.visit);
const sunny = fromFact(FACTS.sunny), saturday = fromFact(FACTS.saturday), lake = fromFact(FACTS.lake);
const GR_ART: Record<string, ReactNode> = {
  first: <g transform="scale(1.5)">{card(imp(at(out), or(at(park), at(oma))))}</g>,
  second: <g transform="scale(1.5)">{card(imp(and(at(sunny), at(saturday)), at(lake)))}</g>,
};
const GR_START: Scene = { first: P(600, 170), second: P(600, 400) };
const GROUPS: Step<Scene>[] = [
  { say: 'If we go out, we go to the park or to Oma.', caption: 'out → park or Oma', change: (s) => show(s, 'first') },
  { say: 'The park and Oma go together in a group, and Cliff’s slide lands in the group.', caption: 'the slide lands in the group', change: () => {} },
  { say: 'A group can be at the start, too: if it is sunny and it is Saturday, we go to the lake.', caption: 'sun ∧ Saturday → lake', change: (s) => show(s, 'second') },
  { say: 'Both must be so, sunny and Saturday, before the slide takes us to the lake.', caption: 'both, then the lake', small: true, change: () => {} },
];

export const laterExplainers: ExtraExplainer[] = [
  { id: 'andy-orla', title: 'Meet Andy and Orla', before: 'andy-orla', Playground: ({ onPlay }) => <PicStory steps={ANDY_ORLA} start={AO_START} art={AO_ART} onPlay={onPlay} label="Andy and Orla" />, narration: ANDY_ORLA.map((s) => s.say), thumb: <span className="thumb-num">∧∨</span> },
  { id: 'cliff', title: 'Meet Cliff', before: 'slide', Playground: ({ onPlay }) => <PicStory steps={CLIFF} start={CLIFF_START} art={CLIFF_ART} onPlay={onPlay} label="Cliff’s slide" />, narration: CLIFF.map((s) => s.say), thumb: <span className="thumb-num">→</span> },
  { id: 'groups', title: 'Groups', before: 'groups', Playground: ({ onPlay }) => <PicStory steps={GROUPS} start={GR_START} art={GR_ART} onPlay={onPlay} label="Groups" />, narration: GROUPS.map((s) => s.say), thumb: <span className="thumb-num">( )</span> },
];
