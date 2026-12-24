import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragFractionChangesMissingAmount';
import {correctAnswer} from '../generate';
import type {Question} from '../generate';

type Fr=[number,number];
const g=(a:number,b:number):number=>b?g(b,a%b):a;
const norm=([n,d]:Fr):Fr=>{const k=g(Math.abs(n),d)||1;return [n/k,d/k];};
const add=(a:Fr,b:Fr):Fr=>norm([a[0]*b[1]+b[0]*a[1],a[1]*b[1]]);
const sub=(a:Fr,b:Fr):Fr=>norm([a[0]*b[1]-b[0]*a[1],a[1]*b[1]]);
const givens=(q:Question):Fr[]=>[...(q.context??[]).join(' ').matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])] as Fr);
const isSpill=(q:Question)=>/spilled\?/.test(q.prompt);
/** Solves from visible context and prompt only; never reads q.answer. */
function solve(q:Question):Fr{
 const f=givens(q);
 if(isSpill(q)){
  expect(q.context!.join(' ')).toMatch(/bought 1 (litre|kg) of/);
  expect(f).toHaveLength(2);
  return sub(sub([1,1],f[0]),f[1]); // whole − used − left
 }
 expect(q.prompt).toMatch(/have at first\?/);
 expect(f).toHaveLength(3);
 return sub(add(f[2],f[1]),f[0]); // left + used − bought
}
const parse=(s:string):Fr=>{const [n,d]=s.split('/').map(Number);return norm([n,d]);};
const questions=Array.from({length:240},(_,i)=>makeRagQuestion(i*7+3,i%5));

describe('p3 missing amount in fraction changes',()=>{
 it('declares valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(3);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId.startsWith('p3-')).toBe(true);
  const valid=['P3.S.FRAC.01','P3.S.FRAC.02','P3.S.FRAC.05'];
  expect(RAG_PATTERN.skillIds.every(s=>valid.includes(s))).toBe(true);
 });
 it('matches an independent solution from the visible givens',()=>{
  for(const q of questions){
   const solved=solve(q);
   expect(parse(q.answer)).toEqual(solved);
   expect(q.answer).toBe(`${solved[0]}/${solved[1]}`);
   expect(solved[0]).toBeGreaterThan(0);
   expect(solved[0]).toBeLessThan(solved[1]);
  }
 });
 it('uses both variants and varied numbers',()=>{
  expect(questions.some(isSpill)).toBe(true);
  expect(questions.some(q=>!isSpill(q))).toBe(true);
  expect(new Set(questions.map(q=>q.answer)).size).toBeGreaterThan(4);
  expect(new Set(questions.map(q=>JSON.stringify(q.context))).size).toBeGreaterThan(40);
 });
 it('keeps givens simple, related, in simplest form and within one whole',()=>{
  for(const q of questions){
   const f=givens(q);
   for(const [n,d] of f){expect(g(n,d)).toBe(1);expect(d).toBeLessThanOrEqual(12);expect(n).toBeLessThan(d);}
   expect(new Set(f.map(x=>x[1])).size).toBeGreaterThanOrEqual(2);
   if(isSpill(q)){
    expect(add(f[0],f[1])[0]/add(f[0],f[1])[1]).toBeLessThan(1);
   }else{
    const [bought,used,left]=f,start=solve(q),after=add(start,bought);
    expect(after[0]/after[1]).toBeLessThan(1);
    expect(sub(after,used)).toEqual(left);
    expect(used[0]/used[1]).toBeLessThanOrEqual(after[0]/after[1]);
   }
  }
 });
 it('accepts only the simplest-form fraction',()=>{
  for(const q of questions){
   expect(q.requireSimplified).toBe(true);
   expect(correctAnswer(q,q.answer)).toBe(true);
   const [n,d]=q.answer.split('/').map(Number);
   expect(correctAnswer(q,`${n*2}/${d*2}`)).toBe(false);
   expect(correctAnswer(q,`${n+1}/${d}`)).toBe(false);
  }
 });
 it('has deterministic keys, hints and worked steps without a figure',()=>{
  expect(makeRagQuestion(11,2)).toEqual(makeRagQuestion(11,2));
  expect(new Set(questions.map((q,i)=>q.key+i)).size).toBe(questions.length);
  for(const q of questions){
   expect(q.picture).toBeUndefined();
   expect(q.structuredResponse).toBeUndefined();
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(4);
   expect(q.workedSteps!.every(s=>s.text.length>0&&!!s.equation)).toBe(true);
   expect(q.explanation).toContain(q.answer);
   expect(['litres','kg']).toContain(q.unit);
  }
 });
});
