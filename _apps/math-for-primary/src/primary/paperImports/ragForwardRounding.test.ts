import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {makeRagQuestion,RAG_PATTERN} from './ragForwardRounding';

const PLACE:Record<string,number>={ten:10,hundred:100,thousand:1000};
const num=(s:string)=>Number(s.replace(/,/g,''));
/** Independent digit-inspection rounding: look at the next lower digit. */
const roundByDigit=(n:number,place:number)=>{
 const next=Math.floor(n/(place/10))%10,base=Math.floor(n/place)*place;
 return next>=5?base+place:base;
};
type Cards={type:string;cards?:{label:string;value:string}[]};
function solveVisible(q:ReturnType<typeof makeRagQuestion>){
 const placeWord=/nearest (ten|hundred|thousand)/.exec(q.prompt);
 expect(placeWord).not.toBeNull();
 const place=PLACE[placeWord![1]];
 const pic=q.picture as Cards|undefined;
 if(pic){
  expect(pic.type).toBe('paper');
  const values=pic.cards!.map(c=>num(c.value));
  return {kind:'table',place,values,answer:values.reduce((t,v)=>t+roundByDigit(v,place),0)};
 }
 const m=/^Add ([\d,]+) and ([\d,]+)\. Then round the sum/.exec(q.prompt);
 expect(m).not.toBeNull();
 const a=num(m![1]),b=num(m![2]);
 return {kind:'sum',place,values:[a,b],answer:roundByDigit(a+b,place)};
}

describe('p5 forward rounding',()=>{
 it('declares valid metadata',()=>{
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-forward-rounding');
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution from visible givens across seeds',()=>{
  for(let seed=1;seed<=80;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),s=solveVisible(q);
   expect(q.answer).toBe(String(s.answer));
   expect(q.answer).toMatch(/^\d+$/);
  }
 });

 it('uses both variants and several places',()=>{
  const kinds=new Set<string>(),places=new Set<number>();
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){const s=solveVisible(makeRagQuestion(seed,index));kinds.add(s.kind);places.add(s.place);}
  expect([...kinds].sort()).toEqual(['sum','table']);
  expect([...places].sort((a,b)=>a-b)).toEqual([10,100,1000]);
 });

 it('avoids ties and exact multiples so each rounding is unambiguous',()=>{
  for(let seed=1;seed<=80;seed++)for(let index=0;index<4;index++){
   const s=solveVisible(makeRagQuestion(seed,index));
   const checked=s.kind==='sum'?[s.values[0]+s.values[1]]:s.values;
   for(const v of checked){expect(v%s.place).not.toBe(0);expect(v%s.place).not.toBe(s.place/2);}
   if(s.kind==='table'){
    expect(s.values.length).toBeGreaterThanOrEqual(3);
    expect(new Set(s.values).size).toBe(s.values.length);
    expect(s.values.some(v=>v%s.place*2>s.place)).toBe(true);
    expect(s.values.some(v=>v%s.place*2<s.place)).toBe(true);
   }
  }
 });

 it('is deterministic, has unique keys and carries worked steps',()=>{
  const keys=new Set<string>();
  for(let seed=1;seed<=20;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   expect(makeRagQuestion(seed,index)).toEqual(q);
   keys.add(q.key);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(2);
  }
  expect(keys.size).toBe(80);
 });
});
