import { useState } from 'react';
import { allCharacters, tensAndOnes } from './characters.ts';
import NumberCharacterView from './NumberCharacterView.tsx';
import { GREY, RAINBOW, UNIT, tenStyle } from './palette.ts';
import type { NumberCharacter } from './types.ts';
import './reference.css';

type View = 'characters' | 'tens';

/** The reference sheet: every number character from 1 to 100, drawn to the same scale. */
export default function CharacterReference() {
  const [view, setView] = useState<View>('characters');
  const shown: NumberCharacter[] = allCharacters().map((c) => (view === 'tens' && c.n < 100 ? tensAndOnes(c.n) : c));
  const featured = allCharacters().filter((c) => c.source === 'featured').length;

  return (
    <section className="home ref" aria-labelledby="ref-title">
      <div className="home-in">
        <h1 id="ref-title">
          Number <em>characters</em>
        </h1>
        <p className="lede">
          Every number from 1 to 100 as a shape of unit blocks, one block per unit. {featured} are featured characters, drawn as they
          appear in the show; the other {100 - featured} are derived as tens and ones. All are drawn to the same scale.
        </p>

        <div className="ref-palette" aria-label="Colours">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((u) => (
            <div key={u} className="swatch">
              <span className="chips">
                {u === 7
                  ? RAINBOW.map((c) => <i key={c} style={{ background: c }} />)
                  : u === 9
                    ? [GREY.dark, GREY.mid, GREY.light].map((c) => <i key={c} style={{ background: c }} />)
                    : <i style={{ background: UNIT[u] }} />}
              </span>
              <b>{u}</b>
            </div>
          ))}
          <div className="swatch">
            <span className="chips">
              <i className="ten" style={{ background: tenStyle(1, 0).fill, borderColor: tenStyle(1, 0).border }} />
            </span>
            <b>10</b>
          </div>
        </div>

        <div className="ref-switch" role="group" aria-label="Shape">
          <button aria-pressed={view === 'characters'} onClick={() => setView('characters')}>Character shapes</button>
          <button aria-pressed={view === 'tens'} onClick={() => setView('tens')}>Tens and ones</button>
        </div>

        <ol className="ref-grid">
          {shown.map((c) => (
            <li key={c.n} className="ref-tile">
              <div className="ref-head">
                <span className="ref-n">{c.n}</span>
                <span className="ref-name">{c.name}</span>
              </div>
              <div className="ref-draw">
                <NumberCharacterView character={c} unit={10} />
              </div>
              {view === 'characters' && (
                <span className={`ref-tag ${c.source}`} title={c.assumed ? `Assumed: ${c.assumed}` : undefined}>
                  {c.source === 'featured' ? (c.assumed ? 'Featured, partly assumed' : 'Featured') : 'Derived'}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
