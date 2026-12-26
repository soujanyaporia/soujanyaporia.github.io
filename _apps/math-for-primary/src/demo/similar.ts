import {hashString} from '../engine/random';
import {activityById,type Activity} from '../primary/catalog';
import {makeQuestion,type Question} from '../primary/generate';
import {solutionFrames} from '../media/solution';

/** How a question is solved: the kind of picture, the number of steps and the operations in each. Numbers, names and story are left out. */
export const method=(q:Question)=>[q.picture?.type??'',...solutionFrames(q).map(f=>(f.equation??'').replace(/\d[\d,.]*/g,'#').replace(/[^#+−×÷=<>:%°/()-]+/g,' ').replace(/(# ?)+/g,'#').trim())].join('|');
const TRIES=24,KEEP=3;
const made=new Map<string,{method:string;question:Question}[]>();
/**
 * Up to three examples that never change, one for each common way this type is solved. Because their
 * numbers are fixed, every sentence in them can have a recorded voice. If a generator changes, its
 * examples change too: run scripts/plan-demo-voices.mjs again.
 */
export function fixedExamples(a:Activity){
 const known=made.get(a.id);if(known)return known;
 const ways=new Map<string,Question[]>();
 for(let i=0;i<TRIES;i++){let q:Question;try{q=makeQuestion(a,hashString(`example:${a.id}:${i}`),i%6);}catch{continue;}const m=method(q);ways.set(m,[...(ways.get(m)??[]),q]);}
 const out=[...ways].sort((x,y)=>y[1].length-x[1].length).slice(0,KEEP).map(([m,l])=>({method:m,question:l[0]}));
 made.set(a.id,out);return out;
}
const seen=(q:Question)=>JSON.stringify([q.context,q.prompt,q.display,q.picture,q.choices?[...q.choices].sort():0]);
/** Would watching this one give away the answer to that one? */
const usable=(other:Question,q:Question)=>seen(other)!==seen(q)&&!(other.answer===q.answer&&/\d/.test(q.answer));
const shared=(a:string,b:string)=>{const cut=(s:string)=>s.replace(/\d[\d,./]*/g,'#').split(/\s+/),x=cut(a),y=cut(b);return x.filter(w=>y.includes(w)).length/Math.max(x.length,y.length,1);};
/**
 * A question to watch before answering this one. It is solved in the same way with other numbers.
 * The fixed, voiced example comes first; `fresh` asks for a new one instead. Returns null when the
 * type has no second question.
 */
export function similarQuestion(q:Question,activityId?:string,fresh=false):Question|null{
 const activity=activityById(q.sourceActivityId??activityId??'');if(!activity||activity.kind==='daily'||activity.parameter==='mixed')return null;
 const way=method(q),steps=way.split('|').length;
 if(!fresh){const same=fixedExamples(activity).find(e=>e.method===way&&usable(e.question,q));if(same)return same.question;}
 let best:Question|null=null,top=-1;
 for(let i=0;i<TRIES;i++){
  let other:Question;try{other=makeQuestion(activity,hashString(`like:${q.key}:${i}`),i%6);}catch{continue;}
  if(!usable(other,q))continue;const m=method(other);if(m===way)return other;
  const score=(m.split('|').length===steps?2:0)+(m.split('|')[0]===way.split('|')[0]?2:0)+shared(q.prompt,other.prompt);if(score>top){top=score;best=other;}
 }
 return best??fixedExamples(activity).find(e=>usable(e.question,q))?.question??null;
}
