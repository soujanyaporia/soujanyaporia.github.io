import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP4MissingCategoryTotal';
import type {Question} from '../generate';

// Independent solver: reads only the visible context and prompt text.
function solveVisible(q:Question):{kind:string;answer:number}{
 const text=[...(q.context??[]),q.prompt].join(' ');
 let m=/bought (\d+) .+? and some .+? for a party\. Each .+? cost \$(\d+) and each .+? cost \$(\d+)\. The club paid \$(\d+) altogether/.exec(text);
 if(m){const [known,a,b,total]=m.slice(1).map(Number);return {kind:'count',answer:(total-known*a)/b};}
 m=/saved \$(\d+) in (\d+) months\. .+? saved \$(\d+) each month in the first (\d+) months\..+? the last (\d+) months/.exec(text);
 if(m){const [total,months,rate,first,last]=m.slice(1).map(Number);expect(months-first).toBe(last);return {kind:'period',answer:(total-rate*first)/last};}
 m=/paid \$(\d+\.\d\d) for (\d+) .+? and (\d+) .+?\. All .+?\. Each .+? costs \$(\d+\.\d\d)\./.exec(text);
 if(m){
  const total=Math.round(parseFloat(m[1])*100),v=Number(m[2]),u=Number(m[3]),c=Math.round(parseFloat(m[4])*100);
  const left=total-u*c;expect(left%v).toBe(0);return {kind:'price',answer:left/v/100};
 }
 throw new Error('Unrecognised visible question: '+text);
}

describe('P4 missing category in a combined total',()=>{
 it('declares matching metadata',()=>{
  expect(RAG_PATTERN.canonicalPatternId).toBe('p4-missing-category-in-combined-total');
  expect(RAG_PATTERN.level).toBe(4);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P4\.S\.[A-Z]+\.\d\d$/);
 });
 it('matches an independent solution from visible givens across seeds and variants',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=80;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solveVisible(q);
   kinds.add(solved.kind);
   expect(solved.answer).toBeGreaterThan(0);
   expect(Math.abs(Number(q.answer)-solved.answer)).toBeLessThan(1e-9);
   if(solved.kind==='count'){expect(Number.isInteger(solved.answer)).toBe(true);expect(solved.answer).toBeGreaterThanOrEqual(2);}
   if(solved.kind==='period')expect(Number.isInteger(solved.answer)).toBe(true);
   if(solved.kind==='price')expect(q.answer).toMatch(/^\d+\.\d\d$/);
   expect(q.workedSteps?.length).toBe(3);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.unit).toBeTruthy();
  }
  expect([...kinds].sort()).toEqual(['count','period','price']);
 });
 it('is deterministic and varies across indices',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const prompts=new Set(Array.from({length:12},(_,i)=>JSON.stringify([makeRagQuestion(3,i).context,makeRagQuestion(3,i).prompt])));
  expect(prompts.size).toBeGreaterThan(6);
  expect(makeRagQuestion(5,1).key).toContain(RAG_PATTERN.id);
 });
 it('final worked step shows the answer',()=>{
  for(let index=0;index<9;index++){
   const q=makeRagQuestion(11,index),last=q.workedSteps![2].equation!;
   expect(last.endsWith(q.answer)||last.endsWith('$'+q.answer)).toBe(true);
  }
 });
});
