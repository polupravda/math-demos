import { GREY, RAINBOW, UNIT } from '../characters/palette';

/**
 * Confetti made of little unit blocks in the number characters' colours.
 * Draws on a temporary full-screen canvas that removes itself when the pieces have fallen.
 * With "reduce motion" switched on in the system, it does nothing.
 */
const COLOURS = [...RAINBOW, UNIT[8], GREY.light, '#FFFFFF'];

interface Options {
  /** Where the burst starts, in viewport pixels. Defaults to the middle of the screen. */
  x?: number;
  y?: number;
  pieces?: number;
  /** How far the pieces fly; 1 is a small burst from a button, 2–3 a big celebration. */
  power?: number;
  /** Fire from both bottom corners instead of one point. */
  cannons?: boolean;
}

export function confetti({ x, y, pieces = 60, power = 1, cannons = false }: Options = {}) {
  if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  const cv = document.createElement('canvas');
  cv.className = 'confetti-layer';
  cv.width = W * dpr;
  cv.height = H * dpr;
  document.body.append(cv);
  const ctx = cv.getContext('2d')!;
  ctx.scale(dpr, dpr);

  const origins = cannons ? [{ x: 0, y: H, dir: -Math.PI / 3.2 }, { x: W, y: H, dir: -Math.PI + Math.PI / 3.2 }] : [{ x: x ?? W / 2, y: y ?? H / 2, dir: -Math.PI / 2 }];
  const spread = cannons ? 0.55 : Math.PI * 0.9;
  const parts = Array.from({ length: pieces }, (_, i) => {
    const o = origins[i % origins.length];
    const a = o.dir + (Math.random() - 0.5) * spread * 2;
    const v = (cannons ? 11 + Math.random() * 9 : 5 + Math.random() * 6) * Math.sqrt(power);
    return {
      x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      size: 5 + Math.random() * 6, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      colour: COLOURS[(Math.random() * COLOURS.length) | 0],
    };
  });

  const start = performance.now(), life = 1400 + 500 * power;
  function frame(now: number) {
    const t = now - start;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - life * 0.6) / (life * 0.4));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.colour;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.strokeStyle = 'rgba(0,0,0,.18)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    if (t < life) requestAnimationFrame(frame);
    else cv.remove();
  }
  requestAnimationFrame(frame);
}
