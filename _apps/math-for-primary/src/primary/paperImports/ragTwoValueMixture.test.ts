import {describe,expect,it} from 'vitest';
import {makeRagQuestion,RAG_PATTERN} from './ragTwoValueMixture';
import {correctAnswer} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const cents=(s:string)=>Math.round(parseFloat(s)*100);

/** Solve variant 1 from the visible context only, by trying every possible count. */
function solveDeposit(context:string[]):[number,number]{
 const text=context.join(' ');
 const perDay=Number(/puts (\d+) coins/.exec(text)![1]);
 const coins=/(\d+)-cent coin or a (\d+)-cent coin/.exec(text)!;
 const low=Number(coins[1]),high=Number(coins[2]);
 const dep=/one \$(\d+) coin every (\d+) days/.exec(text)!;
 const depValue=Number(dep[1])*100,period=Number(dep[2]);
 const days=Number(/After (\d+) days/.exec(text)![1]);
 const total=cents(/worth \$([\d.]+)/.exec(text)![1]);
 const daily=perDay*days,deposits=days/period;
 const solutions:number[]=[];
 for(let h=0;h<=daily;h++)if((daily-h)*low+h*high+deposits*depValue===total)solutions.push(h);
 expect(solutions.length).toBe(1);
 return [daily+deposits,solutions[0]];
}

/** Solve variant 2 from the visible context only. */
function solvePenalty(context:string[]):number{
 const text=context.join(' ');
 const n=Number(/must deliver (\d+) parcels/.exec(text)![1]);
 const pay=cents(/earns \$([\d.]+) for each/.exec(text)![1]);
 const fine=cents(/pays \$([\d.]+) instead/.exec(text)![1]);
 const net=cents(/ends the day with \$([\d.]+)/.exec(text)![1]);
 const solutions:number[]=[];
 for(let x=0;x<=n;x++)if((n-x)*pay-x*fine===net)solutions.push(x);
 expect(solutions.length).toBe(1);
 return solutions[0];
}

describe('p5 two-value outcome mixture',()=>{
 it('declares valid metadata',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-two-value-outcome-mixture');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('matches an independent solution of the visible givens across seeds',()=>{
  let deposit=0,penalty=0;
  for(let seed=1;seed<=80;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   expect(q.context?.length).toBeGreaterThanOrEqual(3);
   expect(q.workedSteps?.length).toBeGreaterThan(2);
   if(q.prompt.startsWith('(a)')){
    deposit++;
    const [all,high]=solveDeposit(q.context!);
    expect(JSON.parse(q.answer)).toEqual([String(all),String(high)]);
    expect(high).toBeGreaterThan(0);
    expect(correctAnswer(q,q.answer)).toBe(true);
    expect(correctAnswer(q,JSON.stringify([String(all+1),String(high)]))).toBe(false);
    expect(correctAnswer(q,JSON.stringify([String(all),String(high+1)]))).toBe(false);
   }else{
    penalty++;
    const damaged=solvePenalty(q.context!);
    expect(Number(q.answer)).toBe(damaged);
    expect(damaged).toBeGreaterThan(0);
    expect(correctAnswer(q,q.answer)).toBe(true);
    expect(correctAnswer(q,String(damaged+1))).toBe(false);
   }
  }
  expect(deposit).toBeGreaterThan(50);
  expect(penalty).toBeGreaterThan(50);
 });

 it('is deterministic and varied, with no copied source wording',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const prompts=new Set<string>();
  for(let seed=1;seed<=30;seed++){
   const q=makeRagQuestion(seed,0);
   prompts.add(q.context!.join('|'));
   const text=JSON.stringify(q);
   expect(text).not.toMatch(/Belle|Jean|hamper|piggy/i);
  }
  expect(prompts.size).toBeGreaterThan(20);
 });
});
