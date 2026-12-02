import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';
import { partWholeExplainers } from './moreExplainers';

const partWhole: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: partWholeExplainers };
export default partWhole;
