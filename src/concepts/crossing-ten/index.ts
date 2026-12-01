import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';

const crossingTen: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks };
export default crossingTen;
