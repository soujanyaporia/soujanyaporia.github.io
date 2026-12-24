import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragBetweenEndpoints';

/** Independent solver: reads only the visible prompt (and pictured row), never the stored answer. */
function solve(q:{prompt:string;picture?:unknown}):number{
 const numbers=/whole numbers are between (\d+) and (\d+)/.exec(q.prompt);
 if(numbers){
  const lo=Number(numbers[1]),hi=Number(numbers[2]);
  let count=0;
  for(let n=lo+1;n<hi;n++)count++;
  return count;
 }
 const ords=[...q.prompt.matchAll(/(\d+)(?:st|nd|rd|th)\b/g)].map(m=>Number(m[1]));
 expect(ords.length).toBe(2);
 const [p,q2]=ords;
 let count=0;
 for(let pos=p+1;pos<q2;pos++)count++;
 return count;
}

describe('p1-count-between-endpoints',()=>{
 it('has valid metadata',()=>{
  expect(RAG_PATTERN.id).toBe('p1-count-between-endpoints');
  expect(RAG_PATTERN.canonicalPatternId).toBe(RAG_PATTERN.id);
  expect(RAG_PATTERN.level).toBe(1);
  const known=['P1.S.WN.01','P1.S.WN.06','P1.S.AS.02'];
  for(const id of RAG_PATTERN.skillIds)expect(known).toContain(id);
 });

 it('answers match an independent count of the visible givens across seeds',()=>{
  const seen=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.answer).toBe(String(solve(q)));
   expect(Number(q.answer)).toBeGreaterThanOrEqual(1);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(2);
   expect(q.hint.length).toBeGreaterThan(0);
   const pic=q.picture as {type:string;items:string[]}|undefined;
   if(pic){
    const stated=/There are (\d+) cupcakes/.exec(q.prompt);
    expect(stated).not.toBeNull();
    expect(pic.items.length).toBe(Number(stated![1]));
    const ords=[...q.prompt.matchAll(/(\d+)(?:st|nd|rd|th)\b/g)].map(m=>Number(m[1]));
    expect(Math.max(...ords)).toBeLessThanOrEqual(pic.items.length);
    expect(Math.max(...ords)).toBeLessThanOrEqual(10);
   }
   seen.add(q.prompt.startsWith('How many whole')?'numbers':q.prompt.startsWith('There are')?'row':'queue');
  }
  expect([...seen].sort()).toEqual(['numbers','queue','row']);
 });

 it('is deterministic for a seed and index',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
 });
});
