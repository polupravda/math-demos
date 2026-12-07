import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION, cantTellExplainer } from './Explainer';
import { blocks, playThumb } from './exercises';

const logic2: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: [cantTellExplainer] };
export default logic2;
