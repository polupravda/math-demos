import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION } from './Explainer';
import { blocks, playThumb } from './exercises';
import { groupsExplainers } from './moreExplainers';

const groups: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: groupsExplainers };
export default groups;
