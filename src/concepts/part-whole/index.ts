import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';

const partWhole: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks };
export default partWhole;
