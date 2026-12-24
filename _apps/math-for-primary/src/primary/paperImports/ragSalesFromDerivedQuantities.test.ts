import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragSalesFromDerivedQuantities';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {correctAnswer} from '../generate';
import type {Question} from '../generate';

const cents=(text:string)=>Math.round(Number(text)*100);
const grab=(text:string,re:RegExp):string[]=>{const m=re.exec(text);if(!m)throw new Error(`Missing given: ${re}`);return m.slice(1);};

/** Solves only from the visible context text; never reads q.answer. */
function solve(q:Question):string{
 const text=(q.context??[]).join(' ');
 if(/not sold/.test(text)){
  const [baked]=grab(text,/baked (\d+)/).map(Number),[pct]=grab(text,/(\d+)% of the/).map(Number);
  const revC=cents(grab(text,/brought in \$(\d+\.\d\d)/)[0]);
  const sold=baked*(100-pct)/100;
  expect(Number.isInteger(sold)).toBe(true);
  expect(revC%sold).toBe(0);
  return (revC/sold/100).toFixed(2);
 }
 if(/Monday/.test(text)){
  const price=Number(grab(text,/\$(\d+) each/)[0]),monday=Number(grab(text,/On Monday, (\d+) tickets/)[0]);
  const a=Number(grab(text,/1\/(\d+) of the tickets left/)[0]),b=Number(grab(text,/was 1\/(\d+) of the number/)[0]);
  // Brute-force search for the number left after Monday that satisfies the visible conditions.
  const matches:number[]=[];
  for(let left=1;left<=20000;left++){
   if(left%a)continue;
   const tue=left/a,wed=left-tue;
   if(wed*b===monday+tue)matches.push(left);
  }
  expect(matches.length).toBe(1);
  return ((monday+matches[0])*price).toFixed(2);
 }
 if(/average/.test(text)){
  const [red,green]=grab(text,/sold (\d+) red pens and (\d+) green pens/).map(Number),priceC=Number(grab(text,/(\d+) cents/)[0]);
  expect((red+green)%2).toBe(0);
  return ((red+green)/2*priceC/100).toFixed(2);
 }
 if(/Friday/.test(text)){
  const priceC=cents(grab(text,/for \$(\d+\.\d\d)/)[0]),[fri,sat]=grab(text,/sold (\d+) on Friday and (\d+) on Saturday/).map(Number);
  const revC=cents(grab(text,/collected \$(\d+\.\d\d)/)[0]);
  expect(revC%priceC).toBe(0);
  return String(revC/priceC-fri-sat);
 }
 throw new Error('Unrecognised question');
}

describe('sales from derived quantities',()=>{
 it('has valid metadata and existing skills',()=>{
  expect(RAG_PATTERN.level).toBe(6);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p6-sales-from-derived-quantities');
  const ids=new Set(CURRICULUM_SKILLS.map(sk=>sk.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution of the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.answer).toBe(solve(q));
   expect(correctAnswer(q,q.answer)).toBe(true);
  }
 });

 it('uses all four variants and cycles with the index',()=>{
  const kinds=new Set<string>();
  for(let index=0;index<4;index++){
   const text=(makeRagQuestion(7,index).context??[]).join(' ');
   kinds.add(/not sold/.test(text)?'pct':/Monday/.test(text)?'fraction':/average/.test(text)?'average':/Friday/.test(text)?'missing':'other');
  }
  expect([...kinds].sort()).toEqual(['average','fraction','missing','pct']);
 });

 it('is deterministic and varies with the seed',()=>{
  expect(makeRagQuestion(11,2)).toEqual(makeRagQuestion(11,2));
  const seen=new Set<string>();
  for(let seed=1;seed<=30;seed++)seen.add(JSON.stringify(makeRagQuestion(seed,1).context));
  expect(seen.size).toBeGreaterThan(15);
 });

 it('keeps answers positive, steps present and source wording out',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   expect(Number(q.answer)).toBeGreaterThan(0);
   expect(q.workedSteps?.length??0).toBeGreaterThanOrEqual(2);
   expect(q.hint.length).toBeGreaterThan(10);
   const all=[q.prompt,...(q.context??[]),q.explanation].join(' ');
   expect(all).not.toMatch(/Tong|Fredrick|funfair/i);
   expect(all).not.toContain(q.answer+' ?');
  }
 });
});
