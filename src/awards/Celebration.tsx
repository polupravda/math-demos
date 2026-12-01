import { useEffect, useRef } from 'react';
import { sfx } from '../kid/sound';
import { useProgress } from '../progress/ProgressContext';
import { topicProgress } from './awards';
import { confetti } from './confetti';
import TopicMedal from './TopicMedal';

/**
 * The one big moment: a topic's medal, earned when every level of the topic (before the stretch) is complete.
 * It appears when the round that completed the last level ends, over the end-of-round screen. Level badges are not
 * celebrated here; they're shown on the end-of-round screen itself. Nothing pops up in the middle of a task.
 */
export default function Celebration() {
  const { celebrations } = useProgress();
  const medal = celebrations[0];
  return medal ? <TopicMoment key={medal.id} id={medal.id} /> : null;
}

function TopicMoment({ id }: { id: string }) {
  const { dismissCelebration, celebrations, progress, user } = useProgress();
  const award = celebrations.find((a) => a.id === id)!;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => dismissCelebration(id);
  const { done, total } = topicProgress(award.concept, progress);

  useEffect(() => {
    confetti({ cannons: true, pieces: 160, power: 2.6 });
    sfx('levelup');
    buttonRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismissCelebration(id); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, dismissCelebration]);

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title" onClick={close}>
      <div className="celebrate-card" style={{ '--award': award.concept.colour } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
        <div className="celebrate-badge">
          <TopicMedal concept={award.concept} done={done} total={total} size={170} />
        </div>
        <p className="celebrate-kicker">{user.name} completed a topic</p>
        <h2 id="celebrate-title">{award.title}</h2>
        <p className="celebrate-how">Every level is complete.</p>
        <button ref={buttonRef} className="kbtn next" onClick={close}>OK</button>
      </div>
    </div>
  );
}
