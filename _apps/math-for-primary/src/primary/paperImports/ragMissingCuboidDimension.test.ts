import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragMissingCuboidDimension';
import type {Question} from '../generate';

/** Independent solver: reads only the visible prompt and context, never the stored answer. */
function solveVisible(q:Question):{answer:number;kind:'box'|'base'|'tank'}{
 const text=[...(q.context??[]),q.prompt].join(' ');
 const box=/volume of (\d+) cm³/.exec(text);
 if(box){
  const known=[...text.matchAll(/(length|width|height) is (\d+) cm/gi)];
  expect(known).toHaveLength(2);
  const asked=/What is its (length|width|height)\?/.exec(text);
  expect(asked).not.toBeNull();
  expect(known.map(m=>m[1].toLowerCase())).not.toContain(asked![1]);
  return {answer:Number(box[1])/(Number(known[0][2])*Number(known[1][2])),kind:'box'};
 }
 const litres=/holds (\d+) litres/.exec(text);
 expect(litres).not.toBeNull();
 expect(text).toContain('1 litre = 1000 cm³');
 const volume=Number(litres![1])*1000;
 const base=/base area of (\d+) cm²/.exec(text);
 if(base)return {answer:volume/Number(base[1]),kind:'base'};
 const tank=/(\d+) cm long and (\d+) cm wide/.exec(text);
 expect(tank).not.toBeNull();
 return {answer:volume/(Number(tank![1])*Number(tank![2])),kind:'tank'};
}

describe('p5 missing cuboid dimension',()=>{
 it('has valid pattern metadata',()=>{
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-missing-cuboid-dimension');
  expect(RAG_PATTERN.skillIds.length).toBeGreaterThan(0);
  for(const id of RAG_PATTERN.skillIds)expect(id).toMatch(/^P5\.S\.VOL\.0[1-5]$/);
  expect(JSON.stringify(RAG_PATTERN)).not.toMatch(/sgexam/i);
 });

 it('matches an independent solution of the visible givens across seeds',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=150;seed++)for(let index=0;index<6;index++){
   const q=makeRagQuestion(seed,index),solved=solveVisible(q);
   kinds.add(solved.kind);
   expect(Number.isInteger(solved.answer)).toBe(true);
   expect(solved.answer).toBeGreaterThan(0);
   expect(Number(q.answer)).toBe(solved.answer);
   expect(q.unit).toBe('cm');
  }
  expect([...kinds].sort()).toEqual(['base','box','tank']);
 });

 it('is deterministic and has explanatory fields',()=>{
  const a=makeRagQuestion(7,2),b=makeRagQuestion(7,2);
  expect(b).toEqual(a);
  expect(a.key).toBe('p5-missing-cuboid-dimension:7:2');
  expect(a.hint.length).toBeGreaterThan(10);
  expect(a.workedSteps!.length).toBeGreaterThanOrEqual(2);
  expect(a.workedSteps![a.workedSteps!.length-1].equation).toContain(`${a.answer} cm`);
  expect(a.picture).toBeUndefined();
 });

 it('varies the questions and does not reuse the exact source givens',()=>{
  const prompts=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index),text=[...(q.context??[]),q.prompt].join(' ');
   prompts.add(text);
   expect(text).not.toMatch(/volume of 192 cm³\. Its (width is 4 cm and its height is 6|height is 6 cm and its width is 4)/);
   expect(text).not.toContain('base area of 2000 cm². It holds 40 litres');
   expect(text).not.toContain('20 cm long and 10 cm wide. It holds 4 litres');
  }
  expect(prompts.size).toBeGreaterThan(60);
 });
});
