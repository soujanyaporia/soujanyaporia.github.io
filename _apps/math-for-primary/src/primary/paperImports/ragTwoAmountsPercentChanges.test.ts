import {describe,expect,it} from 'vitest';
import {RAG_PATTERN,makeRagQuestion} from './ragTwoAmountsPercentChanges';
import {correctAnswer,type Question} from '../generate';
import {CURRICULUM_SKILLS} from '../../school/curriculum';

const numbersIn=(q:Question):number[]=>((q.context??[]).join(' ').match(/\d+/g)??[]).map(Number);
const kindOf=(q:Question):'equal'|'difference'|'fair'=>{
 const text=(q.context??[]).join(' ');
 return /same number/.test(text)?'equal':/two days/.test(text)?'fair':'difference';
};
/** Independent solver: reads only the visible context numbers and wording. */
function solve(q:Question):{answer:string;checks:boolean}{
 const n=numbersIn(q);
 const kind=kindOf(q);
 if(kind==='equal'){
  const [p,d]=n as [number,number];
  const start=d*100/p;
  const left=start*p/100;
  return {answer:String(2*start-d),checks:Number.isInteger(start)&&Number.isInteger(left)&&start-left>0&&start-(start-left)===d};
 }
 if(kind==='fair'){
  const [price,d,up,down,total]=n as [number,number,number,number,number];
  const adults=(total*100-d*(100+up))/(200+up-down);
  const dayTwo=(adults+d)*(100+up)/100+adults*(100-down)/100;
  return {answer:JSON.stringify([String(adults),String(price*(2*adults+d+total))]),checks:Number.isInteger(adults)&&adults>0&&dayTwo===total};
 }
 const [d,a,b,e]=n as [number,number,number,number];
 const small=(e*100-d*(100-a))/(b-a);
 const bigAfter=(small+d)*(100-a)/100,smallAfter=small*(100-b)/100;
 return {answer:String(small+d),checks:Number.isInteger(small)&&small>0&&b>a&&Number.isInteger(bigAfter)&&Number.isInteger(smallAfter)&&bigAfter-smallAfter===e};
}

describe('RAG two amounts with separate percentage changes',()=>{
 it('has metadata that matches the curriculum',()=>{
  expect(RAG_PATTERN.level).toBe(5);
  expect(RAG_PATTERN.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  expect(RAG_PATTERN.canonicalPatternId).toBe('p5-two-amounts-separate-percentage-changes');
  const ids=new Set(CURRICULUM_SKILLS.map(s=>s.id));
  for(const id of RAG_PATTERN.skillIds)expect(ids.has(id)).toBe(true);
 });

 it('solves from the visible givens across many seeds and all three variants',()=>{
  const kinds=new Set<string>();
  for(let seed=1;seed<=60;seed++)for(let index=0;index<4;index++){
   const q=makeRagQuestion(seed,index);
   const solved=solve(q);
   kinds.add(kindOf(q));
   expect(solved.checks).toBe(true);
   expect(q.answer).toBe(solved.answer);
   expect(correctAnswer(q,q.answer)).toBe(true);
   expect(q.hint.length).toBeGreaterThan(10);
   expect((q.workedSteps??[]).length).toBeGreaterThanOrEqual(3);
   expect(q.explanation.length).toBeGreaterThan(20);
   for(const value of numbersIn(q))expect(value).toBeGreaterThan(0);
  }
  expect([...kinds].sort()).toEqual(['difference','equal','fair']);
 });

 it('keeps percentages below 100 and response formats consistent',()=>{
  for(let seed=1;seed<=40;seed++)for(let index=0;index<3;index++){
   const q=makeRagQuestion(seed,index);
   const text=(q.context??[]).join(' ');
   for(const m of text.matchAll(/(\d+)%/g))expect(Number(m[1])).toBeLessThan(100);
   if(kindOf(q)==='fair'){
    expect(q.structuredResponse?.kind).toBe('number-fields');
    expect(JSON.parse(q.answer)).toHaveLength(2);
   }else{
    expect(q.structuredResponse).toBeUndefined();
    expect(q.answer).toMatch(/^[1-9]\d*$/);
   }
  }
 });

 it('rejects wrong answers',()=>{
  for(let index=0;index<3;index++){
   const q=makeRagQuestion(7,index);
   if(kindOf(q)==='fair'){
    const [a,b]=JSON.parse(q.answer) as [string,string];
    expect(correctAnswer(q,JSON.stringify([String(Number(a)+1),b]))).toBe(false);
    expect(correctAnswer(q,JSON.stringify([a,String(Number(b)+1)]))).toBe(false);
   }else expect(correctAnswer(q,String(Number(q.answer)+1))).toBe(false);
  }
 });

 it('is deterministic, varied and does not reuse source names',()=>{
  const keys=new Set<string>(),prompts=new Set<string>();
  for(let seed=1;seed<=30;seed++){
   const q=makeRagQuestion(seed,0);
   expect(makeRagQuestion(seed,0)).toEqual(q);
   keys.add(q.key);
   prompts.add(JSON.stringify([q.prompt,q.context]));
   const text=[q.prompt,...(q.context??[]),q.hint,q.explanation].join(' ');
   expect(text).not.toMatch(/\b(Sam|Robert|Rosyth|Funfair|Hollywood|Broadway|Hanson|Wenli|sgexam)\b/i);
  }
  expect(keys.size).toBe(30);
  expect(prompts.size).toBeGreaterThan(25);
 });
});
