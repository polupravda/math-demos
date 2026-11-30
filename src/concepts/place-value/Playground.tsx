import { useEffect, useRef, useState, type ReactNode } from 'react';
import { character } from '../../characters/characters';
import NumberCharacterView from '../../characters/NumberCharacterView';
import { RAINBOW } from '../../characters/palette';
import { Backdrop } from '../../kid/Blob';
import { OneIcon, SpeakerIcon, TenIcon } from '../../kid/icons';
import { TEN_BREAKS, TEN_ONES_MAKE_A_TEN } from '../../kid/lines';
import { prepare, sfx, speak } from '../../kid/sound';
import BlocksPicture, { digitColour } from './blocksPicture';

const Qty = ({ n, of }: { n: number; of: 'ten' | 'one' }) => (
  <span className="qty"><b>{n}</b>{of === 'ten' ? <TenIcon size={30} /> : <OneIcon size={22} />}</span>
);

/**
 * The place-value playground, filling the screen: blocks standing on a hill, the number they make,
 * and two big steppers, one for tens and one for ones. No reading needed: every change is spoken
 * ("twenty-four"), and regrouping is shown as a picture (10 ■ → 1 ▮) as well as said.
 */
export default function Playground({ onPlay }: { onPlay: () => void }) {
  const [tens, setTens] = useState(2);
  const [ones, setOnes] = useState(3);
  const [message, setMessage] = useState<{ pic: ReactNode; say: string[] } | null>(null);
  const [grouping, setGrouping] = useState(false);
  const [asCharacter, setAsCharacter] = useState(false);
  const played = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const n = tens * 10 + Math.min(ones, 9);
  useEffect(() => { prepare([TEN_ONES_MAKE_A_TEN, TEN_BREAKS]); }, []);
  const act = (fn: () => void) => {
    if (grouping) return;
    if (!played.current) { played.current = true; onPlay(); }
    sfx('tap');
    fn();
  };

  const addOne = () => act(() => {
    if (ones < 9) { setOnes(ones + 1); setMessage(null); return; }
    // The tenth one: show ten loose ones for a moment, then group them into a ten.
    setOnes(10);
    setGrouping(true);
    setMessage({ pic: <><Qty n={10} of="one" /> <span className="q-op">→</span> <Qty n={1} of="ten" /></>, say: [TEN_ONES_MAKE_A_TEN] });
    speak(TEN_ONES_MAKE_A_TEN);
    timer.current = window.setTimeout(() => {
      setTens((t) => t + 1);
      setOnes(0);
      setGrouping(false);
      sfx('right');
    }, 1100);
  });
  const takeOne = () => act(() => {
    if (ones > 0) { setOnes(ones - 1); setMessage(null); return; }
    setTens(tens - 1);
    setOnes(9);
    setMessage({ pic: <><Qty n={1} of="ten" /> <span className="q-op">→</span> <Qty n={10} of="one" /></>, say: [TEN_BREAKS] });
    speak(TEN_BREAKS);
  });
  const addTen = () => act(() => { setTens(tens + 1); setMessage(null); });
  const takeTen = () => act(() => { setTens(tens - 1); setMessage(null); });

  const shownOnes = Math.min(ones, 9);
  const rows = tens > 0 ? 10 : Math.max(1, ones);
  return (
    <div className="pv">
      <Backdrop seed={3} />
      <div className="pv-scene">
        <div className={`pv-blocks${grouping ? ' grouping' : ''}`} style={{ '--rows': asCharacter ? character(Math.max(n, 1)).height : rows } as React.CSSProperties}>
          {asCharacter && n > 0 && !grouping ? (
            <NumberCharacterView character={character(n)} unit={24} />
          ) : (
            <BlocksPicture tens={tens} ones={ones} unit={24} />
          )}
        </div>
        <svg className="pv-hill" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 14 C 18 4, 34 2, 50 6 S 82 12, 100 5 L100 30 L0 30Z" fill="#C9F0D3" />
          <path d="M0 20 C 22 12, 44 14, 60 17 S 88 20, 100 14 L100 30 L0 30Z" fill="#A6E6B8" />
        </svg>
      </div>

      <div className="pv-panel">
        <div className="pv-number" aria-label={String(n)}>
          <span style={{ color: digitColour(tens, 'tens') }}>{tens || ''}</span>
          <span style={{ color: digitColour(shownOnes, 'ones') }}>{tens || shownOnes ? shownOnes : 0}</span>
        </div>
        <div className="pv-sum" aria-hidden="true">
          <Qty n={tens} of="ten" /> <span className="q-op">+</span> <Qty n={shownOnes} of="one" />
        </div>

        <div className="pv-steppers">
          <div className="stepper big">
            <button className="step-btn minus" onClick={takeTen} disabled={tens === 0 || grouping} aria-label="Take away a ten">−</button>
            <span className="step-val"><TenIcon size={58} /></span>
            <button className="step-btn plus" onClick={addTen} disabled={tens >= 9 || grouping} aria-label="Add a ten">+</button>
          </div>
          <div className="stepper big">
            <button className="step-btn minus" onClick={takeOne} disabled={n === 0 || grouping} aria-label="Take away a one">−</button>
            <span className="step-val"><OneIcon size={40} /></span>
            <button className="step-btn plus" onClick={addOne} disabled={n >= 99 || grouping} aria-label="Add a one">+</button>
          </div>
        </div>

        <div className={`pv-bubble${message ? ' show' : ''}`} aria-live="polite">
          {message && (
            <>
              <span className="pv-bubble-pic">{message.pic}</span>
              <button className="kround small" onClick={() => speak(message.say, true)}><SpeakerIcon size={22} label="Listen" /></button>
              <span className="sr-only">{message.say.join(' ')}</span>
            </>
          )}
        </div>

        <button className={`pv-char${asCharacter ? ' on' : ''}`} aria-pressed={asCharacter} onClick={() => setAsCharacter(!asCharacter)} title="Show as its character">
          <svg viewBox="0 0 20 44" width="16" height="36" aria-hidden="true">
            {RAINBOW.slice().reverse().map((c, i) => <rect key={c} x="2" y={2 + i * 5.8} width="16" height="5.8" fill={c} stroke="rgba(0,0,0,.2)" strokeWidth=".6" />)}
          </svg>
          <span className="sr-only">Show as its character</span>
        </button>
      </div>
    </div>
  );
}

