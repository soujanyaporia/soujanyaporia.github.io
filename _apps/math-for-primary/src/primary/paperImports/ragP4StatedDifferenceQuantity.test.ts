import {describe,it,expect} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragP4StatedDifferenceQuantity';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const nums=(s:string)=>[...s.matchAll(/\d+/g)].map(m=>Number(m[0]));

/** Solves from the visible prompt and context only. */
function solve(q:{prompt:string;context?:string[]}):number{
 if(!q.context?.length){
  const m=/^Find the number that is (\d+) more than (\d+)\.$/.exec(q.prompt);
  if(!m)throw new Error('Unexpected prompt: '+q.prompt);
  return Number(m[1])+Number(m[2]);
 }
 const [base,...rest]=q.context;
 expect(base).not.toMatch(/\bmore\b/);
 expect(nums(base)).toHaveLength(1);
 let value=nums(base)[0];
 for(const line of rest){
  expect(line).toMatch(/\bmore\b/);
  expect(nums(line)).toHaveLength(1);
  value+=nums(line)[0];
 }
 expect(nums(q.prompt)).toHaveLength(0);
 return value;
}

describe('p4 quantity from a stated difference',()=>{
 it('has valid metadata and curriculum skills',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(4);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p4-quantity-from-stated-difference');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('answers match an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=80;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index);
   const expected=solve(q);
   expect(q.answer).toBe(String(expected));
   expect(expected).toBeGreaterThan(0);
   expect(expected).toBeLessThan(100000);
   expect(q.hint.length).toBeGreaterThan(0);
   expect(q.explanation.length).toBeGreaterThan(0);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(2);
  }
 });

 it('is deterministic and covers all three variants',()=>{
  const kinds=new Set<number>();
  for(let seed=1;seed<=30;seed++){
   const a=makeRagQuestion(seed,2),b=makeRagQuestion(seed,2);
   expect(a).toEqual(b);
   kinds.add(a.context?.length??0);
  }
  expect([...kinds].sort()).toEqual([0,2,3]);
 });

 it('ends worked steps at the answer, never uses less wording, and varies numbers',()=>{
  const prompts=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   const last=q.workedSteps![q.workedSteps!.length-1].equation??'';
   const text=[q.prompt,...(q.context??[])].join(' ');
   expect(text).not.toMatch(/\b(less|fewer)\b/);
   expect(q.prompt).not.toBe('What number is 100 more than 9997?');
   expect(q.workedSteps!.some(s=>(s.equation??'').includes(q.answer))).toBe(true);
   expect(last.length).toBeGreaterThan(0);
   prompts.add(text);
  }
  expect(prompts.size).toBeGreaterThan(60);
 });
});
