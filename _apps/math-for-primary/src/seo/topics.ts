import type { WorldId } from '../teach/model';
import { PUBLIC_BASE } from './paths';
/** The reading pages for each topic. */
export const topicSlugs: Record<WorldId, string> = {
  'number-kingdom': 'whole-numbers', 'operation-station': 'addition-subtraction-multiplication-division',
  'fraction-forest': 'fractions', 'decimal-depths': 'decimals', 'measurement-metro': 'measurement-time-money',
  'geometry-galaxy': 'geometry', 'data-city': 'data-graphs', 'ratio-realm': 'ratio-rate-percentage', 'algebra-academy': 'algebra',
};
export const topicPath = (world: WorldId) => `${PUBLIC_BASE}topics/${topicSlugs[world]}/`;
const NAMES: Record<WorldId, string> = {
  'number-kingdom': 'Whole numbers', 'operation-station': 'Operations', 'fraction-forest': 'Fractions', 'decimal-depths': 'Decimals',
  'measurement-metro': 'Measurement and time', 'geometry-galaxy': 'Geometry', 'data-city': 'Data and graphs', 'ratio-realm': 'Ratio, rate and percentage', 'algebra-academy': 'Algebra',
};
export const TOPIC_LINKS: [name: string, path: string][] = (Object.keys(topicSlugs) as WorldId[]).map(w => [NAMES[w], topicPath(w)]);
