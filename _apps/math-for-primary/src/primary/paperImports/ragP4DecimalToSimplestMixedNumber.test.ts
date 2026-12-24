import {describe,expect,it} from 'vitest';
import {makeRagQuestion,RAG_PATTERN} from './ragP4DecimalToSimplestMixedNumber';
import {correctAnswer} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const gcd=(a:number,b:number):number=>b?gcd(b,a%b):a;
/** Independent solver: reads only the visible decimal in q.display. */
function solve(display:string){
 const m=/^(\d+)\.(\d+)$/.exec(display);
 if(!m)throw new Error('unexpected display '+display);
 const whole=Number(m[1]),places=m[2].length,top=Number(m[2]),bottom=10**places,d=gcd(top,bottom);
 return {whole,places,top,bottom,reducedTop:top/d,reducedBottom:bottom/d,common:d};
}

describe('p4 decimal to simplest mixed number',()=>{
 it('has valid metadata and curriculum skills',()=>{
  expect(RAG_PATTERN.level).toBe(4);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p4-decimal-to-simplest-mixed-number');
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution from the visible decimal across seeds',()=>{
  const placesSeen=new Set<number>();let zeroTenths=false;
  for(let seed=1;seed<=60;seed++)for(let index=0;index<8;index++){
   const q=makeRagQuestion(seed,index);
   const s=solve(q.display!);
   placesSeen.add(s.places);
   if(s.places===2&&Math.floor(s.top/10)===0)zeroTenths=true;
   expect(s.whole).toBeGreaterThanOrEqual(1);
   expect(s.common).toBeGreaterThan(1);
   expect(s.reducedTop).toBeLessThan(s.reducedBottom);
   expect(q.answer).toBe(`${s.whole} ${s.reducedTop}/${s.reducedBottom}`);
   expect(['3.08','1.75']).not.toContain(q.display);
   expect(q.choices).toBeUndefined();
   expect(q.requireMixed).toBe(true);
   expect(q.requireSimplified).toBe(true);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(3);
   expect(q.hint.length).toBeGreaterThan(0);
   expect(correctAnswer(q,q.answer)).toBe(true);
  }
  expect([...placesSeen].sort()).toEqual([1,2,3]);
  expect(zeroTenths).toBe(true);
 });

 it('rejects improper, unreduced, decimal and whole-number responses',()=>{
  for(let seed=1;seed<=30;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),s=solve(q.display!);
   const improper=`${s.whole*s.reducedBottom+s.reducedTop}/${s.reducedBottom}`;
   const unreducedMixed=`${s.whole} ${s.top}/${s.bottom}`;
   const unreducedImproper=`${s.whole*s.bottom+s.top}/${s.bottom}`;
   expect(correctAnswer(q,improper)).toBe(false);
   expect(correctAnswer(q,unreducedImproper)).toBe(false);
   expect(correctAnswer(q,unreducedMixed)).toBe(false);
   expect(correctAnswer(q,q.display!)).toBe(false);
   expect(correctAnswer(q,String(s.whole))).toBe(false);
   expect(correctAnswer(q,`${s.whole+1} ${s.reducedTop}/${s.reducedBottom}`)).toBe(false);
   expect(correctAnswer(q,`${s.whole}  ${s.reducedTop}/${s.reducedBottom}`)).toBe(true);
  }
 });

 it('is deterministic for the same seed and index',()=>{
  expect(makeRagQuestion(7,3)).toEqual(makeRagQuestion(7,3));
 });
});
