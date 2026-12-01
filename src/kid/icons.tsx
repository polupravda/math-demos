/**
 * Colourful icons for the Concepts area. Each is a small inline SVG, drawn in the app's kid palette,
 * so it reads without words. Decorative by default; pass a label when the icon is the only content of a control.
 */
import type { ReactNode } from 'react';

type P = { size?: number; label?: string; className?: string };

function Svg({ size = 28, label, className, children, viewBox = '0 0 48 48' }: P & { children: ReactNode; viewBox?: string }) {
  return (
    <svg className={`icon ${className ?? ''}`} width={size} height={size} viewBox={viewBox} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </svg>
  );
}

/** A ten: a tall white stick of blocks with Ten's red outline. */
export const TenIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className} viewBox="0 0 14 48">
    <rect x="2" y="2" width="10" height="44" rx="2.5" fill="#fff" stroke="#D21F39" strokeWidth="2.4" />
    {/* ten blocks: nine lines between them */}
    {Array.from({ length: 9 }, (_, k) => k + 1).map((i) => <line key={i} x1="3" x2="11" y1={2 + i * 4.4} y2={2 + i * 4.4} stroke="#D21F39" strokeOpacity=".35" strokeWidth=".9" />)}
  </Svg>
);

/** A one: a single red cube, like One. */
export const OneIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className} viewBox="0 0 24 24">
    <rect x="3" y="3" width="18" height="18" rx="3.5" fill="#E8344E" stroke="#A3152A" strokeWidth="2" />
    <rect x="6" y="5.5" width="7" height="3" rx="1.5" fill="#fff" opacity=".45" />
  </Svg>
);

export const SpeakerIcon = ({ size = 28, label = 'Listen', className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M8 18h7l10-8v28l-10-8H8a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z" fill="#4D7CFE" />
    <path d="M31 17c3 2 4.5 4.5 4.5 7S34 29 31 31M35.5 12c5 3.5 7.5 7.5 7.5 12s-2.5 8.5-7.5 12" fill="none" stroke="#4D7CFE" strokeWidth="3.4" strokeLinecap="round" />
  </Svg>
);

export const SoundOffIcon = ({ size = 28, label = 'Sound off', className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M8 18h7l10-8v28l-10-8H8a3 3 0 0 1-3-3V21a3 3 0 0 1 3-3z" fill="#A9A6C4" />
    <path d="M32 19l10 10M42 19 32 29" stroke="#A9A6C4" strokeWidth="3.6" strokeLinecap="round" />
  </Svg>
);

export const ArrowIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M10 24h26M26 13l11 11-11 11" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const RetryIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M36 15a15 15 0 1 0 3 14" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M38 6v11H27" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const BulbIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M24 5a14 14 0 0 0-8 25.5c1.6 1.2 2.5 3 2.5 5V37h11v-1.5c0-2 .9-3.8 2.5-5A14 14 0 0 0 24 5z" fill="#FFD23F" stroke="#E8A400" strokeWidth="2.4" />
    <rect x="18" y="38.5" width="12" height="4" rx="2" fill="#A9A6C4" />
    <path d="M20 44h8" stroke="#A9A6C4" strokeWidth="3" strokeLinecap="round" />
    <path d="M18.5 17a7 7 0 0 1 6-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

export const StarIcon = ({ size = 28, label, className, on = true }: P & { on?: boolean }) => (
  <Svg size={size} label={label} className={className}>
    <path d="M24 4.5l5.8 12 13.2 1.6-9.7 9.1 2.5 13L24 33.8 12.2 40.2l2.5-13L5 18.1l13.2-1.6z" fill={on ? '#FFC531' : '#ECEAF4'} stroke={on ? '#F29D0A' : '#D9D6E8'} strokeWidth="2.6" strokeLinejoin="round" />
    {on && <path d="M16 20.5l5-.6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".7" />}
  </Svg>
);

/** The parent overview: a clipboard with a list. */
export const ListIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <rect x="9" y="7" width="30" height="36" rx="5" fill="#fff" stroke="#2BA88F" strokeWidth="3.5" />
    <rect x="17" y="3.5" width="14" height="8" rx="3" fill="#2BA88F" />
    <path d="M16 21h16M16 28h16M16 35h10" stroke="#2B2A4C" strokeWidth="3.2" strokeLinecap="round" />
  </Svg>
);

/** Done: a white tick, drawn on whatever round colour it sits on. */
export const CheckIcon = ({ size = 22, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M12 25l8 8 16-17" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Mastered: a small gold crown. */
export const CrownIcon = ({ size = 22, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M7 17l9 7 8-13 8 13 9-7-4 21H11z" fill="#FFC531" stroke="#C48A06" strokeWidth="2.5" strokeLinejoin="round" />
  </Svg>
);

export const LockIcon = ({ size = 22, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M15 21v-5a9 9 0 0 1 18 0v5" fill="none" stroke="#8E8AAE" strokeWidth="5" />
    <rect x="9" y="20" width="30" height="22" rx="6" fill="#B7B3D1" />
    <circle cx="24" cy="30" r="3.2" fill="#fff" />
  </Svg>
);

export const HomeIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M6 23 24 8l18 15" fill="none" stroke="#FF5A5F" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M11 21v18a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V21L24 11z" fill="#FFD23F" />
    <rect x="20" y="29" width="8" height="13" rx="2" fill="#4D7CFE" />
  </Svg>
);

export const TrophyIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M14 6h20v12a10 10 0 0 1-20 0z" fill="#FFC531" stroke="#E8A400" strokeWidth="2.4" />
    <path d="M14 10H7v3a7 7 0 0 0 7 7M34 10h7v3a7 7 0 0 1-7 7" fill="none" stroke="#E8A400" strokeWidth="3" />
    <path d="M21 28h6l1 7h-8z" fill="#E8A400" />
    <rect x="14" y="35" width="20" height="7" rx="2.5" fill="#8B5CF6" />
    <path d="M19 11v6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
  </Svg>
);

export const FlameIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M26 4c2 8-6 11-6 18 0 3 2 5 4.5 5 3.5 0 5-3.5 4-7.5C35 23 39 29 39 33a15 15 0 0 1-30 0c0-10 9-13 11-21 1 2.5 2 4 4 5-1.5-5 0-10 2-13z" fill="#FF7A3D" />
    <path d="M24 30c3 2 6 4 6 7.5a6 6 0 0 1-12 0c0-3 3-4 6-7.5z" fill="#FFD23F" />
  </Svg>
);

export const TargetIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <circle cx="24" cy="24" r="19" fill="#FF5A5F" />
    <circle cx="24" cy="24" r="13" fill="#fff" />
    <circle cx="24" cy="24" r="7" fill="#FF5A5F" />
    <circle cx="24" cy="24" r="2.5" fill="#fff" />
  </Svg>
);

export const MedalIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M14 4h8l4 12h-8zM34 4h-8l-4 12h8z" fill="#4D7CFE" />
    <circle cx="24" cy="30" r="13" fill="#FFC531" stroke="#E8A400" strokeWidth="2.6" />
    <path d="M24 23l2.2 4.5 5 .6-3.6 3.4.9 4.9L24 34l-4.5 2.4.9-4.9-3.6-3.4 5-.6z" fill="#fff" />
  </Svg>
);

/** Concepts section: three stacked blocks. */
export const LearnIcon = ({ size = 26, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <rect x="5" y="25" width="17" height="17" rx="4" fill="#FF5A5F" />
    <rect x="26" y="25" width="17" height="17" rx="4" fill="#3BCEAC" />
    <rect x="15.5" y="6" width="17" height="17" rx="4" fill="#FFC531" />
  </Svg>
);

/** Explorations section: a planet with a ring. */
export const ExploreIcon = ({ size = 26, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <circle cx="24" cy="24" r="12" fill="#8B5CF6" />
    <ellipse cx="24" cy="24" rx="21" ry="7" fill="none" stroke="#20C4E8" strokeWidth="3.4" transform="rotate(-18 24 24)" />
    <circle cx="19" cy="19" r="3" fill="#fff" opacity=".5" />
  </Svg>
);

/** A hammer, for "build it". */
export const BuildIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <rect x="21" y="18" width="7" height="26" rx="3" fill="#C77B3B" transform="rotate(-40 24 30)" />
    <rect x="12" y="6" width="22" height="11" rx="3" fill="#7A7899" transform="rotate(-40 24 12)" />
  </Svg>
);

/** "Which is more?": a balance scale. */
export const ScaleIcon = ({ size = 28, label, className }: P) => (
  <Svg size={size} label={label} className={className}>
    <path d="M24 8v32M14 42h20M8 14h32" stroke="#7A7899" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M8 14 3 27h10zM40 14l-5 13h10z" fill="#FFC531" stroke="#E8A400" strokeWidth="2" strokeLinejoin="round" />
  </Svg>
);
