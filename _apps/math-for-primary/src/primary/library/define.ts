import {Rng,hashString} from '../../engine/random';
import type {Question} from '../generate';
import {build,pickOne,type Ctx,type Spec} from '../core/kit';
import {grammar} from '../core/grammar';

/**
 * A question type found in the school papers. `family` is its census id, `from` lists the scanned
 * questions it was modelled on (numbers only: no wording from a paper is ever copied here).
 */
export interface Pattern {
 id:string;family:string;from:number[];title:string;objective:string;skillIds:string[];
 make:(m:Maker)=>Question;
}
export interface Maker extends Ctx {
 /** Which variant to use: cycles through 0…n−1 as a set goes on, so neighbours differ. */
 variant:(n:number)=>number;
 /** Draws again until `ok` accepts the numbers. It stops with an error after 4,000 tries, so a question can never hang the page. */
 until:<T,>(draw:()=>T,ok:(x:T)=>boolean)=>T;
 /** The step of a redraw loop, `for(;;m.tick())`: ends with an error after 2,000 draws in one question. */
 tick:()=>void;
 /** A typed answer. Set `extra` for other response types. */
 ask:(s:Spec)=>Question;
 /** Multiple choice; replies in `slips` attach to the wrong choices they match. */
 choose:(s:Spec,wrong:(string|number)[],limit?:number)=>Question;
 /** Two labelled number boxes, for questions with parts (a) and (b). */
 pair:(s:Omit<Spec,'answer'|'unit'>,answers:[string|number,string|number],labels:[string,string],decimal?:boolean)=>Question;
}
export const define=(level:number,patterns:Pattern[])=>patterns.map(p=>({...p,level}));
export type LibraryPattern=ReturnType<typeof define>[number];
/** Money reads “31.90 dollars”, never “31.9 $”. */
const words=(s:Spec):Spec=>{const unit=s.unit==='$'?'dollars':s.unit,v=Number(s.answer);return {...s,unit,...(unit==='dollars'&&Number.isFinite(v)&&!Number.isInteger(v)?{answer:v.toFixed(2),slips:s.slips?.filter(x=>Math.abs(Number(x.value)-v)>1e-9)}:{})};};
const tidy=(q:Question):Question=>({...q,prompt:grammar(q.prompt),explanation:grammar(q.explanation),hint:grammar(q.hint),...(q.context?{context:q.context.map(grammar)}:{}),...(q.hints?{hints:q.hints.map(grammar)}:{}),
 ...(q.workedSteps?{workedSteps:q.workedSteps.map(w=>({...w,text:grammar(w.text),...(w.equation?{equation:grammar(w.equation)}:{})}))}:{}),...(q.mistakes?{mistakes:Object.fromEntries(Object.entries(q.mistakes).map(([k,v])=>[k,grammar(v)]))}:{})});
export function makeFrom(p:LibraryPattern,seed:number,index=0):Question{
 const key=`library-${p.id}:${seed}:${index}`,start=hashString(`library:${p.id}:${seed}`);
 let draws=0;
 const m:Maker={r:new Rng(hashString(`library-v1:${p.id}:${seed}:${index}`)),g:p.level,f:false,form:'core',key,seed,index,activity:{id:p.id} as Ctx['activity'],
  variant:n=>(start+index)%n,tick:()=>{if(++draws>2000)throw Error(`No suitable numbers for ${p.id}`);},until:(draw,ok)=>{for(let i=0;i<4000;i++){const x=draw();if(ok(x))return x;}throw Error(`No suitable numbers for ${p.id}`);},ask:s=>build(m,words(s)),choose:(s,wrong,limit)=>pickOne(m,words(s),wrong,limit),
  pair:(s,answers,[firstLabel,secondLabel],decimal)=>build(m,{...s,answer:JSON.stringify(answers.map(String)),extra:{...s.extra,structuredResponse:{kind:'number-pair',firstLabel,secondLabel,...(decimal?{decimal:true}:{})}}})};
 return tidy(p.make(m));
}
