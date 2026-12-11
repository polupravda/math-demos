import type { ConceptModule } from '../../practice/types';
import Explainer from '../crossing-ten/Explainer';
import { NARRATION } from '../crossing-ten/explainerScript';
import LogicExplainer, { NARRATION as LOGIC_NARRATION } from '../logic-1/Explainer';
import { FitsIcon } from '../logic-1/Logic';
import { within100Explainers } from '../within-100/moreExplainers';
import { blocks, playThumb } from './exercises';

/*
 * The hedgehog's own set (docs/design-decisions.md, "Sets for one player"). Its explainers are the ones the child would
 * meet in the main path, reused with their recordings: Crossing ten's (8 + 5 by filling the ten) first, as a reminder;
 * Logic: and, or's before *And, or*; and the shapes explainer from Adding within 100 before *Shape sums*.
 */
const shapes = within100Explainers.find((x) => x.id === 'shapes')!;

const hedgehog20: ConceptModule = {
  Playground: Explainer,
  narration: NARRATION,
  playThumb,
  blocks,
  explainers: [
    { id: 'and-or', title: 'And and or', before: 'and-or', Playground: LogicExplainer, narration: LOGIC_NARRATION, thumb: <FitsIcon world={0} /> },
    { ...shapes, before: 'shapes' },
  ],
};
export default hedgehog20;
