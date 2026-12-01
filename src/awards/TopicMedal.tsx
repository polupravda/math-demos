import { COVERS } from '../concepts/covers';
import type { Concept } from '../concepts/registry';

/**
 * A topic's medal: the topic's cover picture (the same as on its card on the Concepts page) in a ring of the topic's
 * colour. Grey until every level before the stretch is complete; `done` of `total` levels show round the ring.
 */
export default function TopicMedal({ concept, done, total, size = 120 }: { concept: Concept; done: number; total: number; size?: number }) {
  const earned = done === total;
  const r = 46, c = 2 * Math.PI * r;
  return (
    <span className={`tmedal${earned ? ' earned' : ''}`} style={{ '--topic': concept.colour, width: size, height: size } as React.CSSProperties}
      role="img" aria-label={`${concept.title}: ${done} of ${total} levels complete${earned ? ', medal earned' : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="tmedal-track" />
        <circle cx="50" cy="50" r={r} className="tmedal-ring" strokeDasharray={`${(c * done) / total} ${c}`} transform="rotate(-90 50 50)" />
      </svg>
      <span className="tmedal-face">{COVERS[concept.name]}</span>
    </span>
  );
}
