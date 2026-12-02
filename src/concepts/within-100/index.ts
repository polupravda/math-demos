import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION } from './Explainer';
import { blocks, playThumb } from './exercises';
import { within100Explainers } from './moreExplainers';

const within100: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: within100Explainers };
export default within100;
