import type { ReactNode } from 'react';
import { PlacesBoard, type Placed, type Point } from '../../kid/Places';

/*
 * Pictures and inputs for "Logic: and, or" (docs/logic-stories.md, L1). Everything is drawn here: picture cards of a
 * child or a thing with or without two things (a hat and a scarf, an apple and a pear …), a row of children for
 * *Who is it?*, boxes for *Hide and seek*, and the two drag inputs:
 *
 *   FitsInput  four picture cards; the child drags every card that fits into the frame below them
 *   SpotInput  one piece (a star, a teddy) dragged onto one of several places (a child, a box)
 *
 * Both are built on PlacesBoard (src/kid/Places.tsx), so pieces move by dragging and glide where they land.
 *
 * "Same look, same thing": colours that a clue names (red, blue, green jumpers and boxes) always come with a mark as
 * well (a circle, a triangle, a square), as the cups of Part-whole do, so they never differ by colour alone.
 */

export const INK = '#2B2A4C';
const SKIN = '#F5C7A4', SKIN_EDGE = '#D9A07C';
export type Colour = 'red' | 'blue' | 'green';
export const COLOURS: Colour[] = ['red', 'blue', 'green'];
const PAINT: Record<Colour, { fill: string; edge: string }> = {
  red: { fill: '#E5484D', edge: '#B8333A' },
  blue: { fill: '#3C8DDB', edge: '#2A6CB0' },
  green: { fill: '#2FAA5F', edge: '#1F8247' },
};

/** The mark that goes with each colour: a circle for red, a triangle for blue, a square for green. */
export function Mark({ colour, x, y, s = 1 }: { colour: Colour; x: number; y: number; s?: number }) {
  const t = `translate(${x} ${y}) scale(${s})`;
  if (colour === 'red') return <circle transform={t} r={7} fill="#fff" />;
  if (colour === 'blue') return <path transform={t} d="M0 -8 L8 6 L-8 6 Z" fill="#fff" />;
  return <rect transform={t} x={-6.5} y={-6.5} width={13} height={13} rx={1.5} fill="#fff" />;
}

/* ---------- things ---------- */

const Apple = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={11} fill="#F2544B" stroke="#C93A33" strokeWidth={2.5} />
    <path d="M0 -10 q2 -6 7 -7" stroke="#3A9A4C" strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);
const Pear = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 -14 C5 -14 6 -6 6 -3 C12 0 13 8 11 12 C8 17 -8 17 -11 12 C-13 8 -12 0 -6 -3 C-6 -6 -5 -14 0 -14 Z" fill="#B9D44A" stroke="#8EA62E" strokeWidth={2.5} />
    <path d="M0 -14 v-5" stroke="#7A5A3A" strokeWidth={3} strokeLinecap="round" />
  </g>
);
const Balloon = ({ hand }: { hand: Point }) => (
  <g>
    <path d={`M${hand.x} ${hand.y} C${hand.x - 4} ${hand.y - 20} ${hand.x - 18} ${hand.y - 30} -46 -30`} stroke="#8A88A8" strokeWidth={2} fill="none" />
    <ellipse cx={-48} cy={-46} rx={14} ry={17} fill="#FF6FA8" stroke="#D94C86" strokeWidth={2.5} />
    <path d="M-48 -29 l-4 5 h8 Z" fill="#D94C86" />
  </g>
);
const Teddy = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={-7} cy={-15} r={4} fill="#9C6A43" />
    <circle cx={7} cy={-15} r={4} fill="#9C6A43" />
    <circle cx={0} cy={-9} r={8} fill="#B8834F" stroke="#8E5F36" strokeWidth={2} />
    <ellipse cx={0} cy={6} rx={10} ry={11} fill="#B8834F" stroke="#8E5F36" strokeWidth={2} />
    <ellipse cx={0} cy={-7} rx={3.5} ry={2.5} fill="#F1D8BF" />
  </g>
);
const Hat = () => (
  <g>
    <path d="M-23 -36 C-23 -62 23 -62 23 -36 Z" fill="#7C5CD6" stroke="#5B3FB0" strokeWidth={2.5} />
    <rect x={-24} y={-41} width={48} height={9} rx={4.5} fill="#5B3FB0" />
    <circle cx={0} cy={-61} r={7} fill="#FFC531" stroke="#E0A50E" strokeWidth={2} />
  </g>
);
const Scarf = () => (
  <g>
    <rect x={-21} y={-9} width={11} height={26} rx={5} fill="#FF8A3D" stroke="#D96A20" strokeWidth={2} transform="rotate(10 -15 -9)" />
    <rect x={-22} y={-16} width={44} height={11} rx={5.5} fill="#FF8A3D" stroke="#D96A20" strokeWidth={2} />
    <path d="M-10 -16 v11 M2 -16 v11 M14 -16 v11" stroke="#FFD0B0" strokeWidth={3} />
  </g>
);

type Hair = 'long' | 'short' | 'bunches';
const HAIR = '#7A4A2A';

/** A child (no face: only Chomp, the sign characters and the session aliens have faces), with what it has. */
export function Kid({ jumper, mark, hair = 'short', hat, scarf, left, right }: {
  jumper: string; mark?: Colour; hair?: Hair; hat?: boolean; scarf?: boolean; left?: ReactNode; right?: ReactNode;
}) {
  const edge = 'rgba(43,42,76,.25)';
  return (
    <g>
      {/* legs */}
      <rect x={-15} y={30} width={11} height={24} rx={5} fill="#4A4870" />
      <rect x={4} y={30} width={11} height={24} rx={5} fill="#4A4870" />
      {hair === 'long' && <path d="M-22 -34 C-26 -10 -24 2 -16 6 L16 6 C24 2 26 -10 22 -34 Z" fill={HAIR} />}
      {/* arms and body: the jumper */}
      <rect x={-38} y={-10} width={14} height={38} rx={7} fill={jumper} stroke={edge} strokeWidth={2} />
      <rect x={24} y={-10} width={14} height={38} rx={7} fill={jumper} stroke={edge} strokeWidth={2} />
      <rect x={-27} y={-14} width={54} height={50} rx={15} fill={jumper} stroke={edge} strokeWidth={2} />
      {mark && <Mark colour={mark} x={4} y={16} s={1.2} />}
      <circle cx={-31} cy={30} r={7} fill={SKIN} stroke={SKIN_EDGE} strokeWidth={2} />
      <circle cx={31} cy={30} r={7} fill={SKIN} stroke={SKIN_EDGE} strokeWidth={2} />
      {/* head and hair */}
      <circle cx={0} cy={-32} r={20} fill={SKIN} stroke={SKIN_EDGE} strokeWidth={2} />
      <path d="M-21 -32 C-21 -58 21 -58 21 -32 C13 -43 -13 -43 -21 -32 Z" fill={HAIR} />
      {hair === 'bunches' && <><circle cx={-24} cy={-40} r={8} fill={HAIR} /><circle cx={24} cy={-40} r={8} fill={HAIR} /></>}
      {scarf && <Scarf />}
      {hat && <Hat />}
      {left}
      {right}
    </g>
  );
}

function Cake({ candles, berries }: { candles: boolean; berries: boolean }) {
  return (
    <g>
      <ellipse cx={0} cy={44} rx={56} ry={10} fill="#E8E6F2" stroke="#C9C5DD" strokeWidth={3} />
      <path d="M-42 -2 H42 V36 C42 44 -42 44 -42 36 Z" fill="#F4B26B" stroke="#C98A43" strokeWidth={3} />
      <path d="M-44 -6 C-44 -18 44 -18 44 -6 V4 C34 12 26 0 16 8 C6 14 -4 2 -14 8 C-24 14 -32 2 -44 6 Z" fill="#FFF2F6" stroke="#E6B9C8" strokeWidth={3} />
      {candles && [-22, 0, 22].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={-42} width={8} height={28} rx={3} fill={x === 0 ? '#4D9CF0' : '#FF7AA8'} />
          <path d={`M${x} -56 C${x + 6} -50 ${x + 5} -44 ${x} -43 C${x - 5} -44 ${x - 6} -50 ${x} -56 Z`} fill="#FFC531" stroke="#F08C1F" strokeWidth={1.5} />
        </g>
      ))}
      {berries && [-30, -10, 12, 32].map((x, k) => (
        <g key={x} transform={`translate(${x} ${k % 2 ? 24 : 18})`}>
          <path d="M0 -7 C7 -7 9 0 0 9 C-9 0 -7 -7 0 -7 Z" fill="#E5363E" stroke="#B5222A" strokeWidth={1.5} />
          <path d="M-4 -7 L0 -4 L4 -7" stroke="#3A9A4C" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

function Bag({ book, pencil }: { book: boolean; pencil: boolean }) {
  return (
    <g>
      {book && <g transform="rotate(-8)"><rect x={-34} y={-46} width={34} height={44} rx={3} fill="#3C8DDB" stroke="#2A6CB0" strokeWidth={3} /><rect x={-30} y={-46} width={5} height={44} fill="#2A6CB0" /></g>}
      {pencil && (
        <g transform="translate(22 -14) rotate(14)">
          <rect x={-5} y={-40} width={10} height={44} fill="#FFC531" stroke="#D69E0B" strokeWidth={2} />
          <path d="M-5 -40 L0 -54 L5 -40 Z" fill="#F1D3A2" stroke="#D69E0B" strokeWidth={2} />
          <path d="M-1.6 -49.5 L0 -54 L1.6 -49.5 Z" fill={INK} />
        </g>
      )}
      <path d="M-50 -10 H50 V40 C50 50 -50 50 -50 40 Z" fill="#E86C4F" stroke="#B94B32" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-50 -10 C-50 -24 50 -24 50 -10" fill="none" stroke="#B94B32" strokeWidth={3} />
      <rect x={-12} y={6} width={24} height={14} rx={4} fill="#FFC531" stroke="#D69E0B" strokeWidth={2} />
    </g>
  );
}

/* ---------- the worlds of "every picture that fits" ---------- */

/**
 * A world: someone or something that has two things or not. Its words make the task's sentences; `draw` is its picture
 * with or without each thing.
 */
export interface World {
  id: string;
  /** "Mia", "The cake"; `mid` is the same in the middle of a sentence. */
  who: string;
  mid: string;
  /** "Mia does not have", in the middle of a sentence. */
  doesNotHave: string;
  a: string;
  b: string;
  noA: string;
  noB: string;
  draw: (a: boolean, b: boolean) => ReactNode;
}

export const WORLDS: World[] = [
  {
    id: 'mia', who: 'Mia', mid: 'Mia', doesNotHave: 'Mia does not have', a: 'a hat', b: 'a scarf', noA: 'no hat', noB: 'no scarf',
    draw: (a, b) => <Kid jumper="#5BB8C9" hair="long" hat={a} scarf={b} />,
  },
  {
    id: 'ben', who: 'Ben', mid: 'Ben', doesNotHave: 'Ben does not have', a: 'an apple', b: 'a pear', noA: 'no apple', noB: 'no pear',
    draw: (a, b) => <Kid jumper="#F7A64A" left={a ? <Apple x={-33} y={24} /> : null} right={b ? <Pear x={34} y={22} /> : null} />,
  },
  {
    id: 'lena', who: 'Lena', mid: 'Lena', doesNotHave: 'Lena does not have', a: 'a balloon', b: 'a teddy', noA: 'no balloon', noB: 'no teddy',
    draw: (a, b) => <Kid jumper="#A88BEA" hair="bunches" left={a ? <Balloon hand={{ x: -31, y: 30 }} /> : null} right={b ? <Teddy x={40} y={22} /> : null} />,
  },
  {
    id: 'cake', who: 'The cake', mid: 'the cake', doesNotHave: 'the cake does not have', a: 'candles', b: 'strawberries', noA: 'no candles', noB: 'no strawberries',
    draw: (a, b) => <Cake candles={a} berries={b} />,
  },
  {
    id: 'bag', who: 'Emil’s bag', mid: 'Emil’s bag', doesNotHave: 'Emil’s bag does not have', a: 'a book', b: 'a pencil', noA: 'no book', noB: 'no pencil',
    draw: (a, b) => <Bag book={a} pencil={b} />,
  },
];

/** A picture card, drawn around (0, 0). */
export const Card = ({ children }: { children: ReactNode }) => (
  <g>
    <rect x={-72} y={-72} width={144} height={144} rx={22} fill="#fff" stroke="#D9D6EA" strokeWidth={4} />
    <g transform="scale(0.92)">{children}</g>
  </g>
);

/* ---------- every picture that fits ---------- */

const FW = 720, STEP = 170, TRAY_Y = 92, FRAME_Y = 300, FH = 410;
const homeX = (k: number) => FW / 2 + (k - 1.5) * STEP;

/** A tick in a green circle: the frame is for the pictures that fit. */
const Tick = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={20} fill="#2FC266" />
    <path d="M-9 0 L-3 7 L10 -7" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Four picture cards on a tray; drag every one that fits into the frame below. `value[p]` is the card in place p. */
export function FitsInput({ cards, value, onChange, disabled, verdict }: {
  cards: ReactNode[]; value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  const homes = cards.map((_, k) => ({ x: homeX(k), y: TRAY_Y }));
  const places = cards.map((_, k) => ({ x: homeX(k), y: FRAME_Y }));
  return (
    <div className={`lg${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard
        width={FW} height={FH} places={places} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => <Card>{cards[i]}</Card>} reach={100} title="Picture cards, and a frame for the ones that fit"
      >
        <rect className="lg-tray" x={homeX(0) - 84} y={TRAY_Y - 84} width={STEP * 3 + 168} height={168} rx={30} />
        <rect className="lg-frame" x={homeX(0) - 88} y={FRAME_Y - 88} width={STEP * 3 + 176} height={176} rx={32} />
        {places.map((p, k) => <rect key={k} className="lg-slot" x={p.x - 72} y={p.y - 72} width={144} height={144} rx={22} />)}
        <Tick x={homeX(0) - 88} y={FRAME_Y - 88} />
      </PlacesBoard>
    </div>
  );
}

/* ---------- one piece onto one of several places ---------- */

/** A star, dragged onto the child the clues describe. */
export const StarPiece = () => (
  <path d="M0 -26 L7.6 -9 L26 -8 L12 4.5 L16 23 L0 13 L-16 23 L-12 4.5 L-26 -8 L-7.6 -9 Z" fill="#FFC531" stroke="#E0A50E" strokeWidth={3} strokeLinejoin="round" />
);
export const TeddyPiece = () => <g transform="scale(2)"><Teddy x={0} y={0} /></g>;

export function SpotInput({ width, height, home, places, piece, children, value, onChange, disabled, verdict, title }: {
  width: number; height: number; home: Point; places: Point[]; piece: ReactNode; children: ReactNode;
  value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null; title: string;
}) {
  return (
    <div className={`lg${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard width={width} height={height} places={places} homes={[home]} value={value} onChange={onChange} disabled={disabled}
        piece={() => piece} reach={70} title={title}>
        <circle className="lg-tray" cx={home.x} cy={home.y} r={44} />
        {children}
      </PlacesBoard>
    </div>
  );
}

/* ---------- who is it? ---------- */

export interface Child { hat: boolean; scarf: boolean; colour: Colour }
export const childLetters = (c: Child) => `${c.hat ? 'h' : 'n'}${c.scarf ? 's' : 'n'}${c.colour[0]}`;
const HAIRS: Hair[] = ['short', 'long', 'bunches', 'short', 'long', 'bunches'];

export const WHO_W = 760, WHO_H = 330;
const whoX = (k: number, n: number) => WHO_W / 2 + (k - (n - 1) / 2) * 122;
export const whoPlaces = (n: number) => Array.from({ length: n }, (_, k) => ({ x: whoX(k, n), y: 160 }));
export const WHO_HOME = { x: WHO_W / 2, y: 52 };

export function Children({ kids }: { kids: Child[] }) {
  return (
    <g>
      {kids.map((c, k) => (
        <g key={k} transform={`translate(${whoX(k, kids.length)} 252)`}>
          <Kid jumper={PAINT[c.colour].fill} mark={c.colour} hair={HAIRS[k]} hat={c.hat} scarf={c.scarf} />
        </g>
      ))}
    </g>
  );
}

/* ---------- hide and seek ---------- */

export interface Box { colour: Colour; big: boolean; lid: boolean }
export const boxLetters = (b: Box) => `${b.colour[0]}${b.big ? 'b' : 's'}${b.lid ? 'l' : 'o'}`;

export const HIDE_H = 330, HIDE_GROUND = 300;
const BOX_STEP = 128;
export const hideWidth = (n: number) => n * BOX_STEP + 40;
const boxX = (k: number, n: number) => hideWidth(n) / 2 + (k - (n - 1) / 2) * BOX_STEP;
const boxSize = (b: Box) => (b.big ? { w: 104, h: 84 } : { w: 70, h: 54 });
export const hidePlaces = (boxes: Box[]) => boxes.map((b, k) => ({ x: boxX(k, boxes.length), y: HIDE_GROUND - boxSize(b).h / 2 - 4 }));
export const hideHome = (n: number) => ({ x: hideWidth(n) / 2, y: 58 });

export function Boxes({ boxes }: { boxes: Box[] }) {
  return (
    <g>
      {boxes.map((b, k) => {
        const { w, h } = boxSize(b), p = PAINT[b.colour], x = boxX(k, boxes.length);
        return (
          <g key={k} transform={`translate(${x} ${HIDE_GROUND})`}>
            {/* a box with a lid has the lid on top */}
            <rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={p.fill} stroke={p.edge} strokeWidth={3} />
            {/* an open box: its dark inside shows at the top */}
            {!b.lid && <path d={`M${-w / 2 + 5} ${-h + 4} H${w / 2 - 5} L${w / 2 - 14} ${-h + 16} H${-w / 2 + 14} Z`} fill="#3A3858" />}
            {b.lid && <rect x={-w / 2 - 6} y={-h - 14} width={w + 12} height={16} rx={5} fill={p.edge} stroke={p.edge} strokeWidth={2} />}
            <Mark colour={b.colour} x={0} y={-h / 2} s={b.big ? 1.6 : 1.2} />
          </g>
        );
      })}
    </g>
  );
}

/* ---------- small pictures for the dock ---------- */

export const FitsIcon = ({ world = 0 }: { world?: number }) => (
  <svg width="44" height="44" viewBox="-74 -74 148 148" aria-hidden="true"><Card>{WORLDS[world].draw(true, true)}</Card></svg>
);
export const WhoIcon = () => (
  <svg width="44" height="44" viewBox="-60 -90 120 150" aria-hidden="true">
    <Kid jumper={PAINT.red.fill} mark="red" hat />
    <g transform="translate(0 -74) scale(0.7)"><StarPiece /></g>
  </svg>
);
export const HideIcon = () => (
  <svg width="44" height="44" viewBox="-60 -70 120 120" aria-hidden="true">
    <rect x={-50} y={-30} width={100} height={78} rx={6} fill={PAINT.blue.fill} stroke={PAINT.blue.edge} strokeWidth={4} />
    <g transform="translate(6 -38) scale(1.6)"><Teddy x={0} y={0} /></g>
  </svg>
);

/* ---------- the things on their own, as icons for formulas (L3) ---------- */

/**
 * Each world's two things on their own, drawn as on the picture cards and centred on (0, 0), about 70 units across,
 * so a formula card ("Mia: hat ∧ scarf") shows exactly what the pictures show ("Same look, same thing").
 */
export const ITEM_ICONS: Record<string, [ReactNode, ReactNode]> = {
  mia: [<g transform="translate(0 52) scale(1.25)"><Hat /></g>, <g transform="translate(0 14) scale(1.35)"><Scarf /></g>],
  ben: [<g transform="scale(2)"><Apple x={0} y={0} /></g>, <g transform="scale(1.9)"><Pear x={0} y={2} /></g>],
  lena: [
    <g transform="translate(0 0) scale(1.6)"><ellipse cx={0} cy={-6} rx={14} ry={17} fill="#FF6FA8" stroke="#D94C86" strokeWidth={2.5} /><path d="M0 11 l-4 5 h8 Z" fill="#D94C86" /><path d="M0 16 C-4 24 4 28 0 34" stroke="#8A88A8" strokeWidth={2} fill="none" /></g>,
    <g transform="translate(0 4) scale(2)"><Teddy x={0} y={0} /></g>,
  ],
  cake: [
    <g transform="translate(0 30)">{[-18, 0, 18].map((x) => (
      <g key={x}>
        <rect x={x - 5} y={-40} width={10} height={36} rx={3} fill={x === 0 ? '#4D9CF0' : '#FF7AA8'} />
        <path d={`M${x} -58 C${x + 7} -51 ${x + 6} -44 ${x} -43 C${x - 6} -44 ${x - 7} -51 ${x} -58 Z`} fill="#FFC531" stroke="#F08C1F" strokeWidth={1.5} />
      </g>
    ))}</g>,
    <g transform="scale(2.6)"><path d="M0 -7 C7 -7 9 0 0 9 C-9 0 -7 -7 0 -7 Z" fill="#E5363E" stroke="#B5222A" strokeWidth={1.2} /><path d="M-4 -7 L0 -4 L4 -7" stroke="#3A9A4C" strokeWidth={2} fill="none" strokeLinecap="round" /></g>,
  ],
  bag: [
    <g><rect x={-20} y={-26} width={40} height={52} rx={4} fill="#3C8DDB" stroke="#2A6CB0" strokeWidth={3} /><rect x={-15} y={-26} width={6} height={52} fill="#2A6CB0" /></g>,
    <g transform="rotate(30) translate(0 20)"><rect x={-6} y={-40} width={12} height={46} fill="#FFC531" stroke="#D69E0B" strokeWidth={2} /><path d="M-6 -40 L0 -56 L6 -40 Z" fill="#F1D3A2" stroke="#D69E0B" strokeWidth={2} /><path d="M-2 -51 L0 -56 L2 -51 Z" fill={INK} /></g>,
  ],
};
