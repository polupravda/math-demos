import { useState } from 'react';
import { concepts } from '../concepts/registry';
import { Backdrop } from '../kid/Blob';
import { FlameIcon, MedalIcon, StarIcon, TargetIcon } from '../kid/icons';
import { useProgress } from '../progress/ProgressContext';
import UserIcon from '../users/UserIcon';
import { AWARDS, type Award } from './awards';
import Badge from './Badge';

/** The current player's trophy shelf: totals as icons, then every badge, earned ones in colour. */
export default function AwardsPage() {
  const { progress: p, user, reset } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const earnedCount = AWARDS.filter((a) => p.awards[a.id]).length;
  const accuracy = p.firstTries ? Math.round((100 * p.firstTryCorrect) / p.firstTries) : null;

  const groups: { title: string; awards: Award[] }[] = [
    ...concepts.filter((c) => c.load).map((c) => ({ title: c.title, awards: AWARDS.filter((a) => a.concept === c.name) })),
    { title: 'Streaks', awards: AWARDS.filter((a) => !a.concept) },
  ];

  return (
    <section className="kawards" aria-labelledby="kawards-title" style={{ '--user': user.colour } as React.CSSProperties}>
      <Backdrop seed={5} />
      <div className="khome-in">
        <div className="kawards-head">
          <span className="kawards-avatar"><UserIcon id={user.id} size={92} /></span>
          <h1 id="kawards-title" className="sr-only">{user.name}’s awards</h1>
          <ul className="kstats">
            <li title="Points"><StarIcon size={36} /><b>{p.points}</b></li>
            <li title="Badges"><MedalIcon size={36} /><b>{earnedCount}</b><small>/{AWARDS.length}</small></li>
            <li title="Best streak"><FlameIcon size={36} /><b>{p.bestStreak}</b></li>
            <li title="Right the first time"><TargetIcon size={36} /><b>{accuracy === null ? '–' : `${accuracy}%`}</b></li>
          </ul>
        </div>

        {groups.map((g) => (
          <section key={g.title} className="kshelf">
            <h2>{g.title}</h2>
            <ul>
              {g.awards.map((a) => {
                const at = p.awards[a.id];
                return (
                  <li key={a.id} className={at ? 'earned' : 'locked'} title={at ? `${a.title}: earned ${new Date(at).toLocaleDateString()}` : `${a.title}: ${a.how}`}>
                    <Badge award={a} size={78} locked={!at} />
                    <b>{a.title}</b>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <div className="kreset">
          {confirming ? (
            <>
              <span>Delete all of {user.name}’s progress and badges on this device?</span>
              <button className="kbtn danger small" onClick={() => { reset(); setConfirming(false); }}>Yes, start over</button>
              <button className="kbtn ghost small" onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : (
            <button className="klink" onClick={() => setConfirming(true)}>For grown-ups: start {user.name}’s progress over…</button>
          )}
        </div>
      </div>
    </section>
  );
}
