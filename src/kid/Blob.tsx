import type { CSSProperties, ReactNode } from 'react';

/**
 * Organic shapes. Every blob is a smooth closed curve through a few points around a circle, each pushed in or
 * out a little. A seed makes the same blob every time, so shapes don't jump around between renders.
 */
function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

/** An SVG path for a blob that fits a 100 × 100 box. */
export function blobPath(seed: number, points = 7, wobble = 0.16) {
  const r = random(seed);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2 + (r() - 0.5) * 0.35;
    const rad = 46 * (1 - wobble + r() * wobble);
    return [50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad];
  });
  const at = (i: number) => pts[(i + points) % points];
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < points; i++) {
    // Catmull-Rom through the points, written as cubic Béziers.
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/** A blob filling its box, with optional content on top. */
export function Blob({ seed, fill, className, style, children }: { seed: number; fill: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <span className={`blob ${className ?? ''}`} style={style}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={blobPath(seed)} fill={fill} />
      </svg>
      {children !== undefined && <span className="blob-in">{children}</span>}
    </span>
  );
}

const PASTELS = ['#FFE1E6', '#FFEFD2', '#FFF7C2', '#DDF7E6', '#D9F3FF', '#E8E3FF', '#FFE0F3'];

/** Soft pastel blobs drifting behind a screen. Purely decorative. */
export function Backdrop({ seed = 1 }: { seed?: number }) {
  const spots = [
    { left: '-6%', top: '-10%', size: '34vmin' },
    { right: '-8%', top: '18%', size: '28vmin' },
    { left: '8%', bottom: '-14%', size: '30vmin' },
    { right: '12%', bottom: '-10%', size: '22vmin' },
  ];
  return (
    <div className="backdrop" aria-hidden="true">
      {spots.map(({ size, ...pos }, i) => (
        <Blob key={i} seed={seed * 10 + i} fill={PASTELS[(seed + i * 2) % PASTELS.length]} className="drift" style={{ ...pos, width: size, height: size, animationDelay: `${-i * 3}s` }} />
      ))}
    </div>
  );
}
