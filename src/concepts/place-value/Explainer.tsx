import { useMemo } from 'react';
import { character } from '../../characters/characters';
import { HUNDRED, SEAM, UNIT, darken } from '../../characters/palette';
import { layout } from '../../characters/render';
import type { NumberCharacter } from '../../characters/types';
import { useStoryboard } from '../../kid/Storyboard';
import StoryPlayer from '../../kid/StoryPlayer';
import { CARD_H, CARD_Y, CARDS, DIGIT, LABELS, PIECES, START, STAGE, STEPS, U, type Look, type PieceDef } from './explainerScript';

/**
 * Place value's first screen: an explainer animation (the script is in explainerScript.ts, the engine in
 * src/kid/Storyboard.tsx). Everything is drawn in one SVG stage of fixed proportions, so the page layout never
 * changes; pieces, labels and cards move with slow CSS transitions between the storyboard's scenes.
 */

/** The rectangles of one piece in a given look. The structure never changes with the look, so fills can fade. */
function pieceRects(def: PieceDef, look: Look) {
  if (def.kind === 'hundred') return layout(character(100), U);
  const blocks = def.kind === 'ten'
    ? Array.from({ length: 10 }, (_, y) => ({ x: 0, y, fill: look.fill, border: look.border, group: 0 }))
    : [{ x: 0, y: 0, fill: look.fill, border: look.border }];
  const c: NumberCharacter = { n: blocks.length, name: '', source: 'derived', width: 1, height: blocks.length, blocks, note: '' };
  return layout(c, U);
}

function Piece({ def, x, y, single, o }: { def: PieceDef; x: number; y: number; single: boolean; o: number }) {
  const own = useMemo(() => pieceRects(def, def.own), [def]);
  const solo = useMemo(() => pieceRects(def, def.single), [def]);
  const rects = single ? solo : own;
  return (
    <g className="story-move" style={{ transform: `translate(${x}px, ${y}px)`, opacity: o }}>
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={{ fill: r.fill }} />)}
    </g>
  );
}

/** The app's picture words: a ten-stick, a cube, a hundred square. Centred on (0, 0). */
function Icon({ kind }: { kind: 'hundred' | 'ten' | 'one' }) {
  if (kind === 'ten') return (
    <g>
      <rect x={-9} y={-30} width={18} height={60} rx={3} fill="#fff" stroke={UNIT[1]} strokeWidth={4} />
      {/* ten blocks: nine lines between them */}
      {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M-7 ${-30 + (k + 1) * 6}H7`} stroke={UNIT[1]} strokeOpacity={0.35} strokeWidth={1.2} />)}
    </g>
  );
  if (kind === 'one') return <rect x={-14} y={-14} width={28} height={28} rx={4} fill={UNIT[1]} stroke={darken(UNIT[1])} strokeWidth={3} />;
  return (
    <g>
      <rect x={-28} y={-28} width={56} height={56} rx={4} fill={HUNDRED.a} stroke={HUNDRED.border} strokeWidth={4} />
      {[-14, 0, 14].map((d) => <path key={d} d={`M${d} -26V26M-26 ${d}H26`} stroke={SEAM} strokeWidth={2} />)}
    </g>
  );
}

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  const story = useStoryboard(START, STEPS, onPlay);
  const { scene } = story;
  const label = (layer: 'blocks' | 'cards') =>
    LABELS.filter((l) => l.layer === layer).map((l) => {
      const s = scene.labels[l.id];
      return (
        <g key={l.id} className="story-move" style={{ transform: `translate(${s.x}px, ${s.y}px)`, opacity: s.o }} aria-hidden={s.o ? undefined : true}>
          {l.icon ? <Icon kind={l.icon} /> : <text className="story-text" textAnchor="middle" fontSize={l.size} fill={l.colour ?? '#2B2A4C'}>{l.text}</text>}
        </g>
      );
    });

  return (
    <StoryPlayer story={story}>
      <svg viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={story.step?.caption ?? 'Twenty-Three'}>
        {/* The blocks and their labels; they move up and shrink to make room for the number cards. */}
        <g className="story-move" style={{ transform: scene.zoom ? 'translate(600px, 26px) scale(.58) translate(-600px, -130px)' : 'none' }}>
          {PIECES.map((p) => <Piece key={p.id} def={p} {...scene.pieces[p.id]} />)}
          {label('blocks')}
        </g>
        {/* Number cards, stacked so that a later card hides the zeros of the card under it. */}
        {CARDS.map((c) => {
          const s = scene.cards[c.id];
          const w = c.digits.length * DIGIT;
          return (
            <g key={c.id} className="story-move" style={{ transform: `translate(${s.x}px, ${CARD_Y}px)`, opacity: s.o }}>
              {/* An inner group, so a peek (sliding over a zero and back) adds to wherever the card stands. */}
              <g className={s.peek ? 'story-peek' : undefined} style={s.peek ? ({ '--peek': `${s.peek}px` } as React.CSSProperties) : undefined}>
              <rect className="story-card" x={-6} y={0} width={w + 12} height={CARD_H} rx={24} style={{ strokeOpacity: s.apart ? 1 : 0 }} />
              {[...c.digits].map((d, i) => (
                <text key={i} className="story-text story-digit" x={i * DIGIT + DIGIT / 2} y={CARD_H / 2 + 48} textAnchor="middle" fill={c.colours[i]}>{d}</text>
              ))}
              {[...c.digits].map((d, i) => d === '0' && i > 0 && (
                <ellipse key={`r${i}`} className="story-ring" cx={i * DIGIT + DIGIT / 2} cy={CARD_H / 2 + 6} rx={40} ry={66} style={{ opacity: s.ring ? 1 : 0 }} />
              ))}
              </g>
            </g>
          );
        })}
        {label('cards')}
      </svg>
    </StoryPlayer>
  );
}
