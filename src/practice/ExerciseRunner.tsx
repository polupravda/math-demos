import { useEffect, useMemo, useRef, useState } from 'react';
import { confetti } from '../awards/confetti';
import type { Concept } from '../concepts/registry';
import { ArrowIcon, BulbIcon, CheckIcon, RetryIcon, SpeakerIcon, StarIcon } from '../kid/icons';
import { prepare, sfx, speak, speakOnOpen } from '../kid/sound';
import { ROUND_SIZE, blockProgress, canReview, isComplete, unsolved, type RoundOutcome } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import type { Award } from '../awards/awards';
import UserIcon from '../users/UserIcon';
import AnswerArea, { initialValue, isCorrect, isReady, solutionValue, type AnswerValue } from './AnswerArea';
import RoundSummary, { type SlotResult } from './RoundSummary';
import { exampleOf, makeTasks } from './round';
import type { ExerciseBlock, Question } from './types';

/** What is read aloud for a question: its sentences one by one, or its one line. */
export const spoken = (q: Question): string[] => q.speech ?? [q.say];

const PRAISE = ['Yes!', 'Great!', 'Super!', 'Brilliant!', 'Well done!', 'Wow!'];
const ALL_SLOTS = Array.from({ length: ROUND_SIZE }, (_, i) => i);

type Status = 'answering' | 'right' | 'wrong' | 'revealed';

interface Props {
  concept: Concept;
  block: ExerciseBlock;
  /** The next block's address, if there is one and it's open after this round. */
  nextHref: (progressAfter: RoundOutcome['progress']) => string | null;
}

export type Outcome = RoundOutcome & { awards: Award[]; results: SlotResult[]; review: boolean };

/**
 * One round of a level (see progress/mastery.ts). A level has ROUND_SIZE tasks; the first round asks them all, and
 * after that only the ones not yet solved right first time ("retake"), each with fresh numbers. A complete level
 * can be practised again; after a break, that practice is the check that makes it mastered.
 *
 * Built for children who can't read well: each question is read aloud when it appears (and again with the
 * speaker button), answers are typed into a focused answer field, and only quiz questions are picked
 * from buttons. Feedback is a sound, a colour and a picture, with only a word or two, in a speech bubble over the
 * main button in the bottom-right corner, so it's where the child is already looking. "Next" checks the answer,
 * then moves on; after a wrong answer it becomes "Try again".
 */
export default function ExerciseRunner({ concept, block, nextHref }: Props) {
  const { recordTask, finishRound, progress, user, isParent } = useProgress();
  const start = blockProgress(progress, concept.name, block.id);
  /** A complete level is practised (or checked) as a whole; slots solved in this sitting are kept here. */
  const [review, setReview] = useState(() => isComplete(start));
  const checked = useRef(new Set<number>());
  const seen = useRef(new Set<string>());
  const [slots, setSlots] = useState<number[]>(() => (isComplete(start) ? ALL_SLOTS : unsolved(start)));
  const [roundId, setRoundId] = useState(0);
  /** The example of the last task of the previous round, so a retake doesn't start on the same numbers. */
  const lastExample = useRef<string | null>(null);
  const round = useMemo(() => {
    const r = makeTasks(block, slots, seen.current, lastExample.current);
    if (r.length) lastExample.current = exampleOf(r[r.length - 1].q);
    return r;
  }, [block, slots, roundId]);

  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Record<number, 'right' | 'missed'>>({});
  const [value, setValue] = useState<AnswerValue>(() => (round[0] ? initialValue(round[0].q.answer) : null));
  const [status, setStatus] = useState<Status>('answering');
  const [tried, setTried] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [praise, setPraise] = useState(PRAISE[0]);
  const mainRef = useRef<HTMLButtonElement>(null);

  const task = round[index];
  const q = task?.q;
  const now = blockProgress(progress, concept.name, block.id);
  const checking = review && canReview(now);

  // Read a question aloud when it has just been opened in the window the child is using (not when the page comes
  // back later: see speakOnOpen), then get its explanation ready in case it's needed.
  useEffect(() => {
    if (!q) return;
    if (!outcome) speakOnOpen(`${concept.name}/${block.id}/${roundId}:${index}/${q.key}`, spoken(q));
    prepare([q.explanation]);
  }, [q, outcome]); // eslint-disable-line react-hooks/exhaustive-deps
  // Make the whole round's narration while the child works, so each question is read without a wait.
  useEffect(() => { prepare(round.flatMap((x) => spoken(x.q))); }, [round]);
  // Every task was already solved (the child left before the end of the last round): finish straight away, once.
  const autoFinished = useRef<unknown>(null);
  useEffect(() => {
    if (round.length || outcome || autoFinished.current === round) return;
    autoFinished.current = round;
    finish({});
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  // In development, expose the current answer so automated tests can play through a round.
  useEffect(() => {
    if (import.meta.env.DEV && q) (window as unknown as { __mm?: unknown }).__mm = { kind: q.answer.kind, solution: solutionValue(q.answer) };
  }, [q]);

  function check() {
    if (!q || !isReady(q.answer, value)) return;
    const right = isCorrect(q.answer, value);
    const firstTime = !tried;
    if (firstTime) {
      setTried(true);
      recordTask(concept.name, block.id, task.slot, right); // saves a solved task; never awards anything
      if (right) checked.current.add(task.slot);
      setResults((r) => ({ ...r, [task.slot]: right ? 'right' : 'missed' }));
    }
    if (right) {
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      setStatus('right');
      sfx('right');
      const r = mainRef.current?.getBoundingClientRect();
      if (r) confetti({ x: r.left + r.width / 2, y: r.top, pieces: firstTime ? 40 : 16, power: 0.9 });
    } else {
      setStatus('wrong');
      sfx('wrong');
    }
  }

  /**
   * The parent's mode only: go on to the next task without answering, to look through a level. Nothing is recorded for
   * the skipped task (it counts as not solved), and only in the parent's own progress.
   */
  function skip() {
    if (!tried) setResults((r) => ({ ...r, [task.slot]: r[task.slot] ?? 'missed' }));
    advance();
  }

  function advance() {
    if (index < round.length - 1) {
      const next = round[index + 1];
      setIndex(index + 1);
      setValue(initialValue(next.q.answer));
      setStatus('answering');
      setTried(false);
      return;
    }
    finish(results);
  }

  /** The end of a round: the only moment a level can become complete, and so the only moment awards are earned. */
  function finish(res: Record<number, 'right' | 'missed'>) {
    const before = blockProgress(progress, concept.name, block.id);
    const o = finishRound(concept.name, block.id, [...checked.current]);
    const after = blockProgress(o.progress, concept.name, block.id);
    const solvedNow = review ? checked.current : new Set(after.solved);
    const resultsAll: SlotResult[] = ALL_SLOTS.map((i) =>
      res[i] === 'missed' ? 'missed' : res[i] === 'right' ? 'right' : solvedNow.has(i) || (!review && before.solved.includes(i)) ? 'earlier' : 'missed');
    setOutcome({ ...o, results: resultsAll, review });
    if (o.completed || o.mastered) {
      sfx('levelup');
      confetti({ cannons: true, pieces: 140, power: 1.8 });
    }
  }

  /** Plays the given slots as a new round. */
  function playSlots(next: number[]) {
    setSlots(next);
    setRoundId((n) => n + 1);
    setIndex(0);
    setResults({});
    setOutcome(null);
    setStatus('answering');
    setTried(false);
  }
  /** Retake the tasks that weren't solved, with fresh numbers. */
  const retake = () => playSlots(outcome ? ALL_SLOTS.filter((i) => outcome.results[i] === 'missed') : []);
  /** Practise (or check) a complete level as a whole. */
  const practise = () => { checked.current = new Set(); setReview(true); playSlots([...ALL_SLOTS]); };

  // A fresh round: start on its first question.
  useEffect(() => { if (round[0]) setValue(initialValue(round[0].q.answer)); }, [round]);

  function onMain() {
    if (status === 'answering') check();
    else if (status === 'wrong') { sfx('tap'); setStatus('answering'); }
    else advance();
  }

  function showMe() {
    if (!q) return;
    setValue(solutionValue(q.answer));
    setStatus('revealed');
    speak(q.explanation);
  }

  const onChange = (v: AnswerValue) => {
    setValue(v);
    if (status === 'wrong') setStatus('answering'); // changing the answer clears the feedback
  };

  // After checking, move the focus to the main button, so Enter keeps going.
  useEffect(() => {
    if (status !== 'answering') mainRef.current?.focus({ preventScroll: true });
  }, [status]);

  if (outcome) {
    return <RoundSummary concept={concept} block={block} outcome={outcome} onRetake={retake} onPractise={practise} nextHref={nextHref(outcome.progress)} />;
  }
  if (!q) return null;

  const verdict = status === 'right' ? 'right' : status === 'wrong' ? 'wrong' : null;
  return (
    <section className="ex" aria-label={block.title}>
      {/* The whole screen is the canvas: no card around the task and no bar under it; Next sits in its corner. */}
      <div className="ex-canvas">
        <div className="ex-top">
          {/* One dot per task of the level: solved earlier (tick), solved or missed in this round, and the current one. */}
          <ol className="ex-dots" aria-label={`Task ${task.slot + 1} of ${ROUND_SIZE}${checking ? ', checking the level again' : ''}`}>
            {ALL_SLOTS.map((i) => {
              const earlier = !slots.includes(i);
              const cls = earlier ? 'earlier' : results[i] ?? (i === task.slot ? 'current' : '');
              return (
                <li key={i} className={`dot ${cls}`}>
                  {earlier ? <CheckIcon size={16} /> : results[i] === 'right' ? <StarIcon size={22} /> : <span className="dot-n">{i + 1}</span>}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="ex-task" key={q.key}>
          {/* The task in words, written next to the speaker that reads it; the picture prompt, if any, under it. */}
          <div className="ex-q">
            <button className="kround speak" onClick={() => speak(spoken(q), true)}><SpeakerIcon size={30} label="Listen to the question" /></button>
            <p className="ex-say">{q.say}</p>
            {status === 'revealed' && <span className="sr-only" aria-live="polite">{q.explanation}</span>}
          </div>
          {q.prompt && <p className="ex-prompt">{q.prompt}</p>}
          <div className={`ex-work${q.visual ? ' has-visual' : ''}`}>
            {q.visual && <div className="ex-visual">{q.visual}</div>}
            <div className="ex-answer">
              <AnswerArea answer={q.answer} value={value} onChange={onChange} onSubmit={onMain} disabled={status === 'right' || status === 'revealed'} verdict={verdict} />
            </div>
          </div>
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
              {/* The explanation is read aloud, not written on the screen; this plays it again. */}
              <button className="kround small" onClick={() => speak(q.explanation, true)}><SpeakerIcon size={22} label="Listen again" /></button>
            </div>
          )}
        </div>
        {/* the parent's mode: a plain link to the next task, beside the child's Next, to look through a level */}
        {isParent && (
          <button className="btn-skip" onClick={skip} title="Go to the next task without answering (parent’s mode)">
            Skip →
          </button>
        )}
        <button ref={mainRef} className="btn-next" onClick={onMain} disabled={status === 'answering' && !isReady(q.answer, value)}>
          {status === 'wrong' ? <><RetryIcon size={24} /><span>Try again</span></> : <><span>Next</span><ArrowIcon size={26} /></>}
        </button>
      </div>
    </section>
  );
}
