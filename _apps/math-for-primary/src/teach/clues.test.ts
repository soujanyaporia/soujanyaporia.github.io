import {describe,it,expect} from 'vitest';
import {LESSONS} from './catalog';
import {reveals,tidyClues} from './clues';
import {stageItems,stagesFor} from './LessonPlayer';

describe('Clues help without finishing the question',()=>{
 it('turns a finished step into the step to try, and drops one that only names the answer',()=>{
  const q={prompt:'What is 93 − 50?',answer:'43'};
  expect(tidyClues(['Split 50 into tens.','93 − 50 = 43.','The answer is 43.','Split 50 into tens.'],q)).toEqual(['Split 50 into tens.','93 − 50 = ?']);
  expect(reveals('10% of 80 is 8.',{prompt:'Find 30% of 80.',answer:'24'})).toBe(false);
  expect(reveals('5 × 7 = 35 cm².',{prompt:'Find the area of the 5 cm by 7 cm rectangle.',answer:'35'})).toBe(true);
 });
 it('never gives away or repeats a clue anywhere in the lessons',()=>{
  for(const l of LESSONS)for(const seed of [3,808])for(const [i,s] of stagesFor(l,'learn').entries())for(const q of stageItems(s,seed,i)){
   expect(q.hints.length,`${l.id}: ${q.prompt}`).toBeGreaterThan(0);expect(new Set(q.hints).size,`${l.id}: ${q.prompt}`).toBe(q.hints.length);
   for(const h of q.hints)expect(reveals(h,q),`${l.id}: “${q.prompt}” → “${h}”`).toBe(false);
  }
 },30000);
});
