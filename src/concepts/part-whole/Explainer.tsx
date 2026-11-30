import { onesColumnColour, darken } from '../../characters/palette';
import { useStoryboard } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import { BOND, FACTS, G, PARTS, START, STAGE, STEPS, U, WHOLE, X } from './explainerScript';
import { towerColour } from './Towers';

/**
 * The first screen of "Part-whole and fact families": an explainer animation (script in explainerScript.ts).
 * One SVG stage of fixed proportions; blocks, labels, the bond and the cup only move, fade and change colour.
 */

/** Block k of Seven: in Seven's rainbow while it's part of Seven, in its part's own colours once it steps out. */
function colour(k: number, own: boolean) {
  if (!own) { const fill = onesColumnColour(WHOLE, k); return { fill, stroke: darken(fill) }; }
  const c = k < PARTS.a ? towerColour(PARTS.a, k) : towerColour(PARTS.b, k - PARTS.a);
  return { fill: c.fill, stroke: c.border };
}

const LABEL_TEXT = { whole: String(WHOLE), a: String(PARTS.a), b: String(PARTS.b) };

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  const story = useStoryboard(START, STEPS, onPlay);
  const { scene } = story;
  const cupX = X.right + U / 2;

  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'Seven'}>
        <line x1={110} x2={500} y1={G + 3} y2={G + 3} stroke="#DCD9EA" strokeWidth={5} strokeLinecap="round" />

        {scene.blocks.map((b, k) => {
          const c = colour(k, b.own);
          return (
            <g key={k} className="story-move" style={{ transform: `translate(${b.x}px, ${b.y}px)`, opacity: b.o }}>
              <rect x={2} y={2} width={U - 4} height={U - 4} rx={7} style={{ fill: c.fill, stroke: c.stroke }} strokeWidth={3} />
            </g>
          );
        })}

        {/* The cup: always the same size, so it gives nothing away. It comes down over a part and lifts again. */}
        <g className="story-move" style={{ transform: `translate(${cupX}px, ${scene.cup.down ? G : G - 260}px)`, opacity: scene.cup.o }}>
          <path d="M-46 -240 H46 L64 0 H-64 Z" fill="#E8E4F7" stroke="#B9B5D2" strokeWidth={5} strokeLinejoin="round" />
          <rect x={-18} y={-262} width={36} height={24} rx={8} fill="#E8E4F7" stroke="#B9B5D2" strokeWidth={5} />
        </g>

        {(['whole', 'a', 'b'] as const).map((id) => {
          const l = scene.labels[id];
          return (
            <text key={id} className="story-text story-move" textAnchor="middle" fontSize={id === 'whole' ? 64 : 52} fill="#2B2A4C"
              style={{ transform: `translate(${l.x}px, ${l.y}px)`, opacity: l.o }}>{LABEL_TEXT[id]}</text>
          );
        })}

        {/* The number bond: the whole on top, its parts under it. */}
        <g className="story-move" style={{ opacity: scene.bond }}>
          <path d={`M${BOND.whole.x} ${BOND.whole.y} L${BOND.a.x} ${BOND.a.y} M${BOND.whole.x} ${BOND.whole.y} L${BOND.b.x} ${BOND.b.y}`} stroke="#B9B5D2" strokeWidth={6} />
          {(['whole', 'a', 'b'] as const).map((id) => (
            <g key={id} transform={`translate(${BOND[id].x}, ${BOND[id].y})`}>
              <circle r={BOND.r} fill={id === 'whole' ? '#FFF6DA' : '#fff'} stroke={id === 'whole' ? '#FFC531' : '#C9C5DD'} strokeWidth={5} />
              <text className="story-text" y={19} textAnchor="middle" fontSize={54} fill="#2B2A4C">{LABEL_TEXT[id]}</text>
            </g>
          ))}
        </g>

        {/* The four facts, and the ring that makes them one family. */}
        <rect className="story-ring" x={680} y={372} width={440} height={180} rx={40} style={{ opacity: scene.family }} />
        {FACTS.map((f, i) => (
          <text key={i} className="story-text story-move" x={f.x} y={f.y} textAnchor="middle" fontSize={50} fill="#2B2A4C" style={{ opacity: scene.facts[i] }}>{f.text}</text>
        ))}
      </svg>
    </StoryPlayer>
  );
}
