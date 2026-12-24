import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import type {Question} from '../generate';
import {RAG_PATTERN,makeRagQuestion} from './ragAverageFixedCountChanges';

type Solved={kind:number;value:number;n:number;changed?:number};

/** Independent solver: reads only the visible context text. */
function solve(q:Question):Solved{
 const text=(q.context??[]).join(' ');
 let m=/average mark of a class was (\d+)\.[\s\S]*?(\d+) pupils' marks had each been recorded (\d+) marks too low[\s\S]*?average became (\d+)/.exec(text);
 if(m){const old=Number(m[1]),c=Number(m[2]),d=Number(m[3]),next=Number(m[4]);return {kind:0,value:c*d/(next-old),n:c*d/(next-old),changed:c};}
 m=/(\d+) pupils took a mathematics quiz\. Their average mark was (\d+)\.[\s\S]*?had scored (\d+) marks instead of the real mark, the average would have been (\d+)/.exec(text);
 if(m){const n=Number(m[1]),avg=Number(m[2]),other=Number(m[3]),next=Number(m[4]);return {kind:1,value:other-n*(next-avg),n};}
 m=/class of (\d+) pupils had an average score of (\d+) marks[\s\S]*?(\d+) pupils each gained (\d+) marks and (\d+) other pupils each gained (\d+) marks/.exec(text);
 if(m){const [n,avg,a,x,b,y]=m.slice(1).map(Number);return {kind:2,value:avg+(a*x+b*y)/n,n,changed:a+b};}
 m=/If (\d+) marks were added to that mark, the class average would be (\d+)\.[\s\S]*?If (\d+) marks were added to that same mark instead, the class average would be (\d+)/.exec(text);
 if(m){const [p,low,q2,high]=m.slice(1).map(Number);const n=(q2-p)/(high-low);return {kind:3,value:n,n};}
 throw new Error(`Unrecognised question: ${text}`);
}

const samples:Question[]=[];
for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++)samples.push(makeRagQuestion(seed,index));

describe('RAG fixed-count average changes',()=>{
 it('has valid metadata and skill ids',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-average-fixed-count-changes-corrections');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution from the visible givens',()=>{
  for(const q of samples)expect(Number(q.answer)).toBe(solve(q).value);
 });

 it('keeps whole-number answers where counts or marks are required',()=>{
  for(const q of samples){
   const solved=solve(q);
   expect(Number.isInteger(solved.value)).toBe(true);
   expect(Number.isInteger(solved.n)).toBe(true);
   expect(solved.value).toBeGreaterThan(0);
   expect(q.answer).toMatch(/^\d+$/);
   if(q.unit==='marks')expect(solved.value).toBeLessThanOrEqual(100);
   if(q.unit==='pupils')expect(solved.value).toBeGreaterThanOrEqual(4);
  }
 });

 it('uses all four variants and keeps changed counts below the group size',()=>{
  expect(new Set(samples.map(q=>solve(q).kind))).toEqual(new Set([0,1,2,3]));
  for(const q of samples){
   const solved=solve(q);
   if(solved.changed!==undefined)expect(solved.changed).toBeLessThan(solved.n+(solved.kind===2?1:0));
  }
 });

 it('is deterministic, keyed and fully explained',()=>{
  for(const q of samples.slice(0,40)){
   const seedPart=q.key.split(':');
   const again=makeRagQuestion(Number(seedPart[1]),Number(seedPart[2]));
   expect(again).toEqual(q);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(2);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation.length).toBeGreaterThan(10);
  }
  expect(new Set(samples.map(q=>q.key)).size).toBe(samples.length);
 });
});
