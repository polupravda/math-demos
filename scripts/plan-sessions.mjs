/**
 * Plans the sessions (learning days): npm run plan:sessions
 *
 * Reads every built chapter's explainers and levels with their duration points, fills sessions of about half the
 * points of "Number line and hundred square" in teaching order (an explainer stays with the level after it; a new
 * chapter starts on a new day when the day is already half full), gives every session from the second on a review of
 * two levels learnt in earlier sessions (the longest ago not yet revised first: the spiral), and writes
 * src/sessions/plan.ts (the data the app uses) and docs/sessions.md (the plan to read). See "Sessions" in
 * docs/design-decisions.md. Run it after adding or changing levels, explainers or points.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const root = new URL('../', import.meta.url).pathname.replace(/\/$/, '');
const vite = await createServer({ root, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { concepts } = await vite.ssrLoadModule('/src/concepts/registry.ts');
const explainerPoints = (steps) => Math.max(2, Math.round(steps / 3));
const sum = (a) => a.reduce((x, y) => x + y, 0);

// every item in teaching order; chapters made for some players only (`players` in the registry) are planned apart
const allItems = [];
const totals = {};
for (const c of concepts.filter((c) => c.load)) {
  const mod = (await c.load()).default ?? (await c.load());
  const m = mod.blocks ? mod : (await vite.ssrLoadModule(`/src/concepts/${c.name}/index.ts`)).default;
  let t = 0;
  const intro = { kind: 'explainer', concept: c.name, id: 'intro', title: `${c.title}: first explainer`, points: explainerPoints(m.narration?.length ?? 6) };
  allItems.push(intro); t += intro.points;
  for (const b of m.blocks) {
    const x = m.explainers?.find((e) => e.before === b.id);
    if (x) { const it = { kind: 'explainer', concept: c.name, id: x.id, title: x.title, points: explainerPoints(x.narration.length) }; allItems.push(it); t += it.points; }
    const it = { kind: 'level', concept: c.name, id: b.id, title: b.title, points: sum(b.points), logic: !!b.logic, stretch: !!b.stretch };
    allItems.push(it); t += it.points;
  }
  totals[c.name] = t;
}
const playersOf = Object.fromEntries(concepts.map((c) => [c.name, c.players ?? null]));
const items = allItems.filter((it) => !playersOf[it.concept]);
const BUDGET = Math.round(totals['number-line'] / 2);
// a player's own set is for a child who finds the main path hard: shorter days, about two thirds of a session
const PLAYER_BUDGET = Math.round(BUDGET * 2 / 3);
const REVIEW = 8; // a review level of five tasks from earlier levels, about this many points

// levels that can be revised: not hands-on pairs (their second task needs the first), not starters, not mixed rounds or stretches
const NOT_REVIEWED = new Set(['place-value/regroup', 'number-line/make', 'part-whole/split', 'part-whole/turn', 'part-whole/cut', 'crossing-ten/fill', 'crossing-ten/back',
  'crossing-ten/near', 'within-100/fill', 'within-100/back', 'mixed-1/mixed',
  'groups/make', 'groups/turn', 'groups/share', 'money/swap', 'length/line-up', 'hedgehog-20/mixed']);
const reviewable = (it) => it.kind === 'level' && !it.stretch && !/start$/.test(it.id) && !NOT_REVIEWED.has(`${it.concept}/${it.id}`);

function plan(items, budget) {
  // fill sessions: an explainer stays with the level after it
  const bundles = [];
  for (let i = 0; i < items.length; i++) {
    if (items[i].kind === 'explainer' && items[i + 1]?.kind === 'level') { bundles.push([items[i], items[i + 1]]); i++; }
    else bundles.push([items[i]]);
  }
  const sessions = [];
  let cur = null;
  const open = () => { cur = { items: [], points: sessions.length ? REVIEW : 0 }; sessions.push(cur); };
  open();
  for (const b of bundles) {
    const p = sum(b.map((x) => x.points));
    // a new chapter starts on a new day when this one is already half full
    const newChapter = b[0].kind === 'explainer' && b[0].id === 'intro';
    if (cur.items.length && ((cur.points + p > budget * 1.1 && cur.points >= budget * 0.55) || (newChapter && cur.points >= budget * 0.5))) open();
    cur.items.push(...b); cur.points += p;
  }
  // a tiny last day (under 40% of a session) joins the day before it
  const tail = sessions[sessions.length - 1];
  if (sessions.length > 1 && tail.points < budget * 0.4) { sessions.pop(); const prev = sessions[sessions.length - 1]; prev.items.push(...tail.items); prev.points += tail.points - REVIEW; }
  // reviews: from the second session on, two earlier levels, the longest ago not yet revised first (spaced), from different sessions where possible
  const learntAt = new Map();
  sessions.forEach((s, n) => s.items.filter(reviewable).forEach((it) => learntAt.set(`${it.concept}/${it.id}`, n)));
  const revised = new Map(); // key -> last session revised
  sessions.forEach((s, n) => {
    if (n === 0) return;
    const pool = [...learntAt.entries()].filter(([, at]) => at < n).map(([k, at]) => ({ k, at, last: revised.get(k) ?? at }));
    pool.sort((a, b) => (a.last - b.last) || (a.at - b.at));
    const pick = [];
    for (const p of pool) { if (pick.length === 2) break; if (pick.some((q) => learntAt.get(q) === p.at) && pool.some((o) => !pick.includes(o.k) && learntAt.get(o.k) !== p.at && o !== p)) continue; pick.push(p.k); }
    for (const p of pool) { if (pick.length === 2) break; if (!pick.includes(p.k)) pick.push(p.k); }
    pick.forEach((k) => revised.set(k, n));
    s.review = pick.map((k) => { const [concept, id] = k.split('/'); return { concept, id }; });
  });
  return sessions;
}

const NAMES = ['Glob', 'Blip', 'Tomboo', 'Zork', 'Fizzle', 'Wobbo', 'Plink', 'Gloop', 'Snorp', 'Quibble', 'Bloop', 'Zizi', 'Muffo', 'Trundle', 'Pib', 'Yumbo', 'Kribbit', 'Noodle', 'Flonk', 'Sprock', 'Wuzzle', 'Borp', 'Tiki', 'Mumble', 'Zazoo', 'Pom', 'Grubbo', 'Ozzle', 'Fibble', 'Splodge'];
// a player's days get names and aliens of their own, so they don't look like the shared days
const PLAYER_NAMES = ['Pricklo', 'Bumble', 'Snuffle', 'Twiggo', 'Moss', 'Acorn', 'Puddle', 'Thistle', 'Burrow', 'Conker'];
const titleOf = (concept, id) => allItems.find((x) => x.kind === 'level' && x.concept === concept && x.id === id)?.title ?? id;
const toOut = (sessions, player) => sessions.map((s, n) => ({
  n: n + 1,
  ...(player ? { player } : {}),
  name: player ? PLAYER_NAMES[n % PLAYER_NAMES.length] : NAMES[n % NAMES.length],
  seed: player ? 500 + n * 41 : 11 + n * 37,
  points: s.points,
  review: s.review ?? [],
  items: s.items.map((x) => ({ kind: x.kind, concept: x.concept, id: x.id, points: x.points })),
  learnt: s.items.filter((x) => x.kind === 'level').map((x) => x.title),
}));
const out = toOut(plan(items, BUDGET));
const players = [...new Set(concepts.flatMap((c) => (c.load && c.players) || []))];
const playerOut = players.flatMap((pl) => toOut(plan(allItems.filter((it) => playersOf[it.concept]?.includes(pl)), PLAYER_BUDGET), pl));
console.log('totals', totals, 'budget', BUDGET, 'player budget', PLAYER_BUDGET);
for (const s of [...playerOut, ...out]) console.log(`${s.player ? `${s.player} ` : ''}Day ${s.n} ${s.name}: ${s.points} pts | review ${s.review.map((r) => titleOf(r.concept, r.id)).join(' + ') || '—'} | ${s.items.map((x) => (x.kind === 'explainer' ? '▶' : '') + (x.kind === 'explainer' ? `${x.concept}:${x.id}` : titleOf(x.concept, x.id))).join(' · ')}`);

const ts = `/*
 * The plan of sessions (learning days), computed from the chapters' duration points by the planning script and kept
 * here as data (see docs/sessions.md and "Sessions" in docs/design-decisions.md). Don't edit by hand: change a
 * chapter's points or levels and plan again. A session is about ${BUDGET} points (half of Number line and hundred square,
 * ${totals['number-line']} points). From the second session on, each starts with a review of two levels learnt in earlier
 * sessions, the longest ago not yet revised first (the spiral).
 */
export interface SessionItem { kind: 'explainer' | 'level'; concept: string; id: string; points: number }
export interface Session {
  n: number;
  /** A day of a set made for one player (\`players\` in the registry); left out for the shared days. */
  player?: string;
  /** The alien's name, shown on the session's card. */
  name: string;
  /** Draws the session's alien (src/sessions/Alien.tsx). */
  seed: number;
  points: number;
  /** Levels learnt in earlier sessions, revised at the start of this one. */
  review: { concept: string; id: string }[];
  items: SessionItem[];
  /** What the child learns in this session (its levels), for the next sessions' reviews and for grown-ups. */
  learnt: string[];
}

export const SESSION_BUDGET = ${BUDGET};
export const REVIEW_POINTS = ${REVIEW};
/** A player's own days are shorter: about two thirds of a session. */
export const PLAYER_SESSION_BUDGET = ${PLAYER_BUDGET};

export const SESSIONS: Session[] = ${JSON.stringify(out, null, 2)};

/** The days of sets made for one player, numbered per player; they come before the shared days for that player. */
export const PLAYER_SESSIONS: Session[] = ${JSON.stringify(playerOut, null, 2)};
`;
writeFileSync(`${root}/src/sessions/plan.ts`, ts);
// the plan to read
const conceptTitle = Object.fromEntries(concepts.map((c) => [c.name, c.title]));
const itemTitle = (x) => (x.kind === 'explainer' ? `▶ ${allItems.find((y) => y.kind === 'explainer' && y.concept === x.concept && y.id === x.id)?.title}` : titleOf(x.concept, x.id));
let md = `# Sessions: the learning days

Generated by \`npm run plan:sessions\` from the chapters' duration points; don't edit by hand (see "Sessions" in \`docs/design-decisions.md\`).

A session (one learning day) is about **${BUDGET} points**: half of *Number line and hundred square* (${totals['number-line']} points). From the second day on, every session starts with a **review** (about ${REVIEW} points) of two levels learnt in earlier sessions, the longest ago not yet revised first, so what's learnt comes back again and again. Then come the day's explainers (▶) and levels, in teaching order.

**Chapters in points:** ${Object.entries(totals).map(([c, t]) => `${conceptTitle[c]} ${t}`).join(' · ')}.

Sets made for one player (\`players\` in the registry) aren't in the shared days: each gets days of its own, of about **${PLAYER_BUDGET} points**, listed at the end and shown to that player before the shared days.

`;
const playerName = (p) => p[0].toUpperCase() + p.slice(1);
for (const s of [...out, ...playerOut]) {
  md += `## ${s.player ? `${playerName(s.player)}'s day` : 'Day'} ${s.n}: ${s.name} (${s.points} points)\n\n`;
  if (s.review.length) md += `**Review:** ${s.review.map((r) => `${titleOf(r.concept, r.id)} (${conceptTitle[r.concept]})`).join(' + ')}\n\n`;
  md += '| # | Explainer or level | Chapter | Points |\n| --- | --- | --- | --- |\n';
  s.items.forEach((x, k) => { md += `| ${k + 1} | ${itemTitle(x)} | ${conceptTitle[x.concept]} | ${x.points} |\n`; });
  md += `\n**Learnt:** ${s.learnt.join('; ')}.\n\n`;
}
writeFileSync(`${root}/docs/sessions.md`, md);
await vite.close(); process.exit(0);
