import { useId, type ReactElement } from 'react';
import { RAINBOW } from '../characters/palette';
import type { Award, Glyph, Tier } from './awards';

const RING: Record<Exclude<Tier, 'rainbow'>, [string, string]> = {
  bronze: ['#E2A06B', '#9A5B2C'],
  silver: ['#E7ECF0', '#8E99A3'],
  gold: ['#FFE07A', '#C48A06'],
};

/** White symbols drawn on a 24 × 24 grid, centred on (12, 12). */
const GLYPHS: Record<Glyph, ReactElement> = {
  star: <path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L12 16.5l-5.4 2.9 1.2-5.9-4.4-4.1 6-.7z" />,
  flame: <path d="M12.6 2.8c.6 3.1-1.7 4.6-1.7 7 0 1.2.8 2 1.8 2 1.4 0 2-1.3 1.6-3 2.4 1.5 4 4 4 6.6a6.3 6.3 0 0 1-12.6 0c0-4.2 3.5-6.1 4.1-9.4.2 1 .8 1.9 1.6 2.4-.6-2.1.1-4.2 1.2-5.6z" />,
  blocks: <path d="M4 13h7v7H4zm9 0h7v7h-7zM8.5 4h7v7h-7z" />,
  flag: <path d="M5 21V3.5h1.6v.9C9.5 3 12 6 15 5c1.4-.4 2.6-.9 4-1.6v9c-1.4.7-2.6 1.2-4 1.6-3 1-5.5-2-8.4-.6V21z" />,
  medal: <path d="M6 3h12v2.2h2.6v2.3c0 2.6-1.9 4.6-4.3 5A5.2 5.2 0 0 1 13.2 15v2.6h3.3V21h-9v-3.4h3.3V15a5.2 5.2 0 0 1-3.1-2.5c-2.4-.4-4.3-2.4-4.3-5V5.2H6zm0 4.3H5.4v.2c0 1 .5 1.9 1.3 2.4A7.6 7.6 0 0 1 6 7.3zm12 0c0 1-.2 1.8-.7 2.6.8-.5 1.3-1.4 1.3-2.4v-.2z" />,
  crown: <path d="M3 8l4.6 3.6L12 4.5l4.4 7.1L21 8l-1.8 10.5H4.8zM5 20h14v1.6H5z" />,
  rocket: <path d="M12 2.5c3 2.3 4.6 5.8 4.4 10l2.4 2.6-.6 4.4-3.3-2.2h-5.8l-3.3 2.2-.6-4.4 2.4-2.6c-.2-4.2 1.4-7.7 4.4-10zm0 5.3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM10.6 18.8h2.8L12 22z" />,
  compass: <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm4.2 2.8-2.6 5.8-5.8 2.6 2.6-5.8zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />,
  bolt: <path d="M13.5 2.5 5 13.6h5.6L9.4 21.5 19 10h-5.8z" />,
  heart: <path d="M12 20.5S3.5 15.2 3.5 9.1A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.4-8.5 11.4z" />,
  target: <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 2.3a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4zm0 2.4a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6zm0 2.3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />,
};

/** A medal: ribbon, a ring in the tier's colour, the award's colour inside, and its symbol. */
export default function Badge({ award, size = 64, locked = false }: { award: Award; size?: number; locked?: boolean }) {
  const id = useId().replace(/:/g, '');
  const rainbow = award.tier === 'rainbow';
  const [light, dark] = award.tier === 'rainbow' ? ['#fff', '#fff'] : RING[award.tier];
  return (
    <svg className={`badge-svg${locked ? ' locked' : ''}`} width={size} height={size * 1.2} viewBox="0 0 100 120" role="img" aria-label={`${award.title}${locked ? ' (not earned yet)' : ''}`}>
      <defs>
        <linearGradient id={`ring${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`face${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* ribbon tails */}
      <path d="M30 60 18 112l14-7 9 13 11-48z" fill={award.colour} opacity="0.9" />
      <path d="M70 60l12 52-14-7-9 13-11-48z" fill={award.colour} opacity="0.75" />
      {/* ring */}
      {rainbow ? (
        RAINBOW.map((c, i) => {
          const a0 = (i / 7) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 7) * Math.PI * 2 - Math.PI / 2;
          const p = (a: number, r: number) => `${50 + r * Math.cos(a)} ${52 + r * Math.sin(a)}`;
          return <path key={c} d={`M${p(a0, 44)} A44 44 0 0 1 ${p(a1, 44)} L${p(a1, 33)} A33 33 0 0 0 ${p(a0, 33)}z`} fill={c} />;
        })
      ) : (
        <circle cx="50" cy="52" r="44" fill={`url(#ring${id})`} />
      )}
      <circle cx="50" cy="52" r="34" fill={award.colour} />
      <circle cx="50" cy="52" r="34" fill={`url(#face${id})`} />
      <circle cx="50" cy="52" r="34" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1.5" />
      <g transform="translate(29 31) scale(1.75)" fill="#fff">{GLYPHS[award.glyph]}</g>
    </svg>
  );
}
