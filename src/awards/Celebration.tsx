import { useEffect, useRef } from 'react';
import { useProgress } from '../progress/ProgressContext';
import type { Award } from './awards';
import Badge from './Badge';
import { confetti } from './confetti';
import { sfx } from '../kid/sound';

const CHEERS = ['Amazing!', 'Wonderful!', 'You did it!', 'Brilliant!', 'Fantastic!'];

/**
 * Shows newly earned awards. Chapter milestones get the big full-screen moment, one at a time, with rays and
 * confetti cannons. Other awards pop up together as toasts with a small burst of confetti each.
 */
export default function Celebration() {
  const { celebrations } = useProgress();
  const big = celebrations.find((a) => a.big);
  const toasts = celebrations.filter((a) => !a.big).slice(0, 3);
  return (
    <>
      {big && <BigMoment key={big.id} award={big} />}
      <div className="toasts">
        {toasts.map((a, i) => <Toast key={a.id} award={a} index={i} />)}
      </div>
    </>
  );
}

function BigMoment({ award }: { award: Award }) {
  const { dismissCelebration, user } = useProgress();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => dismissCelebration(award.id);

  useEffect(() => {
    confetti({ cannons: true, pieces: 160, power: 2.6 });
    sfx('levelup');
    buttonRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismissCelebration(award.id); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [award, dismissCelebration]);

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title" onClick={close}>
      <div className="celebrate-card" style={{ '--award': award.colour } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
        <div className="celebrate-rays" aria-hidden="true" />
        <div className="celebrate-badge">
          <Badge award={award} size={150} />
        </div>
        <p className="celebrate-kicker">{CHEERS[award.title.length % CHEERS.length]} {user.name} earned</p>
        <h2 id="celebrate-title">{award.title}</h2>
        <p className="celebrate-how">{award.how}</p>
        <button ref={buttonRef} className="kbtn go" onClick={close}>
          OK!
        </button>
      </div>
    </div>
  );
}

function Toast({ award, index }: { award: Award; index: number }) {
  const { dismissCelebration } = useProgress();
  const ref = useRef<HTMLDivElement>(null);
  // Runs once per toast: a burst of confetti, then it closes itself after a few seconds.
  const delay = useRef(index);
  useEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    sfx('badge');
    const burst = window.setTimeout(() => confetti({ x: r ? r.left + 30 : innerWidth - 170, y: r ? r.top + 30 : 120, pieces: 40, power: 1 }), delay.current * 250);
    const close = window.setTimeout(() => dismissCelebration(award.id), 5000 + delay.current * 600);
    return () => { window.clearTimeout(burst); window.clearTimeout(close); };
  }, [award.id, dismissCelebration]);

  return (
    <div ref={ref} className="toast" role="status" style={{ '--award': award.colour, animationDelay: `${index * 0.25}s` } as React.CSSProperties}>
      <div className="toast-badge">
        <Badge award={award} size={46} />
      </div>
      <div>
        <p className="toast-kicker">New award!</p>
        <p className="toast-title">{award.title}</p>
      </div>
      <button className="toast-close" onClick={() => dismissCelebration(award.id)} aria-label="Close">×</button>
    </div>
  );
}
