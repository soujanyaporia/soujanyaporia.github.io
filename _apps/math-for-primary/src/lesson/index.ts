import type {FlowLesson} from './types';
/** Lessons rebuilt screen by screen. Each is fetched only when a child opens it. */
const files=import.meta.glob<FlowLesson>('./lessons/p*.ts',{import:'default'});
const BY_ID=new Map(Object.entries(files).map(([path,l])=>[path.slice(path.lastIndexOf('/')+1,-3),l]));
export const hasFlow=(id:string)=>BY_ID.has(id);
export const loadFlow=(id:string)=>BY_ID.get(id)!();
export const FLOW_IDS=[...BY_ID.keys()];
