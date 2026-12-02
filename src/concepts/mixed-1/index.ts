import type { ConceptModule } from '../../practice/types';
import Explainer, { NARRATION } from './Explainer';
import { blocks, playThumb } from './exercises';

const mixed1: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks };
export default mixed1;
