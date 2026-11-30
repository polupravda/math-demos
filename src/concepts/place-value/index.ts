import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';

const placeValue: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks };
export default placeValue;
