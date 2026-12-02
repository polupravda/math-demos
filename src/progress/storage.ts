import type { UserId } from '../users/users';
import { emptyProgress, type BlockProgress, type UserProgress } from './types';

interface V1Block { level: number; rounds?: number; firstReached?: Record<string, string> }
interface V1 { concepts?: Record<string, { played?: boolean; blocks?: Record<string, V1Block> }> }

/**
 * Progress saved before the awards redesign (2026-12-01) had Khan Academy levels per block. A Proficient block
 * (all right) counts as complete, a Mastered one as mastered; anything less starts again, because the old data
 * doesn't say which tasks were right. Old awards (streaks, points…) are dropped; the new ones are worked out again
 * from the levels the next time progress changes.
 */
function fromVersion1(old: V1): UserProgress {
  const now = new Date().toISOString();
  const p = emptyProgress();
  for (const [name, c] of Object.entries(old.concepts ?? {})) {
    const blocks: Record<string, BlockProgress> = {};
    for (const [id, b] of Object.entries(c.blocks ?? {})) {
      const done = b.level >= 3;
      blocks[id] = {
        solved: done ? [0, 1, 2, 3, 4] : [],
        rounds: b.rounds ?? 0,
        completedAt: done ? b.firstReached?.['3'] ?? now : undefined,
        masteredAt: b.level === 4 ? b.firstReached?.['4'] ?? now : undefined,
      };
    }
    p.concepts[name] = { played: c.played, blocks };
  }
  return p;
}

/**
 * Progress lives in this browser's local storage, one entry per player. Storage can be unavailable
 * (private windows, blocked site data), so every read and write is guarded and the app works without it,
 * just without remembering anything.
 */
// The app's old name (it is KitPeak now). Keep it: a new prefix would lose every child's saved progress.
const PREFIX = 'moving-maths';
const progressKey = (id: UserId) => `${PREFIX}:progress:${id}`;
const USER_KEY = `${PREFIX}:user`;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable or full: keep going without saving */
  }
}

export function loadProgress(id: UserId): UserProgress {
  const raw = read(progressKey(id));
  if (!raw) return emptyProgress();
  try {
    const p = JSON.parse(raw);
    if (p?.version === 1) return fromVersion1(p);
    if (p?.version !== 2) return emptyProgress();
    return { ...emptyProgress(), ...p };
  } catch {
    return emptyProgress();
  }
}

export const saveProgress = (id: UserId, p: UserProgress) => write(progressKey(id), JSON.stringify(p));
export const clearProgress = (id: UserId) => write(progressKey(id), null);

export function loadActiveUser(): UserId {
  const id = read(USER_KEY);
  return id === 'hedgehog' || id === 'parent' ? id : 'cat';
}
export const saveActiveUser = (id: UserId) => write(USER_KEY, id);
