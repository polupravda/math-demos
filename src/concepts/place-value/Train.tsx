import NumberCharacterView from '../../characters/NumberCharacterView';
import { TEN_WHITE, UNIT, darken } from '../../characters/palette';
import type { Block, NumberCharacter } from '../../characters/types';

/**
 * A number as plain tens and ones: every ten white with Ten's red outline and every one red, the app's picture words for
 * "a ten" and "a one". Not the number characters' colours, where a ten wears its number's colour (Twenty's orange,
 * Thirty's yellow): along a train every wagon's tens would change colour, and the colours would look like part of the
 * rule (see "Same look, same thing" in docs/design-decisions.md).
 */
function tensOnes(tens: number, ones: number): NumberCharacter {
  const blocks: Block[] = [];
  for (let t = 0; t < tens; t++) for (let y = 0; y < 10; y++) blocks.push({ x: t, y, ...TEN_WHITE, group: t });
  for (let k = 0; k < ones; k++) blocks.push({ x: tens, y: k, fill: UNIT[1], border: darken(UNIT[1]) });
  const width = Math.max(1, ...blocks.map((b) => b.x + 1));
  const height = Math.max(1, ...blocks.map((b) => b.y + 1));
  return { n: tens * 10 + ones, name: '', source: 'derived', width, height, blocks, note: '' };
}

/*
 * Pattern trains, a logic puzzle (see "Logic puzzles" in docs/design-decisions.md). Each wagon carries a number as
 * tens and ones, with the number under it. The numbers follow a rule nobody says out loud; one wagon is empty, and
 * the child works out the rule from the pictures and types the empty wagon's number.
 *
 * Finding a hidden rule is the new thing, so the maths is what the child already does well in Place value: one more
 * ten or one more one shows as one more column or one more block, so the rule can be seen before it's worked out.
 * Tens and ones are drawn plain (all tens alike, all ones alike), so only their numbers change along the train.
 */

const U = 15; // a block
const PAD = 16;
const WAGON_H = 10 * U + 2 * PAD;
const LABEL = 58;

const wagonW = (n: number) => {
  const c = tensOnes(Math.floor(n / 10), n % 10);
  return Math.max(4, c.width) * U + 2 * PAD;
};

function Engine({ x, ground }: { x: number; ground: number }) {
  return (
    <g transform={`translate(${x}, ${ground})`} className="tr-engine">
      <rect x={0} y={-150} width={110} height={120} rx={14} className="tr-body" />
      <rect x={58} y={-196} width={52} height={60} rx={10} className="tr-body" />
      <rect x={68} y={-186} width={32} height={26} rx={6} className="tr-window" />
      <rect x={14} y={-186} width={22} height={40} rx={5} className="tr-body" />
      <circle cx={30} cy={-22} r={20} className="tr-wheel" />
      <circle cx={84} cy={-22} r={20} className="tr-wheel" />
    </g>
  );
}

/** A train of wagons; `null` is the empty wagon with a question mark. */
export function Train({ cars }: { cars: (number | null)[] }) {
  const known = cars.find((c) => c !== null) ?? 10;
  const widths = cars.map((c) => wagonW(c ?? known));
  const gap = 26;
  const engineW = 120;
  const W = engineW + widths.reduce((a, b) => a + b + gap, 0);
  const ground = WAGON_H + 50;
  const H = ground + LABEL;
  // The wagons read left to right, and the engine pulls them from the right.
  const xs: number[] = [];
  let x = 0;
  for (const w of widths) { xs.push(x); x += w + gap; }
  return (
    <svg className="tr" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`A train of numbers: ${cars.map((c) => (c === null ? 'empty' : c)).join(', ')}`}>
      <path d={`M0 ${ground - 2} H${W}`} className="tr-rail" />
      {cars.map((c, k) => {
        const w = widths[k], x0 = xs[k];
        return (
          <g key={k}>
            {k > 0 && <path d={`M${x0 - gap} ${ground - 46} H${x0}`} className="tr-link" />}
            <rect x={x0} y={ground - 40 - WAGON_H} width={w} height={WAGON_H} rx={14} className={`tr-wagon${c === null ? ' ask' : ''}`} />
            <circle cx={x0 + 28} cy={ground - 20} r={17} className="tr-wheel" />
            <circle cx={x0 + w - 28} cy={ground - 20} r={17} className="tr-wheel" />
            {c !== null && (
              <g transform={`translate(${x0 + PAD}, ${ground - 40 - PAD - tensOnes(Math.floor(c / 10), c % 10).height * U})`}>
                <NumberCharacterView character={tensOnes(Math.floor(c / 10), c % 10)} unit={U} />
              </g>
            )}
            <text x={x0 + w / 2} y={c === null ? ground - 40 - WAGON_H / 2 + 26 : ground + LABEL - 10} textAnchor="middle" className={`tr-num${c === null ? ' ask' : ''}`}>
              {c === null ? '?' : c}
            </text>
          </g>
        );
      })}
      <Engine x={x - gap + 8} ground={ground} />
    </svg>
  );
}

/** A small train, for the dock. */
export const TrainIcon = ({ size = 44 }: { size?: number }) => (
  <svg className="icon" width={size} height={size * 0.6} viewBox="0 0 66 40" aria-hidden="true">
    <rect x="2" y="10" width="16" height="20" rx="4" fill="#fff" stroke="#8F8AB5" strokeWidth="2.5" />
    <rect x="22" y="10" width="16" height="20" rx="4" fill="#fff" stroke="#8F8AB5" strokeWidth="2.5" />
    <rect x="42" y="10" width="16" height="20" rx="4" fill="#FFF6DA" stroke="#FFC531" strokeWidth="2.5" strokeDasharray="4 3" />
    <rect x="6" y="14" width="4" height="12" rx="1" fill="#F68D39" />
    <rect x="26" y="14" width="4" height="12" rx="1" fill="#F68D39" /><rect x="31" y="14" width="4" height="12" rx="1" fill="#F68D39" />
    <text x="50" y="25" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B58900">?</text>
    {[8, 14, 28, 34, 48, 54].map((cx) => <circle key={cx} cx={cx} cy="33" r="3" fill="#8F8AB5" />)}
  </svg>
);
