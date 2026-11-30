import { useEffect, useMemo, useRef, useState } from 'react';
import type { Award } from '../awards/awards';
import { confetti } from '../awards/confetti';
import type { Concept } from '../concepts/registry';
import { ArrowIcon, BulbIcon, RetryIcon, SpeakerIcon, StarIcon } from '../kid/icons';
import { prepare, sfx, speak } from '../kid/sound';

const PRAISE = ['Yes!', 'Great!', 'Super!', 'Brilliant!', 'Well done!', 'Wow!'];
import { ROUND_SIZE, blockProgress, masteryOpensAt, type RoundOutcome } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import UserIcon from '../users/UserIcon';
import AnswerArea, { initialValue, isCorrect, isReady, solutionValue, type AnswerValue } from './AnswerArea';
import RoundSummary from './RoundSummary';
import type { ExerciseBlock, Question } from './types';


function uniqueQuestion(block: ExerciseBlock, i: number, used: Set<string>): Question {
  for (let tries = 0; tries < 40; tries++) {
    const q = block.generate(i);
    if (!used.has(q.key)) {
      used.add(q.key);
      return q;
    }
  }
  return block.generate(i);
}

type Status = 'answering' | 'right' | 'wrong' | 'revealed';
type Result = 'right' | 'missed';

interface Props {
  concept: Concept;
  block: ExerciseBlock;
  /** The next block's address, if there is one and it's open after this round. */
  nextHref: (progressAfter: RoundOutcome['progress']) => string | null;
}

/**
 * One round of a block: ROUND_SIZE fresh questions, then a bonus question if exactly one was missed.
 * Only the first try at each question counts (see progress/mastery.ts).
 *
 * Built for children who can't read well: each question is read aloud when it appears (and again with the
 * speaker button), answers are typed into a focused answer field, and only quiz questions are picked
 * from buttons. Feedback is a sound, a colour and a picture, with only a word or two, in a speech bubble over the
 * main button in the bottom-right corner, so it's where the child is already looking. "Next" checks the answer,
 * then moves on; after a wrong answer it becomes "Try again".
 */
export default function ExerciseRunner({ concept, block, nextHref }: Props) {
  const { firstTry, finishRound, progress, user } = useProgress();
  const [roundId, setRoundId] = useState(0);
  const used = useRef(new Set<string>());
  const round = useMemo(() => {
    used.current = new Set();
    return Array.from({ length: ROUND_SIZE }, (_, i) => uniqueQuestion(block, i, used.current));
  }, [block, roundId]);

  const [index, setIndex] = useState(0);
  const [bonus, setBonus] = useState<Question | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [bonusResult, setBonusResult] = useState<Result | null>(null);
  const [value, setValue] = useState<AnswerValue>(() => initialValue(round[0].answer));
  const [status, setStatus] = useState<Status>('answering');
  const [tried, setTried] = useState(false);
  const [outcome, setOutcome] = useState<(RoundOutcome & { score: number; bonusRedeemed: boolean }) | null>(null);
  const [praise, setPraise] = useState(PRAISE[0]);
  const mainRef = useRef<HTMLButtonElement>(null);
  const roundAwards = useRef<Award[]>([]);

  const q = bonus ?? round[index];
  const before = blockProgress(progress, concept.name, block.id);
  const masteryCheck = before.level === 3 && !masteryOpensAt(before);

  // Read each new question aloud, then get its explanation ready in case it's needed.
  useEffect(() => {
    if (!outcome) speak(q.say);
    prepare([q.explanation]);
  }, [q, bonus, outcome]);
  // Make the whole round's narration while the child works, so each question is read without a wait.
  useEffect(() => { prepare(round.map((x) => x.say)); }, [round]);

  // In development, expose the current answer so automated tests can play through a round.
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __mm?: unknown }).__mm = { kind: q.answer.kind, solution: solutionValue(q.answer) };
  }, [q]);

  const startQuestion = (next: Question) => {
    setValue(initialValue(next.answer));
    setStatus('answering');
    setTried(false);
  };

  function check() {
    if (!isReady(q.answer, value)) return;
    const right = isCorrect(q.answer, value);
    const firstTime = !tried;
    if (firstTime) {
      setTried(true);
      roundAwards.current.push(...firstTry(right));
      if (bonus) setBonusResult(right ? 'right' : 'missed');
      else setResults((r) => [...r, right ? 'right' : 'missed']);
    }
    if (right) {
      const word = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      setPraise(word);
      setStatus('right');
      sfx('right');
      const r = mainRef.current?.getBoundingClientRect();
      if (r) confetti({ x: r.left + r.width / 2, y: r.top, pieces: firstTime ? 40 : 16, power: 0.9 });
    } else {
      setStatus('wrong');
      sfx('wrong');
    }
  }

  function advance() {
    if (bonus) return finish(ROUND_SIZE - 1, bonusResult === 'right');
    if (index < ROUND_SIZE - 1) {
      setIndex(index + 1);
      return startQuestion(round[index + 1]);
    }
    const score = results.filter((r) => r === 'right').length;
    if (score === ROUND_SIZE - 1) {
      const b = uniqueQuestion(block, ROUND_SIZE - 1, used.current);
      setBonus(b);
      return startQuestion(b);
    }
    finish(score, false);
  }

  function finish(score: number, bonusRedeemed: boolean) {
    const o = finishRound(concept.name, block.id, score, bonusRedeemed);
    roundAwards.current.push(...o.awards);
    setOutcome({ ...o, score, bonusRedeemed });
    if (o.to > o.from) {
      sfx('levelup');
      confetti({ cannons: true, pieces: 70 + 30 * o.to, power: 1.2 + o.to * 0.35 });
    }
  }

  function again() {
    setRoundId((n) => n + 1);
    setIndex(0);
    setBonus(null);
    setResults([]);
    setBonusResult(null);
    setOutcome(null);
    roundAwards.current = [];
    setStatus('answering');
    setTried(false);
  }
  // A fresh round: start on its first question.
  useEffect(() => { setValue(initialValue(round[0].answer)); }, [round]);

  function onMain() {
    if (status === 'answering') check();
    else if (status === 'wrong') { sfx('tap'); setStatus('answering'); }
    else advance();
  }

  function showMe() {
    setValue(solutionValue(q.answer));
    setStatus('revealed');
    speak(q.explanation);
  }

  const onChange = (v: AnswerValue) => {
    setValue(v);
    if (status === 'wrong') setStatus('answering'); // changing the answer clears the feedback
  };

  // After checking, move the focus to the main button, so Enter keeps going; bring an explanation into view.
  useEffect(() => {
    if (status !== 'answering') mainRef.current?.focus({ preventScroll: true });
    if (status === 'revealed') document.querySelector('.ex-explain')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [status]);

  if (outcome) {
    return <RoundSummary concept={concept} block={block} outcome={outcome} earned={roundAwards.current} onAgain={again} nextHref={nextHref(outcome.progress)} />;
  }

  const verdict = status === 'right' ? 'right' : status === 'wrong' ? 'wrong' : null;
  return (
    <section className="ex" aria-label={block.title}>
      {/* The whole screen is the canvas: no card around the task and no bar under it; Next sits in its corner. */}
      <div className="ex-canvas">
        <div className="ex-top">
          {masteryCheck && <span className="ex-crown" title="Mastery check">👑</span>}
          <ol className="ex-dots" aria-label={`Question ${bonus ? 'bonus' : index + 1} of ${ROUND_SIZE}`}>
            {Array.from({ length: ROUND_SIZE }, (_, i) => (
              <li key={i} className={`dot ${results[i] ?? (i === index && !bonus ? 'current' : '')}`}>
                {results[i] === 'right' && <StarIcon size={22} />}
              </li>
            ))}
            {bonus && <li className={`dot bonus ${bonusResult ?? 'current'}`}><StarIcon size={26} on={bonusResult !== 'missed'} /></li>}
          </ol>
        </div>

        <div className="ex-task" key={q.key}>
          {bonus && <span className="ex-bonus-tag"><StarIcon size={20} /> Bonus</span>}
          <div className="ex-q">
            <button className="kround speak" onClick={() => speak(q.say, true)}><SpeakerIcon size={30} label="Listen to the question" /></button>
            <p className="ex-prompt">{q.prompt}</p>
            <span className="sr-only">{q.say}</span>
          </div>
          <div className={`ex-work${q.visual ? ' has-visual' : ''}`}>
            {q.visual && <div className="ex-visual">{q.visual}</div>}
            <div className="ex-answer">
              <AnswerArea answer={q.answer} value={value} onChange={onChange} onSubmit={onMain} disabled={status === 'right' || status === 'revealed'} verdict={verdict} />
            </div>
          </div>
          {status === 'revealed' && (
            <div className="ex-explain">
              <BulbIcon size={34} />
              <p>{q.explanation}</p>
              <button className="kround small" onClick={() => speak(q.explanation, true)}><SpeakerIcon size={22} label="Listen" /></button>
            </div>
          )}
        </div>
      </div>

      <div className="ex-next">
        {/* Feedback pops up over the Next button, like Khan Academy's, so it's seen straight away. */}
        <div aria-live="polite">
          {status === 'right' && (
            <div className="ex-pop right">
              <span className="fb-avatar" style={{ background: user.colour }}><UserIcon id={user.id} size={36} /></span>
              <StarIcon size={38} className="fb-star" />
              <b className="fb-word">{praise}</b>
            </div>
          )}
          {status === 'wrong' && (
            <div className="ex-pop wrong">
              <span className="fb-retry"><RetryIcon size={24} /></span>
              <b className="fb-word soft">Not yet</b>
              <button className="btn-hint" onClick={showMe}><BulbIcon size={26} /><span>Show me</span></button>
            </div>
          )}
          {status === 'revealed' && (
            <div className="ex-pop revealed">
              <BulbIcon size={34} />
              <b className="fb-word soft">Now you know!</b>
            </div>
          )}
        </div>
        <button ref={mainRef} className="btn-next" onClick={onMain} disabled={status === 'answering' && !isReady(q.answer, value)}>
          {status === 'wrong' ? <><RetryIcon size={24} /><span>Try again</span></> : <><span>Next</span><ArrowIcon size={26} /></>}
        </button>
      </div>
    </section>
  );
}
