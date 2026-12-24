import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragDecimalMultiplicationFactors';
import {correctAnswer} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

/** Parse a plain decimal string into an exact integer and its number of decimal places. */
const parse=(s:string)=>{const [w,f='']=s.split('.');return {v:Number(w+f),dp:f.length};};
const plain=(v:number,dp:number)=>{
 const str=String(v).padStart(dp+1,'0');
 if(dp===0)return str;
 const out=`${str.slice(0,-dp)}.${str.slice(-dp)}`;
 return out.replace(/0+$/,'').replace(/\.$/,'');
};

interface Solved{answer:string;kind:'times-count'|'round'}
/** Independent solver: reads only the visible context, prompt and display text. */
function solve(q:{prompt:string;context?:string[];display?:string}):Solved{
 if(q.context?.length){
  const text=q.context.join(' ');
  const amount=/(\d+\.\d{2}) (?:kg|litres|m) of/.exec(text);
  const factor=/(\d+) times as much/.exec(text);
  const count=/needed for (\d+) /.exec(q.prompt);
  if(!amount||!factor||!count)throw new Error('missing givens');
  const a=parse(amount[1]);
  return {answer:plain(a.v*Number(factor[1])*Number(count[1]),a.dp),kind:'times-count'};
 }
 const nums=/^(\d+\.\d{3}) × (\d+)$/.exec(q.display??'');
 if(!nums)throw new Error('missing display');
 const a=parse(nums[1]);
 const product=a.v*Number(nums[2]); // thousandths
 if(/nearest whole number/.test(q.prompt)){
  const rem=product%1000;
  if(rem===500)throw new Error('tie');
  return {answer:String(Math.floor(product/1000)+(rem>500?1:0)),kind:'round'};
 }
 if(/1 decimal place/.test(q.prompt)){
  const rem=product%100;
  if(rem===50)throw new Error('tie');
  return {answer:plain(Math.floor(product/100)+(rem>50?1:0),1),kind:'round'};
 }
 throw new Error('unknown precision');
}

describe('RAG_PATTERN metadata',()=>{
 it('uses existing curriculum skills and matching ids',()=>{
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-decimal-multiplication-factor-count-round');
 });
});

describe('makeRagQuestion',()=>{
 it('matches an independent solution from visible givens across seeds',()=>{
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   const solved=solve(q);
   expect(solved.answer).toBe(q.answer);
   expect(correctAnswer(q,solved.answer)).toBe(true);
   expect(correctAnswer(q,'999999')).toBe(false);
  }
 });
 it('covers both the factor-and-count and the rounding variants',()=>{
  const kinds=new Set<string>(),precisions=new Set<string>();
  for(let seed=1;seed<=80;seed++){
   const q=makeRagQuestion(seed,0);
   kinds.add(solve(q).kind);
   if(!q.context)precisions.add(/nearest whole number/.test(q.prompt)?'whole':'tenth');
  }
  expect(kinds.size).toBe(2);
  expect(precisions.size).toBe(2);
 });
 it('is deterministic and gives distinct keys',()=>{
  expect(makeRagQuestion(7,2)).toEqual(makeRagQuestion(7,2));
  const keys=new Set(Array.from({length:30},(_,i)=>makeRagQuestion(3,i).key));
  expect(keys.size).toBe(30);
 });
 it('has worked steps, hint and explanation, and states the factor and count visibly',()=>{
  for(let i=0;i<40;i++){
   const q=makeRagQuestion(11,i);
   expect(q.workedSteps?.length).toBeGreaterThanOrEqual(2);
   expect(q.hint.length).toBeGreaterThan(10);
   expect(q.explanation).toContain(q.answer);
   if(q.context)expect(q.context.join(' ')).toMatch(/times as much/);
  }
 });
});
