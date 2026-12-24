import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragChangedDifferenceFinalRatio';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const nums=(s:string)=>(s.match(/\d+/g)??[]).map(Number);
const SEEDS=Array.from({length:150},(_,i)=>i*7+1);
const INDEXES=[0,1,2,3,4,5];

/** Independent brute-force solver that reads only the visible context and prompt. */
function solve(q:{context?:string[];prompt:string}):number{
 const c=q.context!;
 if(/same number/.test(c[0])){
  const [a,b]=nums(c[1]),[k]=nums(c[2]);
  for(let x=b+1;x<=3000;x++){
   if(x-a===k*(x-b))return /at first/.test(q.prompt)?x:x-b;
  }
  throw new Error('no solution');
 }
 const [d]=nums(c[0]),[rem]=nums(c[1]),[k]=nums(c[2]);
 for(let e=rem+1;e<=3000;e++){
  if(e+d===k*(e-rem))return e;
 }
 throw new Error('no solution');
}
const visibleNumberSet=(c:string[])=>{
 if(/same number/.test(c[0])){const [a,b]=nums(c[1]),[k]=nums(c[2]);return [a,b,k];}
 return [nums(c[0])[0],nums(c[1])[0],nums(c[2])[0]];
};

describe('changed difference and final multiple generator',()=>{
 it('matches an independent solution of the visible givens',()=>{
  for(const seed of SEEDS)for(const index of INDEXES){
   const q=makeRagQuestion(seed,index);
   expect(Number(q.answer)).toBe(solve(q));
   expect(Number.isInteger(Number(q.answer))).toBe(true);
   expect(Number(q.answer)).toBeGreaterThan(0);
   expect(q.choices).toBeUndefined();
   expect(q.unit).toBeTruthy();
  }
 });
 it('has valid ratio and reduction givens',()=>{
  for(const seed of SEEDS)for(const index of INDEXES){
   const q=makeRagQuestion(seed,index),c=q.context!;
   expect(c).toHaveLength(3);
   if(/same number/.test(c[0])){
    const [a,b]=nums(c[1]),[k]=nums(c[2]);
    expect(b).toBeGreaterThan(a);
    expect(k).toBeGreaterThanOrEqual(2);
    expect((b-a)%(k-1)).toBe(0);
    expect(a).toBeGreaterThan(0);
   }else{
    const [d]=nums(c[0]),[rem]=nums(c[1]),[k]=nums(c[2]);
    expect(d).toBeGreaterThan(0);
    expect(rem).toBeGreaterThan(0);
    expect((d+rem)%(k-1)).toBe(0);
   }
  }
 });
 it('covers all three variants',()=>{
  const kinds=new Set<string>();
  for(const seed of SEEDS)for(const index of INDEXES){
   const q=makeRagQuestion(seed,index);
   kinds.add(!/same number/.test(q.context![0])?'initial-difference':/at first/.test(q.prompt)?'equal-start':'equal-end');
  }
  expect([...kinds].sort()).toEqual(['equal-end','equal-start','initial-difference']);
 });
 it('is deterministic and gives distinct keys per index',()=>{
  expect(makeRagQuestion(11,2)).toEqual(makeRagQuestion(11,2));
  expect(new Set(INDEXES.map(i=>makeRagQuestion(11,i).key)).size).toBe(INDEXES.length);
 });
 it('does not reuse source names or reviewed number sets',()=>{
  const sourceNames=['Dilys','Elaine','Polly','Queenie','Ahmad','Ravi'];
  const reviewedSets=['3,5,35','4,28,76','3,75,117'];
  for(const seed of SEEDS)for(const index of INDEXES){
   const q=makeRagQuestion(seed,index);
   const text=[...q.context!,q.prompt].join(' ');
   for(const name of sourceNames)expect(text.includes(name)).toBe(false);
   expect(reviewedSets.includes(visibleNumberSet(q.context!).sort((x,y)=>x-y).join(','))).toBe(false);
  }
 });
 it('gives worked steps whose equations reach the answer',()=>{
  for(const seed of SEEDS)for(const index of INDEXES){
   const q=makeRagQuestion(seed,index);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps!.some(s=>!!s.equation&&s.equation.endsWith(`= ${q.answer}`))).toBe(true);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation).toContain(q.answer);
  }
 });
 it('exports consistent pattern metadata with real curriculum skills',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-changed-difference-final-ratio');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });
});
