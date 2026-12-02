import { ChomperBody } from '../../kid/Chomper';
import { useStoryboard } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import { CELL, COMPARE, LABELS, LINE, START, STAGE, STEPS, xOf, type Hue } from './explainerScript';

/**
 * The first screen of "Number line and hundred square": an explainer animation (script in explainerScript.ts).
 * One SVG stage of fixed proportions; ticks, markers and boxes only move and fade, with slow CSS transitions.
 */

const HUE: Record<Hue, string> = { none: '#FFFFFF', focus: '#FFC531', one: '#B8EBC8', ten: '#C4D8FF', col: '#FFD9B5' };
const MARKER: Record<'a' | 'b' | 'c', string> = { a: '#F68D39', b: '#4D7CFE', c: '#2FC266' };
const TICKS = Array.from({ length: 101 }, (_, v) => v);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  const story = useStoryboard(START, STEPS, onPlay);
  const { scene } = story;
  const { line } = scene;
  const fine = line.to - line.from <= 20; // zoomed in: every number gets its label

  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'A number line'}>
        {/* The number line: one tick per number, which slide as the line zooms. */}
        <g className="story-move" style={{ opacity: line.o }}>
          <line x1={LINE.x0 - 30} x2={LINE.x1 + 30} y1={LINE.y} y2={LINE.y} stroke="#2B2A4C" strokeWidth={5} strokeLinecap="round" />
          {TICKS.map((v) => {
            const inside = v >= line.from && v <= line.to;
            const major = v % 10 === 0;
            const labelled = inside && (fine || major);
            return (
              <g key={v} className="story-move" style={{ transform: `translate(${xOf(v, line)}px, ${LINE.y}px)`, opacity: inside ? 1 : 0 }}>
                <line y1={-(major || fine ? 16 : 8)} y2={major || fine ? 16 : 8} stroke="#2B2A4C" strokeWidth={major ? 4 : 2.5} />
                <text className="story-text story-move" y={56} textAnchor="middle" fontSize={fine ? 32 : 30} fill="#2B2A4C" style={{ opacity: labelled ? 1 : 0 }}>{v}</text>
              </g>
            );
          })}
          {(['a', 'b', 'c'] as const).map((m) => {
            const mk = scene.markers[m];
            return (
              <g key={m} className="story-move" style={{ transform: `translate(${xOf(mk.v, line)}px, ${LINE.y - 26}px)`, opacity: mk.o }}>
                <path d="M-16 -26 H16 L0 0 Z" fill={MARKER[m]} />
                <text className="story-text" y={-40} textAnchor="middle" fontSize={44} fill={MARKER[m]}>{mk.v}</text>
              </g>
            );
          })}
        </g>

        {/* comparisons: a number, Chomp (its mouth is the sign), a number */}
        {LABELS.map((l) => (
          <g key={l.id} className="story-move" style={{ opacity: scene.labels[l.id].o }}>
            <text className="story-text" x={COMPARE.x - COMPARE.gap} y={COMPARE.y + 30} textAnchor="middle" fontSize={COMPARE.size} fill="#2B2A4C">{l.left}</text>
            <g transform={`translate(${COMPARE.x}, ${COMPARE.y}) scale(${COMPARE.scale})`}><ChomperBody sign={l.sign} /></g>
            <text className="story-text" x={COMPARE.x + COMPARE.gap} y={COMPARE.y + 30} textAnchor="middle" fontSize={COMPARE.size} fill="#2B2A4C">{l.right}</text>
          </g>
        ))}

        {/* The boxes: first a long track, then the hundred square. */}
        {scene.cells.map((c, i) => (
          <g key={i} className="story-move" style={{ transform: `translate(${c.x}px, ${c.y}px)`, opacity: c.o }}>
            <rect width={CELL} height={CELL} rx={8} style={{ fill: HUE[c.hue] }} stroke="#C9C5DD" strokeWidth={2} />
            <text className="story-text" x={CELL / 2} y={CELL / 2 + 8} textAnchor="middle" fontSize={22} fill="#2B2A4C">{i + 1}</text>
          </g>
        ))}
      </svg>
    </StoryPlayer>
  );
}
