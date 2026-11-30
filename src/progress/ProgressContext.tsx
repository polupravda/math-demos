import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { newAwards, type Award } from '../awards/awards';
import { userById, type User, type UserId } from '../users/users';
import { finishRound as applyRound, markPlayed, recordFirstTry, type RoundOutcome } from './mastery';
import { clearProgress, loadActiveUser, loadProgress, saveActiveUser, saveProgress } from './storage';
import { emptyProgress, type UserProgress } from './types';

interface ProgressApi {
  user: User;
  setUser: (id: UserId) => void;
  progress: UserProgress;
  /** Records a first try at a question. Returns any awards it earned. */
  firstTry: (correct: boolean) => Award[];
  /** Records a finished round of a block. */
  finishRound: (concept: string, block: string, score: number, bonusRedeemed: boolean) => RoundOutcome & { awards: Award[] };
  /** Records that the player used a concept's playground. */
  played: (concept: string) => void;
  /** Wipes the current player's progress and awards. */
  reset: () => void;
  /** Awards waiting to be celebrated on screen, oldest first. */
  celebrations: Award[];
  /** Removes an award from the celebration queue once it has been shown. */
  dismissCelebration: (id: string) => void;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<UserId>(loadActiveUser);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress(userId));
  const [celebrations, setCelebrations] = useState<Award[]>([]);
  // The latest progress, so actions called in a row (an answer, then the end of a round) build on each other.
  const latest = useRef(progress);
  const userRef = useRef(userId);

  const commit = useCallback((next: UserProgress) => {
    const earned = newAwards(next);
    if (earned.length) {
      const at = new Date().toISOString();
      next = { ...next, awards: { ...next.awards, ...Object.fromEntries(earned.map((a) => [a.id, at])) } };
      setCelebrations((q) => [...q, ...earned]);
    }
    latest.current = next;
    setProgress(next);
    saveProgress(userRef.current, next);
    return earned;
  }, []);

  const dismissCelebration = useCallback((id: string) => setCelebrations((q) => q.filter((a) => a.id !== id)), []);

  const setUser = useCallback((id: UserId) => {
    if (id === userRef.current) return;
    userRef.current = id;
    saveActiveUser(id);
    setUserId(id);
    const p = loadProgress(id);
    latest.current = p;
    setProgress(p);
    setCelebrations([]);
  }, []);

  // Keep the stored copy in step if another tab changes it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.endsWith(`:progress:${userRef.current}`)) {
        const p = loadProgress(userRef.current);
        latest.current = p;
        setProgress(p);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const api = useMemo<ProgressApi>(() => ({
    user: userById(userId),
    setUser,
    progress,
    firstTry: (correct) => commit(recordFirstTry(latest.current, correct)),
    finishRound: (concept, block, score, bonus) => {
      const outcome = applyRound(latest.current, concept, block, score, bonus);
      const awards = commit(outcome.progress);
      return { ...outcome, progress: latest.current, awards };
    },
    played: (concept) => { if (!latest.current.concepts[concept]?.played) commit(markPlayed(latest.current, concept)); },
    reset: () => {
      clearProgress(userRef.current);
      const p = emptyProgress();
      latest.current = p;
      setProgress(p);
      setCelebrations([]);
    },
    celebrations,
    dismissCelebration,
  }), [userId, setUser, progress, commit, celebrations, dismissCelebration]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const api = useContext(Ctx);
  if (!api) throw new Error('useProgress needs a <ProgressProvider> above it');
  return api;
}
