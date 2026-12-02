import type { ConceptModule } from '../../practice/types';
import Explainer from './Explainer';
import { NARRATION } from './explainerScript';
import { blocks, playThumb } from './exercises';
import { crossingTenExplainers } from './moreExplainers';

const crossingTen: ConceptModule = { Playground: Explainer, narration: NARRATION, playThumb, blocks, explainers: crossingTenExplainers };
export default crossingTen;
