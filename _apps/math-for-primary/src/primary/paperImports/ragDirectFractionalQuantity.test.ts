import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragDirectFractionalQuantity';
import type {Question} from '../generate';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;

/** Solves from the visible context and prompt only. */
function solve(q:Question){
 const ctx=q.context??[];
 const f=/(\d+)\/(\d+) of/.exec(ctx[1])!;
 const n=Number(f[1]),d=Number(f[2]);
 const t=/(\d+) hours?/.exec(ctx[0]);
 let total:number,isTime=false;
 if(t){total=Number(t[1])*60;isTime=true;}
 else{const m=/put (\d+) \w+ in each of (\d+)/.exec(ctx[0])!;total=Number(m[1])*Number(m[2]);}
 return {n,d,total,isTime,answer:total*(d-n)/d};
}

describe('direct fractional quantity (rest of a total)',()=>{
 it('has valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-direct-fractional-quantity');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });
 it('answers match an independent solution from the visible givens',()=>{
  for(let seed=1;seed<=150;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),s=solve(q);
   expect(Number.isInteger(s.answer)).toBe(true);
   expect(Number(q.answer)).toBe(s.answer);
   expect(s.answer).toBeGreaterThan(0);
   expect(s.answer).toBeLessThan(s.total);
   expect(q.prompt.includes('minutes')).toBe(s.isTime);
   expect(q.unit).toBe(s.isTime?'min':q.unit);
  }
 });
 it('uses proper simplest-form fractions and a denominator other than 2',()=>{
  for(let seed=1;seed<=150;seed++){
   const s=solve(makeRagQuestion(seed,0));
   expect(s.n).toBeGreaterThan(0);
   expect(s.n).toBeLessThan(s.d);
   expect(gcd(s.n,s.d)).toBe(1);
   expect(s.d).not.toBe(2);
  }
 });
 it('covers both the time and equal-groups variants',()=>{
  const kinds=new Set<boolean>();
  for(let seed=1;seed<=40;seed++)kinds.add(solve(makeRagQuestion(seed,0)).isTime);
  expect(kinds.size).toBe(2);
 });
 it('is deterministic and varied',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const prompts=new Set<string>();
  for(let seed=1;seed<=60;seed++){const q=makeRagQuestion(seed,0);prompts.add(JSON.stringify([q.context,q.prompt]));}
  expect(prompts.size).toBeGreaterThan(20);
 });
 it('provides worked steps ending in the answer plus a hint and explanation',()=>{
  for(let seed=1;seed<=50;seed++){
   const q=makeRagQuestion(seed,1);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps!.at(-1)!.equation!.endsWith(`= ${q.answer}`)).toBe(true);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
  }
 });
});
