/** Public reading pages use real paths; interactive sessions keep their saved hash routes. */
export const PUBLIC_BASE = '/singapore-primary-maths/';
export const SITE_URL = `https://soujanyaporia.github.io${PUBLIC_BASE}`;
export const guidePath = (id: string) => `${PUBLIC_BASE}lessons/${encodeURIComponent(id)}/`;
export const gradePath = (level: number, track = 'standard') => `${PUBLIC_BASE}primary-${level}${track === 'foundation' ? '-foundation' : ''}-maths/`;
const year = (level: number, track: string) => `primary-${level}${track === 'foundation' ? '-foundation' : ''}`;
export const PAPERS_PATH = `${PUBLIC_BASE}maths-practice-papers/`;
export const papersPath = (level: number, track = 'standard') => `${PUBLIC_BASE}${year(level, track)}-maths-practice-papers/`;
export const syllabusPath = (level: number, track = 'standard') => `${PUBLIC_BASE}${year(level, track)}-maths-syllabus/`;
/** Opens the paper maker in the app at this year. */
export const paperMakerPath = (level: number, track = 'standard') => `${PUBLIC_BASE}#/papers/p${level}${track === 'foundation' ? 'f' : 's'}`;
