import { blobPath } from '../kid/Blob';

/*
 * The session aliens (see "Sessions" in docs/design-decisions.md): every session (learning day) has its own friendly
 * alien, drawn from a seed, so each one is different but always looks the same: a body (a blob, a tall pill, a ghost
 * with a wavy hem, a lying slug or a pear), one to three big eyes (some on stalks), a mouth (a smile, a toothy grin,
 * a big open mouth, a little "o"), something on top (horns, an antenna, a curl, a tuft), thin dark arms and legs or
 * little tentacles, spots or stripes, and a few sparkles around. Flat colours, in the spirit of children's picture
 * books; our own drawing, not copied from any set.
 *
 * Drawn in a 200 × 200 box.
 */

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

const BODIES = ['#FF6B5B', '#7B4FD8', '#FFB43B', '#F59BC8', '#4CB86A', '#2FB7C6', '#FF8A3D', '#9AD14B', '#E95A9B', '#5B8DEF'];
const ACCENTS = ['#FFD84D', '#FFFFFF', '#FFB43B', '#FFE3F0', '#B8F07A', '#FF9E80'];
const INK = '#2B2A4C';

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
};

export function Alien({ seed, size = 150, title }: { seed: number; size?: number; title?: string }) {
  const r = rng(seed * 7919 + 13);
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const body = BODIES[seed % BODIES.length];
  const accent = pick(ACCENTS.filter((a) => a !== body));
  const kind = pick(['blob', 'pill', 'ghost', 'slug', 'pear'] as const);
  const eyes = kind === 'slug' ? pick([1, 2] as const) : pick([1, 2, 2, 3] as const);
  const stalks = kind !== 'ghost' && eyes <= 2 && r() < 0.35;
  const mouth = pick(['smile', 'grin', 'open', 'o', 'fangs'] as const);
  const top = stalks ? 'none' : pick(['horns', 'antenna', 'curl', 'tuft', 'none'] as const);
  const legs = kind === 'ghost' ? 'none' : kind === 'slug' ? pick(['none', 'stubs'] as const) : pick(['legs', 'tentacles', 'legs'] as const);
  const arms = kind !== 'slug' && r() < 0.75;
  const deco = pick(['spots', 'stripes', 'none', 'spots'] as const);
  const sleepy = !stalks && r() < 0.15;

  // the body's box: x, y, width, height (the face sits in its upper part)
  const B = kind === 'pill' ? { x: 70, y: 48, w: 60, h: 110 } : kind === 'slug' ? { x: 34, y: 92, w: 132, h: 62 } : kind === 'pear' ? { x: 52, y: 52, w: 96, h: 104 } : { x: 50, y: 56, w: 100, h: 100 };
  const cx = B.x + B.w / 2;
  let bodyPath: string;
  if (kind === 'blob') {
    bodyPath = blobPath(seed + 3, 7, 0.14).replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, a, b) => `${(B.x + (Number(a) / 100) * B.w).toFixed(1)} ${(B.y + (Number(b) / 100) * B.h).toFixed(1)}`);
  } else if (kind === 'pill') {
    bodyPath = `M${B.x} ${B.y + 30} Q${B.x} ${B.y} ${cx} ${B.y} Q${B.x + B.w} ${B.y} ${B.x + B.w} ${B.y + 30} V${B.y + B.h - 14} Q${B.x + B.w} ${B.y + B.h} ${cx} ${B.y + B.h} Q${B.x} ${B.y + B.h} ${B.x} ${B.y + B.h - 14} Z`;
  } else if (kind === 'ghost') {
    const yb = B.y + B.h, n = 4, wv = B.w / n;
    let hem = '';
    for (let k = 0; k < n; k++) hem += ` Q${B.x + B.w - (k + 0.5) * wv} ${yb + 12} ${B.x + B.w - (k + 1) * wv} ${yb}`;
    bodyPath = `M${B.x} ${yb} V${B.y + 45} Q${B.x} ${B.y} ${cx} ${B.y} Q${B.x + B.w} ${B.y} ${B.x + B.w} ${B.y + 45} V${yb}${hem} Z`;
  } else if (kind === 'slug') {
    bodyPath = `M${B.x + 10} ${B.y + B.h} Q${B.x - 6} ${B.y + 18} ${B.x + 40} ${B.y + 4} Q${cx + 10} ${B.y - 8} ${B.x + B.w - 24} ${B.y + 14} Q${B.x + B.w + 6} ${B.y + 30} ${B.x + B.w} ${B.y + B.h} Z`;
  } else {
    bodyPath = `M${cx} ${B.y} Q${B.x + B.w - 6} ${B.y + 6} ${B.x + B.w} ${B.y + B.h - 20} Q${B.x + B.w} ${B.y + B.h} ${cx} ${B.y + B.h} Q${B.x} ${B.y + B.h} ${B.x} ${B.y + B.h - 20} Q${B.x + 6} ${B.y + 6} ${cx} ${B.y} Z`;
  }

  // eyes along a line in the upper part of the body (or up on stalks)
  const eyeY = kind === 'slug' ? B.y + 22 : B.y + B.h * 0.32;
  const er = eyes === 1 ? 17 : eyes === 2 ? 13 : 11;
  const gap = eyes === 3 ? 25 : 30;
  const eyeXs = Array.from({ length: eyes }, (_, k) => cx + (k - (eyes - 1) / 2) * gap + (kind === 'slug' ? 18 : 0));
  const eyeAt = (x: number, k: number) => ({ x, y: stalks ? B.y - 26 : eyes === 3 && k === 1 ? eyeY - 12 : eyeY });
  const look = (r() - 0.5) * 6;
  const mouthY = kind === 'slug' ? B.y + 42 : B.y + B.h * 0.58;
  const mx = kind === 'slug' ? cx + 18 : cx;

  const sparkles = [[22, 30], [176, 46], [30, 150], [172, 160], [100, 18]].filter(() => r() < 0.75);

  return (
    <svg className="alien" width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={title ?? 'A friendly alien'}>
      {sparkles.map(([x, y], k) => (
        <path key={k} d={`M${x} ${y - 7} Q${x} ${y} ${x + 7} ${y} Q${x} ${y} ${x} ${y + 7} Q${x} ${y} ${x - 7} ${y} Q${x} ${y} ${x} ${y - 7} Z`} fill={k % 2 ? '#F59BC8' : '#FFC531'} />
      ))}
      {/* legs: thin dark legs with round feet, or little tentacles, or stubs */}
      {legs === 'legs' && [-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${cx + s * 16} ${B.y + B.h - 6} q${s * 4} 22 ${s * 2} 34`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <ellipse cx={cx + s * 20} cy={B.y + B.h + 30} rx={9} ry={5} fill={INK} />
        </g>
      ))}
      {legs === 'tentacles' && [-2, -1, 0, 1, 2].map((s) => (
        <path key={s} d={`M${cx + s * 16} ${B.y + B.h - 8} q${s * 3} 18 ${s * 6} 28`} stroke={accent === '#FFFFFF' ? '#FFB43B' : accent} strokeWidth={9} fill="none" strokeLinecap="round" />
      ))}
      {legs === 'stubs' && [-1, 1].map((s) => <path key={s} d={`M${cx + s * 30} ${B.y + B.h - 4} v12`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
      {/* arms */}
      {arms && [-1, 1].map((s) => (
        <path key={s} d={`M${cx + s * (B.w / 2 - 4)} ${B.y + B.h * 0.5} q${s * 20} ${s > 0 ? -18 : 6} ${s * 30} ${s > 0 ? -30 : -8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      {/* something on top */}
      {top === 'horns' && [-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${cx + s * 22} ${B.y + 8} q${s * 8} -22 ${s * 26} -30 q${s * -6} 18 ${s * -12} 34 Z`} fill="#FFC531" stroke="#E8A100" strokeWidth={3} strokeLinejoin="round" />
          <path d={`M${cx + s * 28} ${B.y - 2} l${s * 8} -4 M${cx + s * 32} ${B.y - 12} l${s * 8} -4`} stroke="#E8A100" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {top === 'antenna' && (
        <g>
          <path d={`M${cx} ${B.y + 4} q-14 -28 4 -40`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={cx + 6} cy={B.y - 38} r={7} fill={INK} />
        </g>
      )}
      {top === 'curl' && <path d={`M${cx} ${B.y + 4} q-2 -16 10 -18 q10 0 8 10 q-2 8 -10 4`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {top === 'tuft' && <path d={`M${cx - 12} ${B.y + 6} q4 -18 12 -6 q4 -16 12 2`} stroke={shade(body, 0.75)} strokeWidth={7} fill="none" strokeLinecap="round" />}
      {/* eye stalks */}
      {stalks && eyeXs.map((x, k) => <path key={k} d={`M${x} ${B.y + 8} V${B.y - 14}`} stroke={body} strokeWidth={8} strokeLinecap="round" />)}
      {/* the body */}
      <path d={bodyPath} fill={body} />
      {deco === 'spots' && [[0.25, 0.7, 7], [0.72, 0.62, 5], [0.6, 0.85, 8], [0.18, 0.45, 4], [0.85, 0.4, 5]].map(([fx, fy, rr], k) => (
        <circle key={k} cx={B.x + fx * B.w} cy={B.y + fy * B.h} r={rr} fill={accent} opacity={0.85} />
      ))}
      {deco === 'stripes' && kind !== 'slug' && [0.7, 0.84].map((fy, k) => (
        <rect key={k} x={B.x + 4} y={B.y + fy * B.h} width={B.w - 8} height={8} rx={4} fill={accent} opacity={0.8} />
      ))}
      {/* eyes */}
      {eyeXs.map((x, k) => {
        const e = eyeAt(x, k);
        return sleepy ? (
          <path key={k} d={`M${e.x - er * 0.8} ${e.y} q${er * 0.8} ${er * 0.7} ${er * 1.6} 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : (
          <g key={k}>
            <circle cx={e.x} cy={e.y} r={er} fill="#fff" stroke={stalks ? body : 'none'} strokeWidth={4} />
            <circle cx={e.x + look} cy={e.y + 1} r={er * 0.48} fill={INK} />
            <circle cx={e.x + look + er * 0.18} cy={e.y - er * 0.18} r={er * 0.15} fill="#fff" />
          </g>
        );
      })}
      {/* the mouth */}
      {mouth === 'smile' && <path d={`M${mx - 14} ${mouthY} q14 12 28 0`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      {mouth === 'grin' && (
        <g>
          <path d={`M${mx - 18} ${mouthY - 2} q18 20 36 0 Z`} fill={INK} />
          <path d={`M${mx - 10} ${mouthY + 6} q10 6 20 0`} fill="#FF6F91" />
        </g>
      )}
      {mouth === 'open' && (
        <g>
          <ellipse cx={mx} cy={mouthY + 4} rx={18} ry={12} fill={INK} />
          <path d={`M${mx - 9} ${mouthY - 7} l4 7 l4 -7 M${mx + 1} ${mouthY - 7} l4 7 l4 -7`} fill="#fff" />
        </g>
      )}
      {mouth === 'o' && <ellipse cx={mx} cy={mouthY + 2} rx={6} ry={7} fill={INK} />}
      {mouth === 'fangs' && (
        <g>
          <path d={`M${mx - 16} ${mouthY} q16 10 32 0`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <path d={`M${mx - 9} ${mouthY + 4} l3 7 l3 -6 M${mx + 3} ${mouthY + 4} l3 7 l3 -7`} fill="#fff" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
