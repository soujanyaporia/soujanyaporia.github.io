import {describe,expect,it} from 'vitest';
import type {Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragProportionalPriceEquivalence';

interface Solved{variant:'swap'|'budget';answer:number;givens:number[]}

/** Solves from the visible context and prompt only; it never reads q.answer. */
function solveVisible(q:Question):Solved{
 const ctx=q.context??[];
 const eq=/^(\d+) (\w+) cost the same as (\d+) (\w+)\.$/.exec(ctx[0]??'');
 if(!eq)throw new Error('missing equal-cost statement');
 const m=Number(eq[1]),n=Number(eq[3]);
 // Relative prices: one X is worth n units and one Y is worth m units, so m X = m*n = n Y.
 const buy=/^(\w+) buys (\d+) (\w+)\. (\w+) buys (\d+) (\w+) and some (\w+)\.$/.exec(ctx[1]??'');
 if(buy){
  const p=Number(buy[2]),q2=Number(buy[5]);
  expect(buy[7]).toBe(eq[4]);
  expect(buy[3]).toBe(eq[2]);
  const ask=/^How many (\w+) does (\w+) buy\?$/.exec(q.prompt);
  expect(ask?.[1]).toBe(eq[4]);
  expect(ask?.[2]).toBe(buy[4]);
  const spentFirst=p*n,spentSecondOnX=q2*n;
  const unitsLeft=spentFirst-spentSecondOnX;
  const y=unitsLeft/m;
  return {variant:'swap',answer:y,givens:[m,n,p,q2]};
 }
 const each=/^Each (\w+) costs (\d+) cents\.$/.exec(ctx[1]??'');
 const ask=/^How many (\w+) can (\w+) buy with \$(\d+)\?$/.exec(q.prompt);
 if(!each||!ask)throw new Error('unrecognised layout');
 expect(ask[1]).toBe(eq[2]);
 const c=Number(each[2]),dollars=Number(ask[3]);
 const priceCents=n*c/m;
 expect(Number.isInteger(priceCents)).toBe(true);
 return {variant:'budget',answer:dollars*100/priceCents,givens:[m,n,c,dollars]};
}

describe('ragProportionalPriceEquivalence',()=>{
 it('exports consistent metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-proportional-price-equivalence');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P5\.S\.RATE\.0[12]$/);
  expect(JSON.stringify(RAG_PATTERN)).not.toMatch(/sgexam|Pei Chun|Rosyth/i);
 });

 it('solver itself gives hand-checked results on independent examples',()=>{
  const swap:Question={key:'t',prompt:'How many clips does Ben buy?',answer:'x',hint:'',explanation:'',context:['3 bands cost the same as 12 clips.','Ana buys 3 bands. Ben buys 1 bands and some clips.','They both spend the same amount of money.']};
  expect(solveVisible({...swap,prompt:'How many clips does Ben buy?'}).answer).toBe(8);
  const budget:Question={key:'t',prompt:'How many pears can Sam buy with $14?',answer:'x',hint:'',explanation:'',context:['3 pears cost the same as 5 apples.','Each apple costs 30 cents.']};
  expect(solveVisible(budget).answer).toBe(28);
 });

 it('answers match the independent solver across many seeds and indexes',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   const solved=solveVisible(q);
   expect(Number.isInteger(solved.answer)).toBe(true);
   expect(solved.answer).toBeGreaterThan(0);
   expect(q.answer).toBe(String(solved.answer));
   expect(q.hint.length).toBeGreaterThan(0);
   expect(q.explanation.length).toBeGreaterThan(0);
   expect((q.workedSteps??[]).length).toBeGreaterThanOrEqual(2);
   expect(q.unit).toBeTruthy();
  }
 });

 it('uses both variants, within sensible bounds, and avoids the source numbers',()=>{
  const seen=new Set<string>();
  for(let seed=1;seed<=40;seed++)for(let index=0;index<6;index++){
   const solved=solveVisible(makeRagQuestion(seed,index));
   seen.add(solved.variant);
   if(solved.variant==='swap'){
    const [m,n,p,q]=solved.givens;
    expect(n).toBeGreaterThan(m);
    expect(p).toBeGreaterThan(q);
    expect(solved.answer).toBeLessThanOrEqual(60);
    expect([m,n,p,q]).not.toEqual([3,12,3,1]);
   }else{
    const [m,n,c,dollars]=solved.givens;
    expect(m).not.toBe(n);
    expect(c).toBeLessThan(100);
    expect(solved.answer).toBeGreaterThanOrEqual(4);
    expect(solved.answer).toBeLessThanOrEqual(60);
    expect([m,n,c,dollars]).not.toEqual([3,5,30,14]);
   }
  }
  expect(seen).toEqual(new Set(['swap','budget']));
 });

 it('is deterministic and varied',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
  const prompts=new Set<string>();
  for(let index=0;index<40;index++){const q=makeRagQuestion(11,index);prompts.add(JSON.stringify([q.context,q.prompt]));}
  expect(prompts.size).toBeGreaterThan(20);
 });
});
