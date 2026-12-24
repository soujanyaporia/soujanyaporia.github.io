/**
 * The order lessons are taught in within a year: by topic, then by syllabus objective. Hand-written
 * lessons sit beside the objective they teach instead of all coming first, so Primary 1 opens with
 * counting rather than missing parts. Sorting is stable: lessons on one objective keep their order.
 */
const TOPICS=['WN','FACT','AS','MD','FRAC','DEC','PCT','RATE','RATIO','ALG','MONEY','LENGTH','MEASURE','TIME','AREA','VOL','ANGLE','LINES','SHAPE','SYM','SOLID','CIRCLE','GRAPH','AVG'];
type Placed={level:number;skillIds:string[]};
const place=(l:Placed)=>{const [,,code='',n='0']=l.skillIds[0]?.split('.')??[],topic=TOPICS.indexOf(code);return l.level*1e5+(topic<0?TOPICS.length:topic)*1e3+(Number(n)||0);};
export const teachingOrder=(a:Placed,b:Placed)=>place(a)-place(b);
