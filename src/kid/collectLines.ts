/**
 * Collects every line the Concepts area can say, for the recording script (scripts/voice.ts). Not used by the app.
 *
 * Exercise questions are random, so each block's generator is run again and again until a long stretch of runs
 * turns up no new sentence. With the small number ranges used, that finds every variant.
 */
import { concepts } from '../concepts/registry';
import { interfaceLines, normalise } from './lines';

const QUIET_RUNS = 20_000; // stop after this many runs in a row without a new line
const MAX_RUNS = 400_000;

export async function collectLines(): Promise<{ lines: string[]; report: string[] }> {
  const all = new Set(interfaceLines());
  const report = [`interface: ${all.size} lines`];
  for (const c of concepts) {
    if (!c.load) continue;
    const mod = await c.load();
    for (const l of mod.narration ?? []) all.add(l);
    report.push(`${c.name}/explainer: ${mod.narration?.length ?? 0} lines`);
    for (const x of mod.explainers ?? []) {
      x.narration.forEach((l) => all.add(l));
      report.push(`${c.name}/explain-${x.id}: ${x.narration.length} lines`);
    }
    for (const block of mod.blocks) {
      const found = new Set<string>();
      let quiet = 0, runs = 0;
      while (quiet < QUIET_RUNS && runs < MAX_RUNS) {
        const q = block.generate(runs % 5);
        runs++;
        const before = found.size;
        // a question told in several sentences is recorded sentence by sentence; its joined `say` is never read
        (q.speech ?? [q.say]).forEach((l) => found.add(l));
        found.add(q.explanation);
        quiet = found.size === before ? quiet + 1 : 0;
      }
      found.forEach((l) => all.add(l));
      report.push(`${c.name}/${block.id}: ${found.size} lines after ${runs} runs${runs >= MAX_RUNS ? ' (stopped at the limit: may be incomplete)' : ''}`);
    }
  }
  return { lines: [...all].map(normalise).filter(Boolean).sort(), report };
}
