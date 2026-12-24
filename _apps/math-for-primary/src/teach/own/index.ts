import type {OwnLesson,OwnLessons} from './types';
/** Hand-written content by lesson id, from every pN-*.ts file in this folder. */
const files=import.meta.glob<OwnLessons>('./p[1-6]*.ts',{eager:true,import:'default'});
const OWN:OwnLessons=Object.assign({},...Object.values(files));
export const OWN_IDS=Object.keys(OWN);
export const ownLesson=(id:string):OwnLesson|undefined=>OWN[id];
