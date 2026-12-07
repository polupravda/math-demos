/*
 * The logic-sign characters (see §6 of docs/logic-stories.md): a family of round creatures, our own, like Chomp, whose
 * pose shows their sign as thick dark strokes, as Chomp's mouth is its sign. Each name holds its word:
 *
 *   Notto ¬ (not)   one arm held out and bent down: it turns a picture card over
 *   Andy  ∧ (and)   a tent hanging between its two poles, which hold it up: without either, it falls
 *   Orla  ∨ (or)    a bowl with arms open upwards: it catches one, the other, or both
 *   Cliff → (if)    stands on a little cliff; the arrow is its one-way slide off the edge
 *   Iffi  ↔ (iff)   a slide that goes both ways; "Iffi" reads the same backwards
 *
 * Each has its own body shape as well as its own colour, so they never differ by colour alone ("Same look, same thing"),
 * and none uses Next's blue. Not number characters, so they have faces. Not yet used in any task: they are shown to
 * grown-ups in the parent overview while the logic chapters are planned.
 *
 * Drawn around (0, 0), in about the same 160 × 160 box as Chomp; scale with a transform.
 */

import type { ReactElement } from 'react';

export type LogicSign = '¬' | '∧' | '∨' | '→' | '↔';

const INK = '#2B2A4C';
const SIGN = { fill: 'none', stroke: INK, strokeWidth: 14, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

type Look = { body: string; edge: string; belly: string };
const LOOKS: Record<LogicSign, Look> = {
  '¬': { body: '#3CC4B4', edge: '#239C8E', belly: '#C4F0EA' },
  '∧': { body: '#A57BF5', edge: '#7D52D6', belly: '#E6DAFD' },
  '∨': { body: '#FFBE3D', edge: '#DB9512', belly: '#FFEBC0' },
  '→': { body: '#5CC46E', edge: '#3A9A4C', belly: '#D2F2D7' },
  '↔': { body: '#F07BB0', edge: '#CF4F8A', belly: '#FCD9E9' },
};

/** Two eyes and rosy cheeks, the family's face. `look` moves the pupils sideways. */
function Face({ y, gap, edge, r = 17, look = 0 }: { y: number; gap: number; edge: string; r?: number; look?: number }) {
  return (
    <g>
      {[-gap, gap].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#fff" stroke={edge} strokeWidth={4} />
          <circle cx={x + look} cy={y + 2} r={r * 0.45} fill={INK} />
          <circle cx={x + look + 2.5} cy={y - 2} r={r * 0.15} fill="#fff" />
        </g>
      ))}
      <circle cx={-gap - r - 6} cy={y + r + 10} r={7} fill="#FF5E7E" opacity={0.35} />
      <circle cx={gap + r + 6} cy={y + r + 10} r={7} fill="#FF5E7E" opacity={0.35} />
    </g>
  );
}

const Feet = ({ edge, y = 62, gap = 28 }: { edge: string; y?: number; gap?: number }) => (
  <>
    <ellipse cx={-gap} cy={y} rx={16} ry={8} fill={edge} />
    <ellipse cx={gap} cy={y} rx={16} ry={8} fill={edge} />
  </>
);

/** Notto (¬): a small round body; its arm, the sign, goes out to the side and bends down, holding a card. */
function Notto() {
  const k = LOOKS['¬'];
  return (
    <g>
      <Feet edge={k.edge} y={60} gap={22} />
      <circle cx={-14} cy={10} r={50} fill={k.body} stroke={k.edge} strokeWidth={4} />
      <ellipse cx={-14} cy={34} rx={30} ry={16} fill={k.belly} />
      <Face y={-10} gap={20} edge={k.edge} r={15} look={5} />
      {/* the card it turns over: the back shows a crossed-out picture */}
      <g transform="translate(56 54) rotate(8)">
        <rect x={-16} y={-4} width={32} height={26} rx={5} fill="#fff" stroke={INK} strokeWidth={3} />
        <path d="M-8 3 L8 15 M8 3 L-8 15" stroke="#9A9AB0" strokeWidth={3.5} strokeLinecap="round" />
      </g>
      <path d="M-30 20 H56 V44" {...SIGN} />
    </g>
  );
}

/**
 * Andy (∧): a tent. Its two poles are the sign: they stand on the ground and meet at the top, and Andy hangs between
 * them like the tent's canvas, holding on with both hands, its hem well off the ground. Nothing else holds it up, so
 * it plainly falls without either pole.
 */
function Andy() {
  const k = LOOKS['∧'];
  // a point on a pole at height y (the poles run from the ground at x = ±64, y = 66 up to the top at 0, -70)
  const poleX = (y: number) => (64 * (y + 70)) / 136;
  return (
    <g>
      {/* its shadow on the ground, between the poles' feet */}
      <ellipse cx={0} cy={70} rx={40} ry={5} fill={INK} opacity={0.12} />
      {/* the canvas body, hanging from the top of the poles, with a wavy hem */}
      <path d="M0 -56 L-44 34 Q-33 44 -22 36 Q-11 44 0 36 Q11 44 22 36 Q33 44 44 34 Z" fill={k.body} stroke={k.edge} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={0} cy={24} rx={22} ry={8} fill={k.belly} />
      <Face y={4} gap={13} edge={k.edge} r={11} />
      {/* the poles: the sign */}
      <path d="M-64 66 L0 -70 L64 66" {...SIGN} />
      {/* its hands, holding on to the poles */}
      {[-1, 1].map((side) => <ellipse key={side} cx={side * poleX(-6)} cy={-6} rx={9} ry={11} fill={k.body} stroke={k.edge} strokeWidth={3} />)}
    </g>
  );
}

/** Orla (∨): a wide, low bowl with feet; its arms open upwards, catching what falls in. */
function Orla() {
  const k = LOOKS['∨'];
  return (
    <g>
      <Feet edge={k.edge} y={60} gap={34} />
      <path d="M-74 -14 H74 C74 34 44 58 0 58 C-44 58 -74 34 -74 -14 Z" fill={k.body} stroke={k.edge} strokeWidth={4} />
      <ellipse cx={0} cy={36} rx={36} ry={12} fill={k.belly} />
      <Face y={10} gap={40} edge={k.edge} r={13} />
      {/* an apple falling in */}
      <circle cx={0} cy={-58} r={11} fill="#FF6B5E" stroke="#D9473B" strokeWidth={3} />
      <path d="M0 -69 q3 -7 9 -8" stroke="#3A9A4C" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M-58 -70 L0 26 L58 -70" {...SIGN} />
    </g>
  );
}

/** Cliff (→): stands on a little cliff; the arrow is its slide, which only goes one way, off the edge. */
function Cliff() {
  const k = LOOKS['→'];
  return (
    <g>
      {/* the cliff: a rock with a drop on the right */}
      <path d="M-80 34 H22 L28 70 H-80 Z" fill="#C9B79C" stroke="#A08A6A" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-62 48 h16 M-30 56 h18" stroke="#A08A6A" strokeWidth={3} strokeLinecap="round" />
      <path d="M-30 -52 C2 -52 22 -30 22 -6 C22 20 4 32 -30 32 C-64 32 -82 20 -82 -6 C-82 -30 -62 -52 -30 -52 Z" fill={k.body} stroke={k.edge} strokeWidth={4} />
      <ellipse cx={-30} cy={16} rx={26} ry={10} fill={k.belly} />
      <Face y={-24} gap={16} edge={k.edge} r={13} look={5} />
      <path d="M-56 4 H70 M48 -18 L72 4 L48 26" {...SIGN} />
    </g>
  );
}

/** Iffi (↔): a round body; its slide goes both ways. */
function Iffi() {
  const k = LOOKS['↔'];
  return (
    <g>
      <Feet edge={k.edge} />
      <path d="M0 -50 C40 -50 62 -24 62 8 C62 42 38 62 0 62 C-38 62 -62 42 -62 8 C-62 -24 -40 -50 0 -50 Z" fill={k.body} stroke={k.edge} strokeWidth={4} />
      <ellipse cx={0} cy={38} rx={36} ry={15} fill={k.belly} />
      <Face y={-20} gap={22} edge={k.edge} r={15} />
      <path d="M-72 14 H72 M-50 -8 L-74 14 L-50 36 M50 -8 L74 14 L50 36" {...SIGN} />
    </g>
  );
}

export const LOGIC_CHARACTERS: { sign: LogicSign; name: string; word: string; line: string; Body: () => ReactElement }[] = [
  { sign: '¬', name: 'Notto', word: 'not', line: 'Notto turns it over: rain becomes not rain. Turn it twice, and it’s back.', Body: Notto },
  { sign: '∧', name: 'Andy', word: 'and', line: 'Andy is a tent. A tent needs both its poles: take one away, and it falls down.', Body: Andy },
  { sign: '∨', name: 'Orla', word: 'or', line: 'Orla catches what falls in: one, the other, or both. Only nothing makes Orla sad.', Body: Orla },
  { sign: '→', name: 'Cliff', word: 'if … then', line: 'Cliff’s slide only goes one way: down the slide, you land in the sand pit. But not everyone in the sand pit came down the slide.', Body: Cliff },
  { sign: '↔', name: 'Iffi', word: 'exactly when (if and only if)', line: 'Iffi’s slide goes both ways, and Iffi reads the same backwards: I, f, f, i.', Body: Iffi },
];

/** A logic character on its own, for anywhere outside an SVG stage. */
export function LogicCharacter({ sign, size = 96 }: { sign: LogicSign; size?: number }) {
  const c = LOGIC_CHARACTERS.find((x) => x.sign === sign)!;
  return (
    <svg width={size} height={size} viewBox="-84 -86 168 162" role="img" aria-label={`${c.name}, the sign ${c.sign}: ${c.word}`}>
      <c.Body />
    </svg>
  );
}
