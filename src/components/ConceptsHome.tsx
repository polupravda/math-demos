import { COVERS } from '../concepts/covers';
import { concepts } from '../concepts/registry';
import { Backdrop, Blob } from '../kid/Blob';
import { LockIcon, StarIcon } from '../kid/icons';
import { blockProgress } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import UserIcon from '../users/UserIcon';

const CARD_COLOURS = ['#FFEFD2', '#D9F3FF', '#DDF7E6', '#E8E3FF', '#FFE1E6'];

/** The Concepts page: a picture card per concept, with the player's stars. Hardly any words. */
export default function ConceptsHome() {
  const { progress, user } = useProgress();

  return (
    <section className="khome-page" aria-labelledby="khome-title">
      <Backdrop seed={1} />
      <div className="khome-in">
        <h1 id="khome-title" className="khello">
          <span className="khello-avatar" style={{ background: user.colour }}><UserIcon id={user.id} size={58} /></span>
          <span>Hi!</span>
        </h1>

        <ul className="kcards">
          {concepts.map((c, i) => {
            const stars = c.blocks.reduce((sum, b) => sum + Math.max(0, blockProgress(progress, c.name, b.id).level - 1), 0);
            const total = c.blocks.length * 3;
            const card = (
              <>
                <Blob seed={i * 7 + 5} fill={CARD_COLOURS[i % CARD_COLOURS.length]} className="kcard-art">
                  {COVERS[c.name]}
                </Blob>
                <h2>{c.title}</h2>
                {c.load ? (
                  <span className="kcard-stars" aria-label={`${stars} of ${total} stars`}>
                    <StarIcon size={26} on={stars > 0} /> <b>{stars}</b><span>/{total}</span>
                  </span>
                ) : (
                  <span className="kcard-stars"><LockIcon size={22} /> <span>Soon</span></span>
                )}
              </>
            );
            return (
              <li key={c.name}>
                {c.load ? (
                  <a className="kcard" href={`#learn/${c.name}`} style={{ '--card': c.colour } as React.CSSProperties} title={c.blurb}>{card}</a>
                ) : (
                  <div className="kcard soon" title={c.blurb}>{card}</div>
                )}
              </li>
            );
          })}
        </ul>

        <p className="kgrown-ups">
          For grown-ups: <a href="#reference">the number characters</a>
        </p>
      </div>
    </section>
  );
}
