import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';
import { numberLineExplainers } from './moreExplainers';

const numberLine: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: numberLineExplainers };
export default numberLine;
