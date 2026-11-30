import type { UserId } from '../users/users';
import { emptyProgress, type UserProgress } from './types';

/**
 * Progress lives in this browser's local storage, one entry per player. Storage can be unavailable
 * (private windows, blocked site data), so every read and write is guarded and the app works without it,
 * just without remembering anything.
 */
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
    const p = JSON.parse(raw) as UserProgress;
    if (p?.version !== 1) return emptyProgress();
    return { ...emptyProgress(), ...p };
  } catch {
    return emptyProgress();
  }
}

export const saveProgress = (id: UserId, p: UserProgress) => write(progressKey(id), JSON.stringify(p));
export const clearProgress = (id: UserId) => write(progressKey(id), null);

export function loadActiveUser(): UserId {
  const id = read(USER_KEY);
  return id === 'hedgehog' ? 'hedgehog' : 'cat';
}
export const saveActiveUser = (id: UserId) => write(USER_KEY, id);
