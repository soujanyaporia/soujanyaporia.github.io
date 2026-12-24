import {describe,expect,it} from 'vitest';
import type {Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragComplementaryShareGaps';

const nums=(s:string)=>[...s.matchAll(/\d+/g)].map(m=>Number(m[0]));

/** Independent solver: reads only the visible context and prompt. */
function solve(q:Question):number{
 const text=q.context??[];
 if(q.prompt.includes('percentage')){
  const fractions=[...text.join(' ').matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
  return fractions.reduce((sum,[n,d])=>sum+n*100/d,0);
 }
 if(q.prompt.startsWith('How many more')){
  const total=nums(text[0])[0],pct=Number(/(\d+)%/.exec(text[1])![1]);
  return total*(100-pct-pct)/100;
 }
 const percents=[...text.join(' ').matchAll(/(\d+)%/g)].map(m=>Number(m[1]));
 const gapLine=text.find(line=>line.includes(' more '))!;
 const count=nums(gapLine)[0];
 const rate=100-percents.reduce((a,b)=>a+b,0)-percents[0];
 return count*100/rate;
}

const all:Question[]=[];
for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++)all.push(makeRagQuestion(seed,index));

describe('complementary share and count gap generator',()=>{
 it('exports consistent metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-complementary-share-count-gaps');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P[56]\.S\.PCT\.0[1-4]$/);
 });

 it('stored answer matches an independent solution of the visible givens',()=>{
  for(const q of all){
   const expected=solve(q);
   expect(Number.isInteger(expected)).toBe(true);
   expect(expected).toBeGreaterThan(0);
   expect(Number(q.answer)).toBe(expected);
  }
 });

 it('uses all four variants',()=>{
  const kinds=new Set(all.map(q=>q.prompt.includes('percentage')?'combined':q.prompt.startsWith('How many more')?'gap-count':(q.context??[])[1].includes('the rest are')&&((q.context??[])[1].match(/%/g)?.length===2)?'three-total':'two-total'));
  expect(kinds).toEqual(new Set(['combined','gap-count','three-total','two-total']));
 });

 it('keeps givens within sensible bounds',()=>{
  for(const q of all){
   const text=(q.context??[]).join(' ');
   const percents=[...text.matchAll(/(\d+)%/g)].map(m=>Number(m[1]));
   expect(percents.reduce((a,b)=>a+b,0)).toBeLessThan(100);
   for(const p of percents){expect(p).toBeGreaterThanOrEqual(10);expect(p).toBeLessThanOrEqual(45);}
   for(const m of text.matchAll(/(\d+)\/(\d+)/g)){
    const n=Number(m[1]),d=Number(m[2]);
    expect(100%d).toBe(0);
    expect(n).toBeLessThan(d);
   }
   if(q.prompt.includes('percentage')){expect(solve(q)).toBeLessThan(100);expect(q.unit).toBe('%');}
  }
 });

 it('gives hints, explanations and worked steps',()=>{
  for(const q of all){
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation).toContain(q.answer);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(3);
   expect(q.picture).toBeUndefined();
  }
 });

 it('is deterministic and varied',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const distinct=new Set(all.map(q=>JSON.stringify([q.prompt,q.context])));
  expect(distinct.size).toBeGreaterThan(150);
  expect(new Set(all.map(q=>q.key)).size).toBe(all.length);
 });

 it('does not reuse source names or wording',()=>{
  const banned=/Danny|Fatimah|Mr Lim|hibiscus|lilies|orchids|football|basketball|sgexam/i;
  for(const q of all)expect(banned.test(JSON.stringify(q))).toBe(false);
 });
});
