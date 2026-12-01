import type { UserId } from './users';

/**
 * The players' faces, in full colour: a ginger cat and a brown hedgehog (the children) and a yellow bird (the parent).
 * They sit on the player's colour (pink, blue or teal). Drawn on a 48 × 48 grid.
 */
export default function UserIcon({ id, size = 32, variant = 'colour' }: { id: UserId; size?: number; variant?: 'colour' | 'line' }) {
  if (variant === 'line') return <LineIcon id={id} size={size} />;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {id === 'cat' ? <Cat /> : id === 'hedgehog' ? <Hedgehog /> : <Bird />}
    </svg>
  );
}

function Cat() {
  return (
    <>
      {/* ears */}
      <path d="M8 21 9 5l12 8z" fill="#F7A24A" stroke="#D97A26" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M40 21 39 5l-12 8z" fill="#F7A24A" stroke="#D97A26" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M11 16 11.5 9l5.5 3.6z" fill="#FFB8CB" />
      <path d="M37 16 36.5 9 31 12.6z" fill="#FFB8CB" />
      {/* head */}
      <ellipse cx="24" cy="27" rx="17.5" ry="15.5" fill="#F9B25C" stroke="#D97A26" strokeWidth="1.6" />
      {/* stripes */}
      <path d="M24 12.5v5M19.5 13.5l1 4M28.5 13.5l-1 4" stroke="#E0812C" strokeWidth="2.2" strokeLinecap="round" />
      {/* muzzle */}
      <ellipse cx="24" cy="33.5" rx="8.5" ry="6.2" fill="#FFF4E6" />
      {/* eyes */}
      <ellipse cx="17" cy="25.5" rx="2.6" ry="3.3" fill="#2B2A4C" />
      <ellipse cx="31" cy="25.5" rx="2.6" ry="3.3" fill="#2B2A4C" />
      <circle cx="17.9" cy="24.3" r="1" fill="#fff" />
      <circle cx="31.9" cy="24.3" r="1" fill="#fff" />
      {/* cheeks */}
      <ellipse cx="11.5" cy="31" rx="3" ry="2" fill="#FF8FA8" opacity=".7" />
      <ellipse cx="36.5" cy="31" rx="3" ry="2" fill="#FF8FA8" opacity=".7" />
      {/* nose and mouth */}
      <path d="M21.6 30.2h4.8L24 32.8z" fill="#FF6F91" />
      <path d="M24 32.8v1.6M24 34.4c-1 1.4-2.6 1.4-3.4.4M24 34.4c1 1.4 2.6 1.4 3.4.4" fill="none" stroke="#2B2A4C" strokeWidth="1.3" strokeLinecap="round" />
      {/* whiskers */}
      <path d="M14 33 5 32M14 35.5l-8 2.5M34 33l9-1M34 35.5l8 2.5" stroke="#2B2A4C" strokeWidth="1" strokeLinecap="round" opacity=".55" />
    </>
  );
}

function Hedgehog() {
  // A crown of spikes round the top and sides of a round face.
  const spikes: string[] = [];
  const n = 13;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (0.92 + (1.16 * i) / n); // from lower left, over the top, to lower right
    const r = i % 2 === 0 ? 22 : 15.5;
    spikes.push(`${(24 + Math.cos(a) * r).toFixed(1)} ${(27 + Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <>
      <path d={`M${spikes.join(' L')} L24 40 Z`} fill="#8A5A3B" stroke="#6B4129" strokeWidth="1.4" strokeLinejoin="round" />
      {/* face */}
      <ellipse cx="24" cy="30" rx="13.5" ry="12.5" fill="#F3D2A6" stroke="#C9A06E" strokeWidth="1.4" />
      {/* ears */}
      <circle cx="12.5" cy="21.5" r="3.4" fill="#F3D2A6" stroke="#C9A06E" strokeWidth="1.2" />
      <circle cx="35.5" cy="21.5" r="3.4" fill="#F3D2A6" stroke="#C9A06E" strokeWidth="1.2" />
      <circle cx="12.5" cy="21.5" r="1.6" fill="#FFB8CB" />
      <circle cx="35.5" cy="21.5" r="1.6" fill="#FFB8CB" />
      {/* eyes */}
      <ellipse cx="18.5" cy="28" rx="2.3" ry="2.9" fill="#2B2A4C" />
      <ellipse cx="29.5" cy="28" rx="2.3" ry="2.9" fill="#2B2A4C" />
      <circle cx="19.3" cy="27" r=".9" fill="#fff" />
      <circle cx="30.3" cy="27" r=".9" fill="#fff" />
      {/* snout */}
      <ellipse cx="24" cy="35" rx="5.5" ry="4.2" fill="#FBE6C8" />
      <ellipse cx="24" cy="33.2" rx="2.4" ry="1.8" fill="#2B2A4C" />
      <path d="M22 36.8c1.2.9 2.8.9 4 0" fill="none" stroke="#2B2A4C" strokeWidth="1.2" strokeLinecap="round" />
      {/* cheeks */}
      <ellipse cx="14.5" cy="33" rx="2.6" ry="1.8" fill="#FF8FA8" opacity=".7" />
      <ellipse cx="33.5" cy="33" rx="2.6" ry="1.8" fill="#FF8FA8" opacity=".7" />
    </>
  );
}

function Bird() {
  return (
    <>
      {/* a tuft on top */}
      <path d="M22 11c-1-4 1-6.5 3.5-7-1 2.2-.6 4 .8 5.6M25 10.5c1.2-3.4 4-4.5 6.2-3.8-1.8 1.2-2.8 2.8-3 5" fill="#F7B500" stroke="#D18F00" strokeWidth="1.3" strokeLinejoin="round" />
      {/* body and head: one round bird */}
      <ellipse cx="24" cy="27" rx="16" ry="15.5" fill="#FFD23F" stroke="#D9A400" strokeWidth="1.6" />
      {/* belly */}
      <ellipse cx="24" cy="33.5" rx="9.5" ry="7.5" fill="#FFF3C4" />
      {/* wings */}
      <path d="M9 27c-3 3-3.4 7.4-1.6 9.6 2.6-.6 4.8-3 5.2-6.4z" fill="#F7B500" stroke="#D18F00" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M39 27c3 3 3.4 7.4 1.6 9.6-2.6-.6-4.8-3-5.2-6.4z" fill="#F7B500" stroke="#D18F00" strokeWidth="1.3" strokeLinejoin="round" />
      {/* eyes */}
      <ellipse cx="18.5" cy="23.5" rx="2.5" ry="3.1" fill="#2B2A4C" />
      <ellipse cx="29.5" cy="23.5" rx="2.5" ry="3.1" fill="#2B2A4C" />
      <circle cx="19.3" cy="22.4" r=".95" fill="#fff" />
      <circle cx="30.3" cy="22.4" r=".95" fill="#fff" />
      {/* beak */}
      <path d="M20.6 27.4h6.8L24 31.6z" fill="#FF8A3D" stroke="#D9632A" strokeWidth="1.1" strokeLinejoin="round" />
      {/* cheeks */}
      <ellipse cx="13.5" cy="28" rx="2.6" ry="1.8" fill="#FF8FA8" opacity=".7" />
      <ellipse cx="34.5" cy="28" rx="2.6" ry="1.8" fill="#FF8FA8" opacity=".7" />
    </>
  );
}

/** The original white line drawings, still used by the Explorations top bar. */
function LineIcon({ id, size }: { id: UserId; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {id === 'parent' ? (
        <>
          <circle cx="12" cy="13" r="7.5" />
          <path d="M11 5.6c-.4-1.8.4-3 1.6-3.3" />
          <path d="M10.4 14h3.2L12 16.2Z" fill="currentColor" />
          <circle cx="9.4" cy="11.5" r=".95" fill="currentColor" stroke="none" />
          <circle cx="14.6" cy="11.5" r=".95" fill="currentColor" stroke="none" />
          <path d="M4.6 13.5c-1.6 1.4-1.8 3.6-.9 4.8M19.4 13.5c1.6 1.4 1.8 3.6.9 4.8M10 20.5v1.6M14 20.5v1.6" />
        </>
      ) : id === 'cat' ? (
        <>
          <path d="M4.5 9.5 4 3.5l4.6 3.2a8.6 8.6 0 0 1 6.8 0L20 3.5l-.5 6c.6 1 .9 2.1.9 3.3 0 4.4-3.8 7.7-8.4 7.7s-8.4-3.3-8.4-7.7c0-1.2.3-2.3.9-3.3Z" />
          <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
          <path d="M11 14.6h2l-1 1.1-1-1.1Z" fill="currentColor" />
          <path d="M12 15.7v1.1M5.5 14.5l-3 .4M5.6 16.3l-2.6 1.3M18.5 14.5l3 .4M18.4 16.3l2.6 1.3" />
        </>
      ) : (
        <>
          <path d="M3 17.5 1.8 15l2.3-.6-1.3-2.6 2.6-.2-.6-2.8 2.7.6.3-2.9 2.3 1.6 1.2-2.6 1.7 2.3 1.9-2" />
          <path d="M3 17.5c.2 1 1.2 1.5 2.4 1.5h10.4c2.2 0 4.2-.7 5.5-2l1-1.1c.4-.4.2-1-.3-1.2l-3.2-1.1c-.7-2.6-2.6-4.6-5.3-5.4" />
          <circle cx="16.6" cy="12.6" r="0.95" fill="currentColor" stroke="none" />
          <circle cx="22.4" cy="15.3" r="0.9" fill="currentColor" stroke="none" />
          <path d="M7.5 19v1.6M12.5 19v1.6" />
        </>
      )}
    </svg>
  );
}
