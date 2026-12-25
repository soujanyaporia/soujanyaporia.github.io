import {LIBRARY_ROWS} from '../primary/library/catalog';
import {makeLibraryQuestion} from '../primary/library/all';
import {FOUNDATION_PATTERNS,makeFoundationQuestion} from '../primary/library/foundation';
import {numberValue,type Question} from '../primary/generate';
import {num,PAPER,type PaperType,type Try} from './jobs';

/**
 * The question types of the practice papers, made ready for the road. Only questions that make sense without a drawing and
 * can be answered by choosing are taken. The numbers are new every time, and the wrong choices are real mistakes.
 */
const NEEDS=/\b(figure|diagram|picture|pictures|graph|table|chart|shown|below|above|drawn|draw|shade|shaded|clock face|look at|these shapes|blank|box(?:es)? \[|missing digit|write|circle the|tick|number line|\(a\)|part a|grid|net|pattern of)\b|_{2,}|\[|\n/i;
const plain=(s:string)=>s.replace(/\*\*|`/g,'').replace(/\s+/g,' ').trim();
const same=(a:string,b:string)=>{if(a===b)return true;const x=numberValue(a),y=numberValue(b);return x!==null&&y!==null&&Math.abs(x-y)<1e-9;};
/** A question as it is asked on the road, or null when it needs more than words and choices. */
export function toTry(q:Question):Try|null{if(q.picture||q.structuredResponse||q.gridDrawing||q.angleConstruction||q.grouping||q.numberSentence||q.order||q.fractionBuilder||q.answerFormat||q.display||q.proof&&!q.answer)return null;
 const prompt=plain([...(q.context??[]),q.prompt].map((s,i,l)=>i<l.length-1&&!/[.?!:;,]\s*$/.test(s)?`${s.trim()},`:s).join(' '));if(NEEDS.test(prompt)||prompt.length<12)return null;
 const unit=q.unit?.trim()??'',cash=unit==='$'||unit==='dollars',show=(v:string)=>{const n=/^-?\d+(\.\d+)?$/.test(v)?v.includes('.')&&cash?Number(v).toFixed(2):num(Number(v)):v;return cash?`$${n}`:unit&&!n.includes(unit)?`${n}${unit==='%'||unit==='°'?'':' '}${unit}`:n;};
 const wrong:string[]=[],add=(v:string)=>{const t=plain(v);if(t&&!same(t,q.answer)&&!wrong.some(w=>same(w,t)))wrong.push(t);};
 if(q.choices){for(const c of q.choices)add(c);if(!q.choices.some(c=>same(plain(c),q.answer)))return null;}
 else{if(!/^\d+(\.\d+)?$|^(\d+ )?\d+\/\d+$/.test(q.answer))return null;for(const k of Object.keys(q.mistakes??{}))if(/^\d+(\.\d+)?$|^(\d+ )?\d+\/\d+$/.test(k))add(k);
  if(/^\d+(\.\d+)?$/.test(q.answer)){const v=Number(q.answer),d=q.answer.split('.')[1]?.length??0,step=d?10**-d:v>=100&&v%10===0?10:1;for(const w of [v+step,v-step,v+2*step,v*2])if(w>0&&wrong.length<4)add(w.toFixed(d));}}
 if(wrong.length<2)return null;const raw=!!q.choices,answer=raw?plain(q.choices!.find(c=>same(plain(c),q.answer))!):show(q.answer),out=wrong.slice(0,3).map(w=>raw?w:show(w));if([answer,...out].some(s=>s.length>26)||new Set([answer,...out]).size!==out.length+1)return null;
 return {prompt,answer,wrong:out,hint:plain(q.hints?.[0]??q.hint)};}
/** Gets the types for one year ready, a few at a time, so that the road stays smooth. */
export async function loadPapers(key:string,rest:()=>Promise<unknown>=()=>Promise.resolve()):Promise<void>{if(PAPER[key])return;const level=Number(key[0]),own=key.endsWith('F'),list=own?FOUNDATION_PATTERNS.filter(p=>p.level===level).map(p=>({id:p.id,title:p.title,make:(s:number,i:number)=>makeFoundationQuestion(p.id,s,i)})):LIBRARY_ROWS.filter(p=>p.level===level).map(p=>({id:p.id,title:p.title,make:(s:number,i:number)=>makeLibraryQuestion(p.id,s,i)})),quick:PaperType[]=[],story:PaperType[]=[];
 for(const [n,p] of list.entries()){if(n%6===5)await rest();const make=(seed:number)=>{try{return toTry(p.make(seed,seed%5));}catch{return null;}},got=[11,207,3301].map(make);if(got.some(t=>!t))continue;const long=Math.max(...got.map(t=>t!.prompt.length)),wide=Math.max(...got.flatMap(t=>[t!.answer,...t!.wrong]).map(s=>s.length)),hard=p.make(11,1).workedSteps?.length??1,type:PaperType={title:p.title,hard,make:seed=>{const t=make(seed);return t&&{...t,type:p.title,secs:Math.max(0,hard-1)*(long>92?11:5)};}};
  if(long<=92&&wide<=13)quick.push(type);if(long<=250)story.push(type);}
 for(const l of [quick,story])l.sort((a,b)=>a.hard-b.hard);PAPER[key]={quick,story};}
