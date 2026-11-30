/**
 * The awards. Each one is a rule over a player's progress; an award is earned the first time its rule is true
 * and kept after that, even if a level later drops.
 *
 * Most awards reward getting things right (levels, streaks of first-try answers, perfect rounds), not activity,
 * so they can't be farmed by clicking. Each chapter (concept) has its own set, from the first step to mastery,
 * and each block has a badge for becoming proficient and one for mastering it.
 */
import { concepts, type Concept } from '../concepts/registry';
import { blockProgress } from '../progress/mastery';
import type { UserProgress } from '../progress/types';

export type Tier = 'bronze' | 'silver' | 'gold' | 'rainbow';
export type Glyph = 'star' | 'flame' | 'blocks' | 'flag' | 'medal' | 'crown' | 'rocket' | 'compass' | 'bolt' | 'heart' | 'target';

export interface Award {
  id: string;
  title: string;
  /** How to earn it, shown on the awards page. */
  how: string;
  glyph: Glyph;
  tier: Tier;
  /** Main colour of the badge. */
  colour: string;
  /** Chapter milestones get the big full-screen celebration. */
  big?: boolean;
  /** The chapter it belongs to, if any. */
  concept?: string;
  earned: (p: UserProgress) => boolean;
}

const BLOCK_COLOURS = ['#D21F39', '#F68D39', '#42B649', '#00BBD0', '#4E3C97', '#E20881'];

function chapterAwards(c: Concept): Award[] {
  const regular = c.blocks.filter((b) => !b.stretch);
  const stretch = c.blocks.find((b) => b.stretch);
  const level = (p: UserProgress, id: string) => blockProgress(p, c.name, id).level;
  const base = { concept: c.name, colour: c.colour };

  const perBlock = regular.flatMap((b, i): Award[] => [
    {
      ...base, id: `${c.name}/${b.id}/proficient`, title: b.title, how: `Get a block of “${b.title}” all right (or redeem one miss with the bonus question).`,
      glyph: 'blocks', tier: 'silver', colour: BLOCK_COLOURS[i % BLOCK_COLOURS.length], earned: (p) => level(p, b.id) >= 3,
    },
    {
      ...base, id: `${c.name}/${b.id}/mastered`, title: `Mastered: ${b.title}`, how: `Come back after a break and get “${b.title}” all right again.`,
      glyph: 'crown', tier: 'gold', colour: BLOCK_COLOURS[i % BLOCK_COLOURS.length], earned: (p) => level(p, b.id) === 4,
    },
  ]);

  return [
    {
      ...base, id: `${c.name}/explorer`, title: `${c.title} explorer`, how: 'Play with the playground.',
      glyph: 'compass', tier: 'bronze', earned: (p) => !!p.concepts[c.name]?.played,
    },
    {
      ...base, id: `${c.name}/first-steps`, title: 'First steps', how: `Reach Familiar in any block of ${c.title}.`,
      glyph: 'flag', tier: 'bronze', earned: (p) => c.blocks.some((b) => level(p, b.id) >= 2),
    },
    ...perBlock,
    {
      ...base, id: `${c.name}/halfway`, title: 'Halfway there', how: `Become proficient in half of the ${c.title} blocks.`,
      glyph: 'bolt', tier: 'silver', big: true, earned: (p) => regular.filter((b) => level(p, b.id) >= 3).length >= Math.ceil(regular.length / 2),
    },
    {
      ...base, id: `${c.name}/complete`, title: `${c.title} complete`, how: `Become proficient in every ${c.title} block before the stretch.`,
      glyph: 'medal', tier: 'gold', big: true, earned: (p) => regular.every((b) => level(p, b.id) >= 3),
    },
    ...(stretch
      ? [{
        ...base, id: `${c.name}/stretch`, title: 'Stretch champion', how: `Get the ${c.title} stretch block all right.`,
        glyph: 'rocket' as Glyph, tier: 'rainbow' as Tier, big: true, earned: (p: UserProgress) => level(p, stretch.id) >= 3,
      }]
      : []),
    {
      ...base, id: `${c.name}/master`, title: `${c.title} master`, how: `Master every ${c.title} block, the stretch too.`,
      glyph: 'crown', tier: 'rainbow', big: true, earned: (p) => c.blocks.every((b) => level(p, b.id) === 4),
    },
  ];
}

const general: Award[] = [
  { id: 'streak-5', title: 'On a roll', how: '5 first-try answers right in a row.', glyph: 'flame', tier: 'bronze', colour: '#F68D39', earned: (p) => p.bestStreak >= 5 },
  { id: 'streak-10', title: 'Hot streak', how: '10 first-try answers right in a row.', glyph: 'flame', tier: 'silver', colour: '#D21F39', earned: (p) => p.bestStreak >= 10 },
  { id: 'streak-20', title: 'Unstoppable', how: '20 first-try answers right in a row.', glyph: 'flame', tier: 'gold', colour: '#E20881', earned: (p) => p.bestStreak >= 20 },
  { id: 'perfect-1', title: 'Perfect round', how: 'Get every question in a round right on the first try.', glyph: 'star', tier: 'bronze', colour: '#D9A400', earned: (p) => p.perfectRounds >= 1 },
  { id: 'perfect-5', title: 'Five perfect rounds', how: 'Get five rounds all right on the first try.', glyph: 'star', tier: 'silver', colour: '#D9A400', earned: (p) => p.perfectRounds >= 5 },
  {
    id: 'comeback', title: 'Never give up', how: 'Become proficient in a block that you found hard at first.', glyph: 'heart', tier: 'silver', colour: '#E0569B',
    earned: (p) => Object.values(p.concepts).some((c) => Object.values(c.blocks).some((b) => b.level >= 3 && b.struggles > 0)),
  },
  {
    id: 'sharpshooter', title: 'Sharpshooter', how: 'Answer 50 questions with at least 9 in 10 right on the first try.', glyph: 'target', tier: 'gold', colour: '#00BBD0',
    earned: (p) => p.firstTries >= 50 && p.firstTryCorrect / p.firstTries >= 0.9,
  },
];

export const AWARDS: Award[] = [...concepts.filter((c) => c.load).flatMap(chapterAwards), ...general];

/** Awards that are true now but weren't earned before, in list order. */
export const newAwards = (p: UserProgress) => AWARDS.filter((a) => !p.awards[a.id] && a.earned(p));
