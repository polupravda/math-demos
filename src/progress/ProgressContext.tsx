import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { newAwards, settleAwards, type Award } from '../awards/awards';
import { userById, type User, type UserId } from '../users/users';
import { finishRound as applyRound, markPlayed, markSeen, recordTask, type RoundOutcome } from './mastery';
import { clearProgress, loadActiveUser, loadProgress, saveActiveUser, saveProgress } from './storage';
import { emptyProgress, type UserProgress } from './types';

interface ProgressApi {
  user: User;
  setUser: (id: UserId) => void;
  progress: UserProgress;
  /** Records the first try at the task in `slot` of a level. Never earns an award. */
  recordTask: (concept: string, block: string, slot: number, right: boolean) => void;
  /**
   * Records a finished round of a level; `checked` is the slots solved in this sitting (for a check of a complete
   * level). This is the only place awards are earned.
   */
  finishRound: (concept: string, block: string, checked: number[]) => RoundOutcome & { awards: Award[] };
  /** Records that the player watched a concept's explainer. */
  played: (concept: string) => void;
  /** A later explainer of a concept has been started. */
  watched: (concept: string, id: string) => void;
  /** Wipes the current player's progress and awards. */
  reset: () => void;
  /** Wipes a player's progress and awards (the parent overview does this for a child). */
  resetUser: (id: UserId) => void;
  /** The parent's mode: every level is open, and nothing is celebrated. */
  isParent: boolean;
  /** Topic medals waiting to be celebrated on screen, oldest first. (Level badges are shown at the end of the round.) */
  celebrations: Award[];
  /** Removes an award from the celebration queue once it has been shown. */
  dismissCelebration: (id: string) => void;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<UserId>(loadActiveUser);
  const [progress, setProgress] = useState<UserProgress>(() => settleAwards(loadProgress(userId)));
  const [celebrations, setCelebrations] = useState<Award[]>([]);
  // The latest progress, so actions called in a row (an answer, then the end of a round) build on each other.
  const latest = useRef(progress);
  const userRef = useRef(userId);

  /** Saves progress. Only `award: true` (the end of a round) looks for newly earned awards. */
  const commit = useCallback((next: UserProgress, award = false) => {
    const earned = award ? newAwards(next) : [];
    if (earned.length) {
      const at = new Date().toISOString();
      next = { ...next, awards: { ...next.awards, ...Object.fromEntries(earned.map((a) => [a.id, at])) } };
      const medals = earned.filter((a) => a.kind === 'topic');
      // The parent reviewing levels doesn't need a celebration.
      if (medals.length && !userById(userRef.current).parent) setCelebrations((q) => [...q, ...medals]);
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
    const p = settleAwards(loadProgress(id));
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
    recordTask: (concept, block, slot, right) => { commit(recordTask(latest.current, concept, block, slot, right)); },
    finishRound: (concept, block, checked) => {
      const outcome = applyRound(latest.current, concept, block, checked);
      const awards = commit(outcome.progress, true);
      return { ...outcome, progress: latest.current, awards };
    },
    played: (concept) => { if (!latest.current.concepts[concept]?.played) commit(markPlayed(latest.current, concept)); },
    watched: (concept, id) => { if (!latest.current.concepts[concept]?.seen?.includes(id)) commit(markSeen(latest.current, concept, id)); },
    reset: () => {
      clearProgress(userRef.current);
      const p = emptyProgress();
      latest.current = p;
      setProgress(p);
      setCelebrations([]);
    },
    resetUser: (id) => {
      clearProgress(id);
      if (id === userRef.current) {
        const p = emptyProgress();
        latest.current = p;
        setProgress(p);
        setCelebrations([]);
      }
    },
    isParent: !!userById(userId).parent,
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
