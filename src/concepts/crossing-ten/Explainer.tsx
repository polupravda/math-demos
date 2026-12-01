import { useStoryboard } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import { FACTS, G, LABEL_TEXT, START, STAGE, STEPS, U, X } from './explainerScript';

/**
 * The first screen of "Crossing ten": an explainer animation (script in explainerScript.ts). One SVG stage of fixed
 * proportions; the thirteen blocks, the ten frame, labels and facts only move, fade and change colour.
 */
export default function Explainer({ onPlay }: { onPlay: () => void }) {
  const story = useStoryboard(START, STEPS, onPlay);
  const { scene } = story;

  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'Eight and five'}>
        <line x1={150} x2={560} y1={G + 3} y2={G + 3} stroke="#DCD9EA" strokeWidth={5} strokeLinecap="round" />

        {/* The ten frame: ten empty places over Eight, and a ring round the two it still needs. */}
        <g className="story-move" style={{ opacity: scene.frame }}>
          {Array.from({ length: 10 }, (_, k) => (
            <rect key={k} x={X.ten + 4} y={G - (k + 1) * U + 4} width={U - 8} height={U - 8} rx={6} fill="none" stroke="#B9B5D2" strokeWidth={3} strokeDasharray="7 5" />
          ))}
        </g>
        <rect className="story-ring" x={X.ten - 8} y={G - 10 * U - 8} width={U + 16} height={2 * U + 16} rx={14} style={{ opacity: scene.need }} />

        {scene.blocks.map((b, k) => (
          <g key={k} className="story-move" style={{ transform: `translate(${b.x}px, ${b.y}px)`, opacity: b.o }}>
            <rect x={2} y={2} width={U - 4} height={U - 4} rx={6} style={{ fill: b.fill, stroke: b.stroke }} strokeWidth={3} />
          </g>
        ))}

        {Object.entries(scene.labels).map(([id, l]) => (
          <text key={id} className="story-text story-move" textAnchor="middle" fontSize={46} fill="#2B2A4C"
            style={{ transform: `translate(${l.x}px, ${l.y}px)`, opacity: l.o }}>{LABEL_TEXT[id]}</text>
        ))}

        {FACTS.map((f, i) => (
          <text key={i} className="story-text story-move" x={f.x} y={f.y} textAnchor="middle" fontSize={58} fill="#2B2A4C" style={{ opacity: scene.facts[i] }}>{f.text}</text>
        ))}
      </svg>
    </StoryPlayer>
  );
}
