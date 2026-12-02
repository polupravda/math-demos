import { useStoryboard, type Step } from './Storyboard';
import StoryPlayer from './StoryPlayer';

/*
 * A plain stage for explainer animations (see "Explainer animations" in docs/design-decisions.md), so an explainer can
 * be written as a script alone, with no drawing code of its own. A scene is a set of named pieces: blocks, numbers and
 * words, outlines, lines and dots. Between scenes the pieces only move, fade and change colour (CSS transitions), so
 * nothing jumps; a piece that appears later is already there, invisible, from the start.
 *
 * Positions are on the shared 1200 × 570 stage, in SVG units. A block's or outline's (x, y) is its top-left corner; a
 * text's is the middle of its baseline; a dot's is its centre. Sizes don't animate: pieces that grow are made of
 * blocks.
 */

export const STAGE = { w: 1200, h: 570 };

export type Piece =
  | { kind: 'block'; x: number; y: number; u: number; fill: string; stroke: string; o: number }
  | { kind: 'text'; x: number; y: number; text: string; size: number; fill: string; o: number; weight?: number }
  | { kind: 'box'; x: number; y: number; w: number; h: number; stroke: string; fill?: string; dash?: boolean; o: number; r?: number }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; width: number; o: number; dash?: boolean }
  | { kind: 'dot'; x: number; y: number; r: number; fill: string; stroke?: string; o: number };

/** A scene: pieces by name, drawn in the order they were first added (so later pieces are on top). */
export type StoryScene = Record<string, Piece>;

function Draw({ p }: { p: Piece }) {
  switch (p.kind) {
    case 'block':
      return (
        <g className="story-move" style={{ transform: `translate(${p.x}px, ${p.y}px)`, opacity: p.o }}>
          <rect x={2} y={2} width={p.u - 4} height={p.u - 4} rx={p.u * 0.14} style={{ fill: p.fill, stroke: p.stroke }} strokeWidth={3} />
        </g>
      );
    case 'text':
      return (
        <text className="story-text story-move" textAnchor="middle" fontSize={p.size} style={{ transform: `translate(${p.x}px, ${p.y}px)`, opacity: p.o, fill: p.fill, fontWeight: p.weight }}>
          {p.text}
        </text>
      );
    case 'box':
      return (
        <g className="story-move" style={{ transform: `translate(${p.x}px, ${p.y}px)`, opacity: p.o }}>
          <rect width={p.w} height={p.h} rx={p.r ?? 14} style={{ fill: p.fill ?? 'none', stroke: p.stroke }} strokeWidth={5} strokeDasharray={p.dash ? '14 10' : undefined} />
        </g>
      );
    case 'line':
      return <line className="story-move" x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeDasharray={p.dash ? '12 10' : undefined} style={{ opacity: p.o }} />;
    case 'dot':
      return (
        <g className="story-move" style={{ transform: `translate(${p.x}px, ${p.y}px)`, opacity: p.o }}>
          <circle r={p.r} style={{ fill: p.fill, stroke: p.stroke ?? 'none' }} strokeWidth={4} />
        </g>
      );
  }
}

/** An explainer: the shared player (Play, caption, controls) around a stage of pieces. */
export function BlockStory({ start, steps, onPlay, label }: { start: StoryScene; steps: Step<StoryScene>[]; onPlay: () => void; label: string }) {
  const story = useStoryboard(start, steps, onPlay);
  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? label}>
        {Object.entries(story.scene).map(([id, p]) => <Draw key={id} p={p} />)}
      </svg>
    </StoryPlayer>
  );
}

/* ---------- helpers for scripts ---------- */

/** Show (or hide) pieces. */
export const show = (s: StoryScene, ...ids: string[]) => ids.forEach((id) => { if (s[id]) s[id].o = 1; });
export const hide = (s: StoryScene, ...ids: string[]) => ids.forEach((id) => { if (s[id]) s[id].o = 0; });
/** Move a piece that has a position. */
export function moveTo(s: StoryScene, id: string, x: number, y: number) {
  const p = s[id];
  if (p && p.kind !== 'line') { p.x = x; p.y = y; }
}
