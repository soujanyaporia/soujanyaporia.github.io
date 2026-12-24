import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragSquareLinkedMeasures';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

/** Independent solver: reads only the visible prompt and context text. */
function solve(q:{prompt:string;context?:string[]}):{answer:number;unit:string;kind:string}{
 const text=(q.context??[]).join(' ');
 const num=(re:RegExp)=>{const m=re.exec(text);if(!m)throw new Error(`Missing given: ${re}`);return Number(m[1]);};
 if(/same perimeter/.test(text)){
  const length=num(/(\d+) cm long/),width=num(/(\d+) cm wide/),side=(2*(length+width))/4;
  return {answer:side*side,unit:'cm²',kind:'equal-perimeter'};
 }
 if(/share one whole side/.test(text)){
  const area=num(/area of (\d+) cm²/),other=num(/is (\d+) cm long/),side=area/other;
  return {answer:side*side,unit:'cm²',kind:'adjacent'};
 }
 const area=num(/area of (\d+) cm²/),side=Math.round(Math.sqrt(area));
 if(side*side!==area)throw new Error('Area is not a square number');
 return {answer:4*side,unit:'cm',kind:'perimeter'};
}

describe('square measurements from linked shapes',()=>{
 it('declares valid metadata',()=>{
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-square-measures-from-linked-shapes');
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });
 it('matches an independent solution from the visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),s=solve(q);
   expect(Number(q.answer)).toBe(s.answer);
   expect(q.unit).toBe(s.unit);
   expect(Number.isInteger(s.answer)).toBe(true);
  }
 });
 it('uses all three variants and avoids source numbers',()=>{
  const kinds=new Set<string>(),texts=new Set<string>();
  for(let seed=1;seed<=30;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);kinds.add(solve(q).kind);
   const text=(q.context??[]).join(' ');texts.add(text);
   expect(text).not.toMatch(/area of 81 cm²/);
   expect(text).not.toMatch(/20 cm long and 16 cm wide/);
   expect(text).not.toMatch(/area of 70 cm² .*is 10 cm long/);
  }
  expect([...kinds].sort()).toEqual(['adjacent','equal-perimeter','perimeter']);
  expect(texts.size).toBeGreaterThan(30);
 });
 it('is deterministic and has worked steps, hint and unique keys',()=>{
  const keys=new Set<string>();
  for(let index=0;index<12;index++){
   const a=makeRagQuestion(7,index),b=makeRagQuestion(7,index);
   expect(a).toEqual(b);
   expect(a.workedSteps?.length).toBeGreaterThanOrEqual(2);
   expect(a.hint.length).toBeGreaterThan(10);
   expect(a.explanation.length).toBeGreaterThan(10);
   expect(a.choices).toBeUndefined();
   keys.add(a.key);
  }
  expect(keys.size).toBe(12);
 });
});
