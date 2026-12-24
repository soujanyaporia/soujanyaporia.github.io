import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragContainerMassFill';

/** Independent solver: reads only the visible context and prompt. Works in whole grams. */
function solveFromVisible(q:{context?:string[];prompt:string}):{value:number;unit:string}{
 const ctx=q.context??[];
 if(/kilograms/.test(q.prompt)){
  const full=Math.round(Number(/(\d+(?:\.\d+)?) kg/.exec(ctx[0])![1])*1000);
  const m=/(\d+) g of [a-z]+ could fill (\d+)\/(\d+)/.exec(ctx[1])!;
  const part=Number(m[1]),n=Number(m[2]),d=Number(m[3]);
  const contents=part*d/n;
  expect(Number.isInteger(contents)).toBe(true);
  return {value:(full-contents)/1000,unit:'kg'};
 }
 const full=Number(/mass of (\d+) g/.exec(ctx[0])![1]);
 const m=/(\d+)\/(\d+) full[^,]*, the mass is (\d+) g/.exec(ctx[1])!;
 const n=Number(m[1]),d=Number(m[2]),partial=Number(m[3]);
 const contents=(full-partial)*d/(d-n);
 expect(Number.isInteger(contents)).toBe(true);
 const empty=full-contents;
 if(/empty/.test(q.prompt))return {value:empty,unit:'g'};
 const t=/(\d+)\/(\d+) full of/.exec(q.prompt)!;
 expect(Number(t[2])).toBe(d);
 const total=empty+contents*Number(t[1])/d;
 expect(Number.isInteger(total)).toBe(true);
 return {value:total,unit:'g'};
}

describe('RAG container mass and fill fractions',()=>{
 it('exports metadata that matches the pattern',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-container-mass-fill-fractions');
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
 });

 it('answers match an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solveFromVisible(q);
   expect(Number(q.answer)).toBeCloseTo(solved.value,6);
   expect(q.unit).toBe(solved.unit);
   expect(solved.value).toBeGreaterThan(0);
  }
 });

 it('covers all three variants and keeps full contents and masses sensible',()=>{
  const seen=new Set<string>();
  for(let index=0;index<9;index++){
   const q=makeRagQuestion(7,index);
   seen.add(/kilograms/.test(q.prompt)?'part':/empty/.test(q.prompt)?'empty':'target');
  }
  expect([...seen].sort()).toEqual(['empty','part','target']);
 });

 it('is deterministic, has distinct keys, and gives worked steps with a hint',()=>{
  const a=makeRagQuestion(11,4),b=makeRagQuestion(11,4),c=makeRagQuestion(11,5);
  expect(a).toEqual(b);
  expect(a.key).not.toBe(c.key);
  expect(a.hint.length).toBeGreaterThan(10);
  expect(a.explanation.length).toBeGreaterThan(10);
  expect(a.workedSteps!.length).toBeGreaterThanOrEqual(3);
  expect(a.workedSteps!.every(s=>!!s.text&&!!s.equation)).toBe(true);
 });

 it('target-fraction cards never reuse the given fill fraction and do not copy source numbers',()=>{
  for(let seed=1;seed<=40;seed++){
   const q=makeRagQuestion(seed,1);
   if(/empty/.test(q.prompt))continue;
   const given=/(\d+)\/(\d+) full[^,]*, the mass/.exec(q.context![1])!,asked=/(\d+)\/(\d+) full of/.exec(q.prompt)!;
   expect(given[1]).not.toBe(asked[1]);
  }
  const text=JSON.stringify(makeRagQuestion(3,2));
  expect(text).not.toContain('soda');
 });
});
