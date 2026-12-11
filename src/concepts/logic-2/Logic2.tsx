import type { ReactNode } from 'react';
import { PlacesBoard, type Placed } from '../../kid/Places';
import { Card, INK, Kid } from '../logic-1/Logic';

/*
 * Pictures and inputs for "Logic: if … then" (docs/logic-stories.md, L2).
 *
 *   facts       each fact has words (yes, no, and the question) and an icon; "not" is the icon with a grey cross, or
 *               its natural opposite where there is one (a lamp that is off, the sun instead of rain)
 *   day cards   one possible day of a pictured world: both facts at once (rain or sun, Paul with or without his
 *               umbrella); the four day cards are the possibility cards of the plan
 *   dominoes    a rule ("if it rains, Paul takes his umbrella") is a one-way domino: the "if" picture on the left,
 *               what follows on the right, and a point on its right end that shows which way it goes
 *   inputs      CardsBoard (drag cards into a grey box: days that can't happen), ChainInput (dominoes in a row), and
 *               the Yes / No / Can't tell answer
 */

/* ---------- icons, drawn around (0, 0), about 70 units across ---------- */

const Cloud = ({ fill = '#B9C3D6' }: { fill?: string }) => (
  <path d="M-26 6 C-38 6 -38 -14 -24 -14 C-22 -28 -2 -32 6 -20 C16 -28 32 -20 28 -6 C38 -4 36 8 26 8 Z" fill={fill} stroke="#8D98AE" strokeWidth={3} strokeLinejoin="round" transform="translate(0 -8)" />
);
const ICONS: Record<string, ReactNode> = {
  rain: <g><Cloud />{[-16, 0, 16].map((x) => <path key={x} d={`M${x} 10 l-4 12`} stroke="#3C8DDB" strokeWidth={4} strokeLinecap="round" />)}</g>,
  snow: <g><Cloud fill="#DDE6F3" />{[-16, 0, 16].map((x, k) => <g key={x} transform={`translate(${x} ${k === 1 ? 22 : 16})`} stroke="#6FA8DC" strokeWidth={3} strokeLinecap="round"><path d="M-6 0 H6 M-3 -5 L3 5 M3 -5 L-3 5" /></g>)}</g>,
  sun: <g><circle r={16} fill="#FFC531" stroke="#E0A50E" strokeWidth={3} />{Array.from({ length: 8 }, (_, k) => <path key={k} d="M0 -22 V-30" stroke="#E0A50E" strokeWidth={4} strokeLinecap="round" transform={`rotate(${k * 45})`} />)}</g>,
  umbrella: <g><path d="M-30 0 C-30 -32 30 -32 30 0 C24 -6 16 -6 10 0 C4 -6 -4 -6 -10 0 C-16 -6 -24 -6 -30 0 Z" fill="#E5484D" stroke="#B8333A" strokeWidth={3} strokeLinejoin="round" /><path d="M0 0 V24 q0 6 -6 6 q-6 0 -6 -6" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></g>,
  bell: <g><path d="M-18 12 C-18 -6 -14 -20 0 -22 C14 -20 18 -6 18 12 L24 18 H-24 Z" fill="#FFC531" stroke="#D69E0B" strokeWidth={3} strokeLinejoin="round" /><circle cy={22} r={5} fill="#D69E0B" /><path d="M-30 -14 q-6 10 0 20 M30 -14 q6 10 0 20" stroke="#8A88A8" strokeWidth={3} fill="none" strokeLinecap="round" /></g>,
  apple: <g><circle r={20} fill="#F2544B" stroke="#C93A33" strokeWidth={3} /><path d="M0 -19 q3 -9 11 -10" stroke="#3A9A4C" strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M14 -10 a9 9 0 0 0 4 14" fill="#fff" /></g>,
  lampOn: <g><path d="M-30 -30 L30 -30 L48 10 L-48 10 Z" fill="#FFF4C2" opacity={0.8} /><path d="M-16 -30 H16 L22 -10 H-22 Z" fill="#FFC531" stroke="#D69E0B" strokeWidth={3} strokeLinejoin="round" /><path d="M0 -10 V24 M-12 26 H12" stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>,
  lampOff: <g><path d="M-16 -30 H16 L22 -10 H-22 Z" fill="#A9A7BE" stroke="#7E7C98" strokeWidth={3} strokeLinejoin="round" /><path d="M0 -10 V24 M-12 26 H12" stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>,
  book: <g><path d="M0 -14 C-10 -20 -24 -20 -30 -16 V18 C-24 14 -10 14 0 20 C10 14 24 14 30 18 V-16 C24 -20 10 -20 0 -14 Z" fill="#fff" stroke="#3C8DDB" strokeWidth={3} strokeLinejoin="round" /><path d="M0 -14 V20 M-22 -6 H-8 M-22 2 H-8 M8 -6 H22 M8 2 H22" stroke="#3C8DDB" strokeWidth={2.5} /></g>,
  sledge: <g><rect x={-26} y={-8} width={52} height={10} rx={4} fill="#C98A43" stroke="#9A6528" strokeWidth={2.5} /><path d="M-22 2 V12 M22 2 V12 M-30 14 H28 q10 0 10 -10" stroke="#5B5A78" strokeWidth={4} fill="none" strokeLinecap="round" /></g>,
  oma: <g><circle cy={-4} r={18} fill="#F5C7A4" stroke="#D9A07C" strokeWidth={2.5} /><path d="M-19 -6 C-19 -30 19 -30 19 -6 C12 -16 -12 -16 -19 -6 Z" fill="#D4D4DE" /><circle cy={-26} r={8} fill="#D4D4DE" /><path d="M-24 30 C-24 16 24 16 24 30" fill="#B07CC6" /></g>,
  cake: <g><path d="M-26 -4 H26 V18 H-26 Z" fill="#F4B26B" stroke="#C98A43" strokeWidth={3} /><path d="M-28 -8 C-28 -16 28 -16 28 -8 V0 C20 6 12 -2 4 4 C-4 8 -12 -2 -20 4 C-24 6 -28 2 -28 0 Z" fill="#FFF2F6" stroke="#E6B9C8" strokeWidth={2.5} /><rect x={-3} y={-28} width={6} height={16} rx={2} fill="#4D9CF0" /><path d="M0 -36 c4 4 3 8 0 8 c-3 0 -4 -4 0 -8 Z" fill="#FFC531" /><ellipse cy={22} rx={34} ry={6} fill="#E8E6F2" /></g>,
  mitten: <g><path d="M-12 22 V-6 C-12 -20 12 -22 14 -6 V22 Z" fill="#7FC4F0" stroke="#3C8DDB" strokeWidth={3} strokeLinejoin="round" /><path d="M-12 2 C-24 -2 -24 -16 -14 -14" fill="#7FC4F0" stroke="#3C8DDB" strokeWidth={3} /><path d="M-12 16 H14" stroke="#fff" strokeWidth={4} /><path d="M22 -20 l6 -6 M24 -8 h8 M18 -28 v-8" stroke="#6FA8DC" strokeWidth={3} strokeLinecap="round" /></g>,
  mug: <g><path d="M-18 -14 H14 V16 C14 22 -18 22 -18 16 Z" fill="#B07A4F" stroke="#7E5230" strokeWidth={3} /><path d="M14 -6 C26 -6 26 10 14 10" fill="none" stroke="#7E5230" strokeWidth={4} /><path d="M-10 -22 q-4 -6 0 -12 M0 -22 q-4 -6 0 -12" stroke="#B9B7CC" strokeWidth={3} fill="none" strokeLinecap="round" /></g>,
  puddle: <g><ellipse cy={10} rx={32} ry={12} fill="#8EC5F0" stroke="#3C8DDB" strokeWidth={3} /><ellipse cx={-8} cy={8} rx={10} ry={3} fill="#fff" opacity={0.7} /></g>,
  boots: <g>{[-14, 14].map((x) => <path key={x} transform={`translate(${x} 0)`} d="M-8 -22 H6 V10 H14 C18 10 18 22 14 22 H-8 Z" fill="#FFC531" stroke="#D69E0B" strokeWidth={3} strokeLinejoin="round" />)}</g>,
  splash: <g><ellipse cy={18} rx={30} ry={8} fill="#8EC5F0" stroke="#3C8DDB" strokeWidth={3} />{[[-20, -4], [-8, -16], [8, -16], [20, -4]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5} fill="#3C8DDB" />)}<path d="M-6 6 L0 -4 L6 6" stroke="#3C8DDB" strokeWidth={4} fill="none" strokeLinecap="round" /></g>,
  lake: <g>{[-12, 0, 12].map((y) => <path key={y} d={`M-30 ${y} q7.5 -7 15 0 t15 0 t15 0 t15 0`} stroke="#3C8DDB" strokeWidth={4} fill="none" strokeLinecap="round" />)}</g>,
  boat: <g><path d="M-30 6 H30 L20 20 H-20 Z" fill="#E86C4F" stroke="#B94B32" strokeWidth={3} strokeLinejoin="round" /><path d="M0 4 V-28" stroke={INK} strokeWidth={3} /><path d="M2 -26 L24 0 H2 Z" fill="#fff" stroke="#C9C5DD" strokeWidth={2.5} /></g>,
  duck: <g><ellipse cx={-2} cy={8} rx={22} ry={13} fill="#FFD43B" stroke="#E0A50E" strokeWidth={3} /><circle cx={14} cy={-10} r={11} fill="#FFD43B" stroke="#E0A50E" strokeWidth={3} /><path d="M24 -10 L34 -6 L24 -4 Z" fill="#F08C1F" /><circle cx={16} cy={-12} r={2.5} fill={INK} /></g>,
  recorder: <g transform="rotate(35)"><rect x={-6} y={-32} width={12} height={62} rx={5} fill="#F1D3A2" stroke="#C99A55" strokeWidth={3} />{[-14, -4, 6, 16].map((y) => <circle key={y} cy={y} r={2.6} fill="#7E5230" />)}</g>,
  notes: <g fill={INK}><ellipse cx={-14} cy={16} rx={8} ry={6} /><ellipse cx={14} cy={10} rx={8} ry={6} /><path d="M-7 16 V-20 L21 -26 V10" stroke={INK} strokeWidth={4} fill="none" /></g>,
  clap: <g>{[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1) rotate(-14)`} d="M2 22 C-14 22 -16 6 -14 -6 L-12 -22 C-11 -26 -6 -26 -6 -22 L-6 -6 L-4 -24 C-3 -28 2 -28 2 -24 Z" fill="#F5C7A4" stroke="#D9A07C" strokeWidth={2.5} strokeLinejoin="round" />)}<path d="M-6 -36 l-3 -6 M6 -36 l3 -6 M0 -38 v-6" stroke="#FFC531" strokeWidth={3} strokeLinecap="round" /></g>,
  sticker: <path d="M0 -28 L8 -9 L28 -8 L13 5 L18 25 L0 14 L-18 25 L-13 5 L-28 -8 L-8 -9 Z" fill="#FFC531" stroke="#E0A50E" strokeWidth={3} strokeLinejoin="round" />,
  steam: <g><path d="M-14 22 q-8 -10 0 -20 t0 -20 M0 22 q-8 -10 0 -20 t0 -20 M14 22 q-8 -10 0 -20 t0 -20" stroke="#E86C9A" strokeWidth={4} fill="none" strokeLinecap="round" /></g>,
  heart: <path d="M0 24 C-34 2 -26 -26 -6 -20 C-2 -18 0 -14 0 -12 C0 -14 2 -18 6 -20 C26 -26 34 2 0 24 Z" fill="#FF6F91" stroke="#D94C70" strokeWidth={3} strokeLinejoin="round" />,
  tree: <g><rect x={-5} y={4} width={10} height={22} fill="#9A6528" /><circle cy={-10} r={22} fill="#5CC46E" stroke="#3A9A4C" strokeWidth={3} /></g>,
  pool: <g><rect x={-30} y={-6} width={60} height={28} rx={6} fill="#8EC5F0" stroke="#3C8DDB" strokeWidth={3} /><path d="M14 -6 V-28 M24 -6 V-28 M14 -24 H24 M14 -14 H24" stroke="#8A88A8" strokeWidth={3} strokeLinecap="round" /><path d="M-24 6 q6 -5 12 0 t12 0" stroke="#fff" strokeWidth={3} fill="none" /></g>,
  calendar: <g><rect x={-26} y={-22} width={52} height={48} rx={6} fill="#fff" stroke="#8A88A8" strokeWidth={3} /><rect x={-26} y={-22} width={52} height={14} rx={6} fill="#E5484D" /><path d="M0 -2 L4 6 L13 7 L6 13 L8 21 L0 17 L-8 21 L-6 13 L-13 7 L-4 6 Z" fill="#FFC531" /></g>,
  pancakes: <g>{[14, 6, -2].map((y) => <ellipse key={y} cy={y} rx={28} ry={7} fill="#F2B866" stroke="#C98A43" strokeWidth={2.5} />)}<path d="M-6 -10 h12 v6 h-12 z" fill="#FFE27A" /><ellipse cy={22} rx={34} ry={6} fill="#E8E6F2" /></g>,
  waffle: <g><rect x={-24} y={-18} width={48} height={40} rx={8} fill="#E9B45E" stroke="#B9842F" strokeWidth={3} /><path d="M-12 -18 V22 M0 -18 V22 M12 -18 V22 M-24 -6 H24 M-24 6 H24" stroke="#B9842F" strokeWidth={2.5} /></g>,
  present: <g><rect x={-24} y={-10} width={48} height={34} rx={4} fill="#A88BEA" stroke="#7D5ED6" strokeWidth={3} /><rect x={-28} y={-18} width={56} height={10} rx={3} fill="#A88BEA" stroke="#7D5ED6" strokeWidth={3} /><path d="M0 -18 V24" stroke="#FFC531" strokeWidth={6} /><path d="M0 -18 C-14 -32 -22 -18 0 -18 C22 -18 14 -32 0 -18" fill="none" stroke="#FFC531" strokeWidth={4} /></g>,
  bike: <g fill="none" stroke={INK} strokeWidth={3.5}><circle cx={-18} cy={10} r={12} /><circle cx={18} cy={10} r={12} /><path d="M-18 10 L-6 -8 H12 L18 10 M-6 -8 L2 10 L12 -8 M-10 -14 H-2 M12 -8 L10 -16 H16" stroke="#E5484D" strokeLinejoin="round" /></g>,
  // an open door (no arrow: an arrow is Cliff's sign in L3)
  door: <g><rect x={-22} y={-32} width={44} height={64} rx={3} fill="#4A4870" stroke="#9A6528" strokeWidth={4} /><path d="M-20 -30 L8 -24 V36 L-20 30 Z" fill="#C98A43" stroke="#9A6528" strokeWidth={3} strokeLinejoin="round" /><circle cx={2} cy={4} r={3.5} fill="#FFC531" /><path d="M10 30 h18" stroke="#9A6528" strokeWidth={4} strokeLinecap="round" /></g>,
  helmet: <g><path d="M-28 12 C-28 -20 28 -20 28 12 Z" fill="#3C8DDB" stroke="#2A6CB0" strokeWidth={3} strokeLinejoin="round" /><path d="M-10 -14 V0 M4 -16 V0" stroke="#fff" strokeWidth={4} strokeLinecap="round" /><path d="M-30 12 H30" stroke="#2A6CB0" strokeWidth={4} strokeLinecap="round" /></g>,
};

/** A grey cross in the corner: the fact is not so. The same mark as "not true" in L1's explainer and the answer "No". */
export const NotMark = ({ x = 24, y = -24 }: { x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={13} fill="#9A98B0" stroke="#fff" strokeWidth={2} />
    <path d="M-5.5 -5.5 L5.5 5.5 M5.5 -5.5 L-5.5 5.5" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

/* ---------- facts ---------- */

export interface Fact {
  id: string;
  /** "it rains", "it does not rain", "Does it rain?" */
  yes: string;
  no: string;
  ask: string;
  icon: string;
  /** The icon for "not", where there is a natural one (the sun for "it does not rain"); otherwise the icon crossed. */
  offIcon?: string;
}
const f = (id: string, yes: string, no: string, ask: string, icon: string, offIcon?: string): Fact => ({ id, yes, no, ask, icon, offIcon });

export const FACTS = {
  rain: f('rain', 'it rains', 'it does not rain', 'Does it rain?', 'rain', 'sun'),
  umbrella: f('umbrella', 'Paul takes his umbrella', 'Paul does not take his umbrella', 'Does Paul take his umbrella?', 'umbrella'),
  bell: f('bell', 'the bell rings', 'the bell does not ring', 'Does the bell ring?', 'bell'),
  apple: f('apple', 'Emil eats his apple', 'Emil does not eat his apple', 'Does Emil eat his apple?', 'apple'),
  lamp: f('lamp', 'Mia’s lamp is on', 'Mia’s lamp is off', 'Is Mia’s lamp on?', 'lampOn', 'lampOff'),
  book: f('book', 'Mia reads her book', 'Mia does not read her book', 'Does Mia read her book?', 'book'),
  lsnow: f('lsnow', 'it snows', 'it does not snow', 'Does it snow?', 'snow', 'sun'),
  lsledge: f('lsledge', 'Lena takes her sledge', 'Lena does not take her sledge', 'Does Lena take her sledge?', 'sledge'),
  oma: f('oma', 'Oma visits', 'Oma does not visit', 'Does Oma visit?', 'oma'),
  cake: f('cake', 'we bake a cake', 'we do not bake a cake', 'Do we bake a cake?', 'cake'),
  // chains
  sledging: f('sledging', 'we go sledging', 'we do not go sledging', 'Do we go sledging?', 'sledge'),
  cold: f('cold', 'our hands get cold', 'our hands do not get cold', 'Do our hands get cold?', 'mitten'),
  cocoa: f('cocoa', 'we drink hot chocolate', 'we do not drink hot chocolate', 'Do we drink hot chocolate?', 'mug'),
  puddles: f('puddles', 'there are puddles', 'there are no puddles', 'Are there puddles?', 'puddle'),
  wellies: f('wellies', 'Lena wears her wellies', 'Lena does not wear her wellies', 'Does Lena wear her wellies?', 'boots'),
  jump: f('jump', 'Lena jumps in the puddles', 'Lena does not jump in the puddles', 'Does Lena jump in the puddles?', 'splash'),
  shine: f('shine', 'the sun shines', 'the sun does not shine', 'Does the sun shine?', 'sun'),
  lake: f('lake', 'we go to the lake', 'we do not go to the lake', 'Do we go to the lake?', 'lake'),
  boat: f('boat', 'we take the boat', 'we do not take the boat', 'Do we take the boat?', 'boat'),
  ducks: f('ducks', 'we see ducks', 'we do not see ducks', 'Do we see ducks?', 'duck'),
  practise: f('practise', 'Lena practises', 'Lena does not practise', 'Does Lena practise?', 'recorder'),
  well: f('well', 'Lena plays the song well', 'Lena does not play the song well', 'Does Lena play the song well?', 'notes'),
  claps: f('claps', 'Oma claps', 'Oma does not clap', 'Does Oma clap?', 'clap'),
  sticker: f('sticker', 'Lena gets a sticker', 'Lena does not get a sticker', 'Does Lena get a sticker?', 'sticker'),
  smell: f('smell', 'the kitchen smells nice', 'the kitchen does not smell nice', 'Does the kitchen smell nice?', 'steam'),
  happy: f('happy', 'Ben is happy', 'Ben is not happy', 'Is Ben happy?', 'heart'),
  // if … then … or / and
  sunny: f('sunny', 'it is sunny', 'it is not sunny', 'Is it sunny?', 'sun'),
  park: f('park', 'we go to the park', 'we do not go to the park', 'Do we go to the park?', 'tree'),
  pool: f('pool', 'we go to the pool', 'we do not go to the pool', 'Do we go to the pool?', 'pool'),
  saturday: f('saturday', 'it is Saturday', 'it is not Saturday', 'Is it Saturday?', 'calendar'),
  pancakes: f('pancakes', 'Opa makes pancakes', 'Opa does not make pancakes', 'Does Opa make pancakes?', 'pancakes'),
  waffles: f('waffles', 'Opa makes waffles', 'Opa does not make waffles', 'Does Opa make waffles?', 'waffle'),
  birthday: f('birthday', 'it is Mia’s birthday', 'it is not Mia’s birthday', 'Is it Mia’s birthday?', 'present'),
  bike: f('bike', 'Mia gets a bike', 'Mia does not get a bike', 'Does Mia get a bike?', 'bike'),
  // the owner's example (L3 stretch)
  nice: f('nice', 'the weather is nice', 'the weather is not nice', 'Is the weather nice?', 'sun'),
  out: f('out', 'we go out', 'we do not go out', 'Do we go out?', 'door'),
  park2: f('park2', 'we go to the park', 'we do not go to the park', 'Did we go to the park?', 'tree'),
  visit: f('visit', 'we visit Oma', 'we do not visit Oma', 'Did we visit Oma?', 'oma'),
  helmet: f('helmet', 'Mia gets a helmet', 'Mia does not get a helmet', 'Does Mia get a helmet?', 'helmet'),
} satisfies Record<string, Fact>;

/** A fact, or its "not". */
export interface Lit { fact: Fact; v: boolean }
export const said = (l: Lit) => (l.v ? l.fact.yes : l.fact.no);

/** A fact's picture: its icon, or for "not" its natural opposite or the icon with a grey cross. */
export function LitIcon({ l, x = 0, y = 0, s = 1 }: { l: Lit; x?: number; y?: number; s?: number }) {
  const off = !l.v && l.fact.offIcon;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {ICONS[off ? l.fact.offIcon! : l.fact.icon]}
      {!l.v && !off && <NotMark />}
    </g>
  );
}

/* ---------- pictured worlds: day cards ---------- */

/** A world with two facts that can be drawn together: the "if" (top left) and what may follow (on the child). */
export interface World { id: string; p: Fact; q: Fact; draw: (q: boolean) => ReactNode; alt: string }

export const WORLDS: World[] = [
  {
    id: 'paul', p: FACTS.rain, q: FACTS.umbrella, alt: 'If it is very sunny, Paul takes his umbrella too.',
    draw: (q) => <Kid jumper="#5CC46E" right={q ? <g transform="translate(40 -12) scale(0.8)">{ICONS.umbrella}</g> : null} />,
  },
  {
    id: 'emil', p: FACTS.bell, q: FACTS.apple, alt: 'If Emil is hungry, he eats his apple too.',
    draw: (q) => <Kid jumper="#F7A64A" right={q ? <g transform="translate(36 20) scale(0.55)">{ICONS.apple}</g> : null} />,
  },
  {
    id: 'mia', p: FACTS.lamp, q: FACTS.book, alt: 'If the sun shines in, Mia reads her book too.',
    draw: (q) => <Kid jumper="#5BB8C9" hair="long" left={q ? <g transform="translate(0 24) scale(0.7)">{ICONS.book}</g> : null} />,
  },
  {
    id: 'lena', p: FACTS.lsnow, q: FACTS.lsledge, alt: 'If there is old snow on the hill, Lena takes her sledge too.',
    draw: (q) => <Kid jumper="#A88BEA" hair="bunches" right={q ? <g transform="translate(34 50) scale(0.7)">{ICONS.sledge}</g> : null} />,
  },
  {
    id: 'oma', p: FACTS.oma, q: FACTS.cake, alt: 'If it is Ben’s birthday, we bake a cake too.',
    draw: (q) => <Kid jumper="#E86C4F" right={q ? <g transform="translate(40 34) scale(0.6)">{ICONS.cake}</g> : null} />,
  },
];

/** One possible day: the "if" fact in a bubble at the top left, the child with or without the thing. */
export function DayCard({ w, p, q }: { w: World; p: boolean; q: boolean }) {
  return (
    <Card>
      <g transform="translate(12 10) scale(0.9)">{w.draw(q)}</g>
      <circle cx={-46} cy={-46} r={26} fill="#F4F3FA" />
      <LitIcon l={{ fact: w.p, v: p }} x={-46} y={-46} s={0.62} />
    </Card>
  );
}

/** A day card on its own, as an answer to pick. */
export const DayOption = ({ w, p, q }: { w: World; p: boolean; q: boolean }) => (
  <svg className="lc-option" viewBox="-76 -76 152 152" aria-label="A day"><DayCard w={w} p={p} q={q} /></svg>
);

/* ---------- dominoes and fact cards: the clues ---------- */

const DW = 176, DH = 88;
/** A rule as a one-way domino: "if" on the left, what follows on the right; the point on the right shows the way. */
export function Domino({ a, b, x = 0, y = 0 }: { a: Lit; b: Lit; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-DW / 2 + 14} ${-DH / 2} H${DW / 2 - 8} L${DW / 2 + 12} 0 L${DW / 2 - 8} ${DH / 2} H${-DW / 2 + 14} Q${-DW / 2} ${DH / 2} ${-DW / 2} ${DH / 2 - 14} V${-DH / 2 + 14} Q${-DW / 2} ${-DH / 2} ${-DW / 2 + 14} ${-DH / 2} Z`}
        fill="#fff" stroke="#C9C5DD" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M0 ${-DH / 2 + 12} V${DH / 2 - 12}`} stroke="#C9C5DD" strokeWidth={4} strokeLinecap="round" />
      <LitIcon l={a} x={-DW / 4} s={0.85} />
      <LitIcon l={b} x={DW / 4 - 2} s={0.85} />
    </g>
  );
}
/** A fact that is so (or not so) today: a square card. */
export function FactCard({ l, x = 0, y = 0 }: { l: Lit; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-DH / 2} y={-DH / 2} width={DH} height={DH} rx={16} fill="#FFFBEF" stroke="#E9D9A6" strokeWidth={4} />
      <LitIcon l={l} s={0.85} />
    </g>
  );
}

export type Clue = { kind: 'rule'; a: Lit; b: Lit } | { kind: 'fact'; l: Lit } | { kind: 'group'; a: Lit; b: Lit[]; join: 'or' | 'and' };

/** The clues in a row, to keep them in view: rules as dominoes, facts as cards. */
export function Clues({ clues }: { clues: Clue[] }) {
  const width = (c: Clue) => (c.kind === 'fact' ? DH : c.kind === 'group' ? DW + 84 : DW + 14);
  const GAP = 22;
  let at = 0;
  const xs = clues.map((c) => { const x = at + width(c) / 2; at += width(c) + GAP; return x; });
  const W = at - GAP;
  return (
    <svg className="lc-clues" width={W + 8} height={DH + 8} viewBox={`-4 ${-DH / 2 - 4} ${W + 8} ${DH + 8}`} aria-hidden="true">
      {clues.map((c, k) => (c.kind === 'fact' ? <FactCard key={k} l={c.l} x={xs[k]} />
        : c.kind === 'rule' ? <Domino key={k} a={c.a} b={c.b} x={xs[k] - 7} />
          : <GroupDomino key={k} a={c.a} b={c.b} join={c.join} x={xs[k] - 7} />))}
    </svg>
  );
}

/** A rule whose "then" is two things (or, and): the right half holds both, small. */
function GroupDomino({ a, b, join, x }: { a: Lit; b: Lit[]; join: 'or' | 'and'; x: number }) {
  const w = DW + 70;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M${-w / 2 + 14} ${-DH / 2} H${w / 2 - 8} L${w / 2 + 12} 0 L${w / 2 - 8} ${DH / 2} H${-w / 2 + 14} Q${-w / 2} ${DH / 2} ${-w / 2} ${DH / 2 - 14} V${-DH / 2 + 14} Q${-w / 2} ${-DH / 2} ${-w / 2 + 14} ${-DH / 2} Z`}
        fill="#fff" stroke="#C9C5DD" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${-w / 2 + DW / 2} ${-DH / 2 + 12} V${DH / 2 - 12}`} stroke="#C9C5DD" strokeWidth={4} strokeLinecap="round" />
      <LitIcon l={a} x={-w / 2 + DW / 4} s={0.85} />
      <rect x={-w / 2 + DW / 2 + 12} y={-DH / 2 + 10} width={w - DW / 2 - 30} height={DH - 20} rx={14} fill="#F1EEFC" stroke="#CFC6F2" strokeWidth={3} />
      <LitIcon l={b[0]} x={-w / 2 + DW / 2 + 12 + (w - DW / 2 - 30) * 0.27} s={0.62} />
      <LitIcon l={b[1]} x={-w / 2 + DW / 2 + 12 + (w - DW / 2 - 30) * 0.73} s={0.62} />
      {/* the joining word the child hears, small, between the two (the signs come in L3) */}
      <text x={-w / 2 + DW / 2 + 12 + (w - DW / 2 - 30) * 0.5} y={6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#7D6FC0">{join}</text>
    </g>
  );
}

/* ---------- inputs ---------- */

/** A box for the days that can't happen: grey, with a cross. */
const Cross = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={20} fill="#9A98B0" />
    <path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const STEP = 170;
/** Cards on a tray; drag the ones that can't happen into the grey box below. `value[p]` is the card in place p. */
export function CardsBoard({ cards, places, value, onChange, disabled, verdict }: {
  cards: ReactNode[]; places: number; value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  const n = cards.length, W = Math.max(n, places) * STEP + 60, TRAY = 92, BOX = 300;
  const hx = (k: number, m: number) => W / 2 + (k - (m - 1) / 2) * STEP;
  const homes = cards.map((_, k) => ({ x: hx(k, n), y: TRAY }));
  const spots = Array.from({ length: places }, (_, k) => ({ x: hx(k, places), y: BOX }));
  return (
    <div className={`lg${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard width={W} height={410} places={spots} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => cards[i]} reach={100} title="Days, and a box for the days that can't happen">
        <rect className="lg-tray" x={hx(0, n) - 84} y={TRAY - 84} width={STEP * (n - 1) + 168} height={168} rx={30} />
        <rect className="lc-bin" x={hx(0, places) - 88} y={BOX - 88} width={STEP * (places - 1) + 176} height={176} rx={32} />
        {spots.map((p, k) => <rect key={k} className="lc-slot" x={p.x - 72} y={p.y - 72} width={144} height={144} rx={22} />)}
        <Cross x={hx(0, places) - 88} y={BOX - 88} />
      </PlacesBoard>
    </div>
  );
}

/** Dominoes on a tray; drag them into a row, so each one's right picture meets the next one's left picture. */
export function ChainInput({ dominoes, places, value, onChange, disabled, verdict }: {
  dominoes: { a: Lit; b: Lit }[]; places: number; value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  const n = dominoes.length, SP = DW + 34, W = Math.max(n, places) * SP + 40, TRAY = 70, ROW = 230;
  const hx = (k: number, m: number) => W / 2 + (k - (m - 1) / 2) * SP;
  const homes = dominoes.map((_, k) => ({ x: hx(k, n), y: TRAY }));
  const spots = Array.from({ length: places }, (_, k) => ({ x: hx(k, places), y: ROW }));
  return (
    <div className={`lg${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard width={W} height={300} places={spots} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => <Domino a={dominoes[i].a} b={dominoes[i].b} />} reach={110} title="Dominoes, and a row to put them in">
        <rect className="lg-tray" x={hx(0, n) - SP / 2} y={TRAY - 62} width={SP * n} height={124} rx={30} />
        {spots.map((p, k) => <rect key={k} className="lc-row" x={p.x - DW / 2 - 6} y={p.y - DH / 2 - 8} width={DW + 26} height={DH + 16} rx={18} />)}
      </PlacesBoard>
    </div>
  );
}

/** Yes, No and Can't tell, as answer buttons. */
export const YES_NO = [
  <span className="lc-ans"><svg viewBox="-20 -20 40 40" width="34" height="34" aria-hidden="true"><circle r={18} fill="#2FC266" /><path d="M-8 0 L-2 7 L9 -7" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>Yes</span>,
  <span className="lc-ans"><svg viewBox="-20 -20 40 40" width="34" height="34" aria-hidden="true"><circle r={18} fill="#9A98B0" /><path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" /></svg>No</span>,
  <span className="lc-ans"><svg viewBox="-20 -20 40 40" width="34" height="34" aria-hidden="true"><circle r={18} fill="#FFC531" /><text y={8} textAnchor="middle" fontSize={24} fontWeight={700} fill={INK}>?</text></svg>Can’t tell</span>,
];

/* ---------- small pictures for the dock ---------- */

export const DayIcon = ({ w = 0 }: { w?: number }) => (
  <svg width="44" height="44" viewBox="-76 -76 152 152" aria-hidden="true"><DayCard w={WORLDS[w]} p q /></svg>
);
export const DominoIcon = () => (
  <svg width="46" height="30" viewBox="-96 -48 196 96" aria-hidden="true"><Domino a={{ fact: FACTS.rain, v: true }} b={{ fact: FACTS.umbrella, v: true }} /></svg>
);
