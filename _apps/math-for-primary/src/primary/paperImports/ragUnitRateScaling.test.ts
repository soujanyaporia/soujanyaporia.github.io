import {describe,expect,it} from 'vitest';
import {CURRICULUM_SKILLS} from '../../school/curriculum';
import {RAG_PATTERN,makeRagQuestion} from './ragUnitRateScaling';

/** Independent solver: reads only the visible context and prompt, never the stored answer. */
function toGrams(value:string,unit:string):number{
 const [whole,frac='']=value.split('.');
 return unit==='kg'?Number(whole)*1000+Number(frac.padEnd(3,'0')):Number(whole);
}
function solve(q:{context?:string[];prompt:string}){
 const text=(q.context??[]).join(' ');
 const n=Number(/weighs (\d+) identical/.exec(text)![1]);
 const total=/total mass is ([\d.]+) (kg|g)\./.exec(text)!;
 const m=Number(/mass of (\d+) of these/.exec(q.prompt)![1]);
 const wantKg=/in kilograms\.$/.test(q.prompt);
 const totalGrams=toGrams(total[1],total[2]);
 expect(totalGrams%n).toBe(0);
 const answerGrams=totalGrams/n*m;
 return {n,m,wantKg,answerGrams,expected:wantKg?answerGrams/1000:answerGrams,sourceUnit:total[2]};
}

describe('rag unit-rate scaling (mass of a different item count)',()=>{
 it('exports consistent metadata with real curriculum skills',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-unit-rate-scaling');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });
 it('answers match an independent solution of the visible givens across seeds',()=>{
  const combos=new Set<string>();
  for(let seed=1;seed<=150;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index),s=solve(q);
   expect(Number(q.answer)).toBeCloseTo(s.expected,9);
   expect(q.unit).toBe(s.wantKg?'kg':'g');
   expect(s.m).not.toBe(s.n);
   expect(s.m).toBeGreaterThanOrEqual(2);
   combos.add(`${s.sourceUnit}->${q.unit}`);
   expect(q.workedSteps!.length).toBeGreaterThanOrEqual(2);
   expect(q.hint.length).toBeGreaterThan(5);
   expect(q.explanation).toContain(String(s.answerGrams));
   expect(q.picture).toBeUndefined();
  }
  expect([...combos].sort()).toEqual(['g->g','g->kg','kg->g','kg->kg']);
 });
 it('is deterministic and varies with seed',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const prompts=new Set(Array.from({length:30},(_,i)=>JSON.stringify(makeRagQuestion(i+1,0))));
  expect(prompts.size).toBeGreaterThan(20);
 });
 it('worked steps end with the stated answer and show the unit mass',()=>{
  for(let seed=1;seed<=40;seed++){
   const q=makeRagQuestion(seed,0),steps=q.workedSteps!,last=steps[steps.length-1].equation!;
   expect(last.endsWith(`${q.answer} ${q.unit}`)).toBe(true);
   expect(steps.some(st=>/÷/.test(st.equation??''))).toBe(true);
  }
 });
});
