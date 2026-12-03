import { settleAwards } from '../awards/awards';
import { concepts } from '../concepts/registry';
import { SESSIONS_CONCEPT } from '../sessions/sessions';
import type { User } from '../users/users';
import { loadProgress, saveProgress } from './storage';
import { emptyBlock, type BlockProgress, type UserProgress } from './types';

/*
 * Saving a child's progress to a file and loading it back (docs/design-decisions.md, "Progress files"): a stopgap
 * until there is a real database. A grown-up downloads the file after a day's practice and keeps it; on any day, on
 * any device, uploading it brings the progress back.
 *
 * The file describes itself, so it can be mapped onto a later version of the app even if level ids or the saved
 * format change: besides the raw saved progress it lists every level by its chapter's and its own title, with what was
 * done. Loading prefers the raw progress (same format: copied as it is); for a level whose id the app no longer knows,
 * it looks for a level with the same chapter and level titles.
 *
 * Loading merges with what's already on the device and never takes anything away: tasks solved on either side stay
 * solved, the earliest completion and mastery dates are kept, explainers watched on either side stay watched.
 */

export const FILE_KIND = 'kitpeak-progress';
export const FILE_FORMAT = 1;

interface LevelRecord {
  chapter: string;
  level: string;
  solved: number[];
  completedAt?: string;
  masteredAt?: string;
}

export interface ProgressFile {
  kind: typeof FILE_KIND;
  format: number;
  exportedAt: string;
  player: { id: string; name: string };
  /** The saved progress exactly as the app keeps it (its own `version` says which format). */
  progress: UserProgress;
  /** Every level with progress, by "concept/level" id, with titles so it can be matched by name later. */
  levels: Record<string, LevelRecord>;
}

const allConcepts = () => [...concepts, SESSIONS_CONCEPT];
const titleOf = (concept: string, block: string) => {
  const c = allConcepts().find((x) => x.name === concept);
  return { chapter: c?.title ?? concept, level: c?.blocks.find((b) => b.id === block)?.title ?? block };
};

/** The file for a child's progress on this device. */
export function exportProgress(user: User): ProgressFile {
  const progress = loadProgress(user.id);
  const levels: Record<string, LevelRecord> = {};
  for (const [concept, cp] of Object.entries(progress.concepts)) {
    for (const [block, bp] of Object.entries(cp.blocks)) {
      if (!bp.solved.length && !bp.completedAt) continue;
      levels[`${concept}/${block}`] = { ...titleOf(concept, block), solved: bp.solved, completedAt: bp.completedAt, masteredAt: bp.masteredAt };
    }
  }
  return { kind: FILE_KIND, format: FILE_FORMAT, exportedAt: new Date().toISOString(), player: { id: user.id, name: user.name }, progress, levels };
}

/** Downloads the file, named after the child and the day: kitpeak-cat-2026-12-03.json. */
export function downloadProgress(user: User) {
  const file = exportProgress(user);
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `kitpeak-${user.id}-${file.exportedAt.slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const earliest = (a?: string, b?: string) => (a && b ? (a < b ? a : b) : a ?? b);

function mergeBlock(a: BlockProgress, b: BlockProgress): BlockProgress {
  return {
    solved: [...new Set([...a.solved, ...b.solved])].sort(),
    rounds: Math.max(a.rounds, b.rounds),
    completedAt: earliest(a.completedAt, b.completedAt),
    masteredAt: earliest(a.masteredAt, b.masteredAt),
  };
}

/** Where a level of the file goes in this version of the app: the same id if it's known, else a level with the same titles. */
function placeOf(key: string, rec: LevelRecord | undefined): [string, string] | null {
  const [concept, block] = key.split('/');
  const known = allConcepts().find((c) => c.name === concept)?.blocks.some((b) => b.id === block);
  if (known) return [concept, block];
  if (!rec) return null;
  for (const c of allConcepts()) {
    if (c.title !== rec.chapter) continue;
    const b = c.blocks.find((x) => x.title === rec.level);
    if (b) return [c.name, b.id];
  }
  return null;
}

export interface ImportReport { levels: number; newlyComplete: number; unmatched: string[]; player: string }

/** Merges a progress file into a child's progress on this device. Throws if the file isn't a progress file. */
export function importProgress(user: User, text: string): ImportReport {
  let file: ProgressFile;
  try { file = JSON.parse(text); } catch { throw new Error('This file isn’t a progress file (it isn’t JSON).'); }
  if (file?.kind !== FILE_KIND || !file.progress) throw new Error('This file isn’t a KitPeak progress file.');
  const here = loadProgress(user.id);
  const before = new Set(Object.entries(here.concepts).flatMap(([c, cp]) => Object.entries(cp.blocks).filter(([, b]) => b.completedAt).map(([b]) => `${c}/${b}`)));
  const next: UserProgress = structuredClone(here);
  const unmatched: string[] = [];
  let levels = 0;
  // every level in the file: the raw progress first (it has rounds and every level), the readable list for titles
  const keys = new Set([...Object.entries(file.progress.concepts ?? {}).flatMap(([c, cp]) => Object.keys(cp.blocks ?? {}).map((b) => `${c}/${b}`)), ...Object.keys(file.levels ?? {})]);
  for (const key of keys) {
    const [fc, fb] = key.split('/');
    const raw = file.progress.concepts?.[fc]?.blocks?.[fb];
    const rec = file.levels?.[key];
    const incoming: BlockProgress = raw ?? { ...emptyBlock(), solved: rec?.solved ?? [], completedAt: rec?.completedAt, masteredAt: rec?.masteredAt };
    if (!incoming.solved.length && !incoming.completedAt) continue;
    const place = placeOf(key, rec);
    if (!place) { unmatched.push(rec ? `${rec.chapter}: ${rec.level}` : key); continue; }
    const [c, b] = place;
    next.concepts[c] ??= { blocks: {} };
    next.concepts[c].blocks[b] = mergeBlock(next.concepts[c].blocks[b] ?? emptyBlock(), incoming);
    levels++;
  }
  // explainers watched, and awards already earned
  for (const [c, cp] of Object.entries(file.progress.concepts ?? {})) {
    if (!allConcepts().some((x) => x.name === c)) continue;
    next.concepts[c] ??= { blocks: {} };
    if (cp.played) next.concepts[c].played = true;
    if (cp.seen?.length) next.concepts[c].seen = [...new Set([...(next.concepts[c].seen ?? []), ...cp.seen])];
  }
  for (const [id, at] of Object.entries(file.progress.awards ?? {})) next.awards[id] = earliest(next.awards[id], at) as string;
  const settled = settleAwards(next);
  saveProgress(user.id, settled);
  const after = Object.entries(settled.concepts).flatMap(([c, cp]) => Object.entries(cp.blocks).filter(([, bp]) => bp.completedAt).map(([b]) => `${c}/${b}`));
  return { levels, newlyComplete: after.filter((k) => !before.has(k)).length, unmatched, player: file.player?.name ?? '' };
}
