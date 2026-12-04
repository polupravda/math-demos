import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION } from './Explainer';
import { blocks, playThumb } from './exercises';
import { moneyExplainers } from './moreExplainers';

const money: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: moneyExplainers };
export default money;
