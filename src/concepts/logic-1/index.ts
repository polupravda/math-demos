import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION, notTrueExplainer } from './Explainer';
import { blocks, playThumb } from './exercises';

const logic1: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: [notTrueExplainer] };
export default logic1;
