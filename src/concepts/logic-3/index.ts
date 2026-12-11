import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION, laterExplainers } from './Explainer';
import { blocks, playThumb } from './exercises';

const logic3: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: laterExplainers };
export default logic3;
