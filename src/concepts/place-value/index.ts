import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';
import { placeValueExplainers } from './moreExplainers';

const placeValue: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: placeValueExplainers };
export default placeValue;
